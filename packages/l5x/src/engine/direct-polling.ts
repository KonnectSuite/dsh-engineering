/** Read-only EtherNet/IP sampling isolated from Studio SDK and shared host lifetimes. */
import { Worker } from 'node:worker_threads'
import { isIPv4 } from 'node:net'
import { EngineeringError, type ProjectSnapshot } from '../session.ts'
import { aliasesOf } from './configuration.ts'
import { findReferences } from './analysis.ts'
import { resolveTag } from './tag-resolution.ts'
import { controllerElementOf } from '../model/parse.ts'
import { elementChildren, firstChild } from '../model/xml.ts'
import type { LogicSample } from './observations.ts'

/** Deployment limits for SDK-independent controller reads. */
export interface PollingConfig {
  enabled: boolean
  minIntervalMs: number
  defaultIntervalMs: number
  maxTags: number
  maxSamples: number
  maxDurationMs: number
  requestTimeoutMs: number
  maxConcurrent: number
  allowedAddresses: readonly string[]
}
/** Explicit scalar operand and its project scope. */
export interface PollTag { name: string; program?: string; data_type: 'BOOL' | 'INT' | 'DINT' | 'REAL' }
/** Resolved request passed to the isolated driver. */
export interface PollRequest { ip: string; slot: number; tags: PollTag[]; samples: number; interval: number; timeout: number }
/** Complete sampled sweep; bad values remain gaps. */
export interface PollSample extends LogicSample { index: number; overrun: boolean }
/** Controller identity is observed over CIP, never inferred from an export. */
export interface PollIdentity { product_name: string; serial_number: number; revision: string; status: number }
/** Validated frames retained or forwarded by the owning host. */
export type PollFrame = { type: 'identity'; controller: PollIdentity } | ({ type: 'sample' } & PollSample)
/** One worker's lifetime, cancelled only by its owner. */
export interface PollHandle { cancel(): void; done: Promise<PollFrame[]> }

/** One tag's compact view of a polled series. */
export interface TagSeriesSummary {
  readonly tag: string
  readonly sweeps: number
  readonly good: number
  readonly bad: number
  readonly first: string | number | boolean | null
  readonly last: string | number | boolean | null
  readonly min?: number
  readonly max?: number
  readonly mean?: number
  readonly true_sweeps?: number
}

/**
 * A per-tag compact view of a polled series: range, drift and quality — what a diagnosis
 * reads — without the full sweep list. A 16-tag, 300-sweep poll is tens of kilobytes of
 * frames; a chat should not pay for sweeps it will not read. The full series stays behind
 * the tool's explicit flag.
 */
export function summarizeSamples(samples: readonly PollSample[]): TagSeriesSummary[] {
  const byTag = new Map<string, {
    sweeps: number; good: number; bad: number
    first: string | number | boolean | null; last: string | number | boolean | null
    numeric: number[]; booleans: boolean[]
  }>()
  for (const sample of samples) {
    for (const value of sample.values) {
      let entry = byTag.get(value.tag)
      if (entry === undefined) {
        entry = { sweeps: 0, good: 0, bad: 0, first: null, last: null, numeric: [], booleans: [] }
        byTag.set(value.tag, entry)
      }
      entry.sweeps += 1
      if (value.quality !== 'good' || value.value === null) { entry.bad += 1; continue }
      entry.good += 1
      if (entry.good === 1) entry.first = value.value
      entry.last = value.value
      if (typeof value.value === 'number' && Number.isFinite(value.value)) entry.numeric.push(value.value)
      else if (typeof value.value === 'boolean') entry.booleans.push(value.value)
    }
  }
  return [...byTag.entries()].map(([tag, entry]) => {
    const base = { tag, sweeps: entry.sweeps, good: entry.good, bad: entry.bad, first: entry.first, last: entry.last }
    if (entry.numeric.length > 0) {
      const mean = entry.numeric.reduce((sum, value) => sum + value, 0) / entry.numeric.length
      return { ...base, min: Math.min(...entry.numeric), max: Math.max(...entry.numeric), mean: Math.round(mean * 1e6) / 1e6 }
    }
    if (entry.booleans.length > 0) return { ...base, true_sweeps: entry.booleans.filter(Boolean).length }
    return base
  })
}

/**
 * The one address shape the live read surface accepts: a declared tag, one scalar member
 * path (`Timer.PRE`), or one array element of a scalar array (`F8[39]`, up to three
 * dimensions — the shape the CIP driver's own tag parser splits on). The workers re-check
 * this; keep the two regexes in step.
 */
export const POLL_NAME = /^[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*(?:\[\d+(?:,\d+){0,2}\])?$/u

/** The bracket suffix of one array-element address, when present. */
export const ELEMENT_SUFFIX = /\[(\d+(?:,\d+){0,2})\]$/u

/** The declared tag name an address hangs off: brackets and member path stripped. */
export const baseNameOf = (name: string): string => name.replace(/\[[^\]]*\]$/u, '').split('.')[0] ?? name

/**
 * Resolve declared scalar tags and bounds before making any network connection.
 * @param project - Fresh export snapshot.
 * @param input - Model arguments.
 * @param config - Resolved deployment limits.
 * @returns Worker request and source-linked operand evidence.
 */
export function pollingRequest(project: ProjectSnapshot, input: Readonly<Record<string, unknown>>, config: PollingConfig) {
  if (!config.enabled) throw new EngineeringError('DIRECT_POLLING_DISABLED', 'Enable directPollingEnabled to use SDK-independent reads')
  const ip = input.ip_address
  if (typeof ip !== 'string' || !isIPv4(ip) || (config.allowedAddresses.length > 0 && !config.allowedAddresses.includes(ip)))
    throw new EngineeringError('INVALID_CONTROLLER', 'Select an explicit IPv4 address allowed by this profile')
  const integer = (key: string, fallback: number, min: number, max: number) => {
    const value = input[key] ?? fallback
    if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max)
      throw new EngineeringError('INVALID_POLL', `${key} must be between ${min} and ${max}`)
    return value
  }
  const slot = integer('slot', 0, 0, 31)
  const samples = integer('sample_count', 1, 1, config.maxSamples)
  const interval = integer('interval_ms', config.defaultIntervalMs, config.minIntervalMs, config.maxDurationMs)
  if ((samples - 1) * interval > config.maxDurationMs) throw new EngineeringError('INVALID_POLL', 'Requested window exceeds directPollingMaxDurationMs')
  const raw: unknown = typeof input.tags_json === 'string' ? JSON.parse(input.tags_json) : null
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > config.maxTags)
    throw new EngineeringError('INVALID_POLL', `tags_json must contain 1 through ${config.maxTags} declared scalar tags`)
  const seen = new Set<string>()
  const tags = raw.map((entry: unknown): PollTag => {
    if (!entry || typeof entry !== 'object' || !('name' in entry) || typeof entry.name !== 'string'
      || !POLL_NAME.test(entry.name) || !Object.keys(entry).every(key => key === 'name' || key === 'scope'))
      throw new EngineeringError('INVALID_POLL', 'Each tag needs an exact scalar name, scalar member or array element, and optional scope only')
    const scope = 'scope' in entry ? entry.scope : 'controller'
    if (typeof scope !== 'string' || (scope !== 'controller' && !/^[A-Za-z_][A-Za-z0-9_]*$/u.test(scope)))
      throw new EngineeringError('INVALID_POLL', 'scope must be controller or an exact program name')
    // A read may watch one scalar member (Timer.PRE) or one array element (F8[39]); the
    // declaration lives on the base tag the member path or index hangs off.
    const element = ELEMENT_SUFFIX.exec(entry.name)
    const base = baseNameOf(entry.name)
    const declared = project.document.tags.find(tag => tag.name === base && tag.scope === scope)
    const controller = controllerElementOf(project.document)
    const programs = firstChild(controller, 'Programs')
    const container = scope === 'controller' ? controller : programs === undefined ? undefined
      : elementChildren(programs, 'Program').find(program => program.attrs.Name === scope)
    const tagContainer = container === undefined ? undefined : firstChild(container, 'Tags')
    const declaration = tagContainer === undefined ? undefined : elementChildren(tagContainer, 'Tag').find(tag => tag.attrs.Name === base)
    const dimensions = declaration?.attrs.Dimensions ?? declaration?.attrs.Dimension ?? ''
    // A poll is a read: an alias is a normal operand, and ExternalAccess only
    // stops writes. Refusing aliases made every module-point BOOL unmonitorable.
    const scalars = ['BOOL', 'INT', 'DINT', 'REAL']
    let type = declared !== undefined && scalars.includes(declared.dataType) ? declared.dataType : ''
    if (type === '' && declared !== undefined) {
      const resolution = resolveTag(project.document, scope, entry.name)
      if (resolution.resolved && resolution.data_type !== undefined && scalars.includes(resolution.data_type)) type = resolution.data_type
    }
    if (element !== null) {
      // One array element: the declared array must have exactly the index count given, every
      // index must sit inside its dimension, and the element type must be one the worker can
      // encode. The CIP driver parses the index itself; this is the export's own bound.
      const dims = dimensions === '' || dimensions === '0' ? [] : dimensions.split(/[,\s]+/u).map(Number)
      const indices = element[1].split(',').map(Number)
      if (declared === undefined || type === '' || dims.length !== indices.length || indices.some((value, position) => value >= (dims[position] ?? 0)))
        throw new EngineeringError('UNSUPPORTED_POLL_TAG',
          declared === undefined
            ? `${entry.name} names an array element, but ${base} is not a declared tag in this export`
            : type === ''
              ? `${entry.name} names an element of ${base}, whose elements are ${declared.dataType || 'not scalar'}; this read accepts BOOL, INT, DINT and REAL elements`
              : dims.length !== indices.length
                ? `${base} is declared with ${String(dims.length)} dimension(s) ([${dims.join(', ')}]), and ${entry.name} gives ${String(indices.length)}`
                : `${entry.name} is out of range; the export declares ${base} as [${dims.join(', ')}]`,
          'Read the element the export declares, or read the value in Studio.')
      const key = `${scope}::${entry.name}`.toLowerCase()
      if (seen.has(key)) throw new EngineeringError('INVALID_POLL', 'Duplicate watch tag')
      seen.add(key)
      return { name: entry.name, ...(scope === 'controller' ? {} : { program: scope }), data_type: type as PollTag['data_type'] }
    }
    if (declared === undefined)
      throw new EngineeringError('UNSUPPORTED_POLL_TAG', `${entry.name} is not a declared tag in this export`, 'Open the export that declares it, or check the name with l5x_list_components kind="tag".')
    if (type === '')
      throw new EngineeringError('UNSUPPORTED_POLL_TAG',
        `${entry.name} is ${declared.dataType || 'an undeclared type'}; this read accepts scalar tags, scalar members of TIMER, COUNTER, PID, CONTROL or STRING structures, and scalar array elements`,
        'Read a BOOL, INT, DINT or REAL tag, one of its scalar members (Timer.PRE, Loop.SP), or one element (F8[39]).')
    if (dimensions !== '' && dimensions !== '0')
      throw new EngineeringError('UNSUPPORTED_POLL_TAG',
        `${entry.name} is an array (${dimensions}); this read takes one scalar at a time`,
        `Read one element as ${base}[i], or read the array in Studio.`)
    const key = `${scope}::${entry.name}`.toLowerCase()
    if (seen.has(key)) throw new EngineeringError('INVALID_POLL', 'Duplicate watch tag')
    seen.add(key)
    return { name: entry.name, ...(scope === 'controller' ? {} : { program: scope }), data_type: type as PollTag['data_type'] }
  })
  const request: PollRequest = { ip, slot, tags, samples, interval, timeout: config.requestTimeoutMs }
  return { request, evidence: tags.map(tag => {
    // References are written against the declared tag; an element index is an addressing
    // detail the export's reference list does not carry, so evidence looks up the base.
    const refName = tag.name.includes('[') ? tag.name.replace(/\[.*$/u, '') : tag.name
    return { tag: tag.name, scope: tag.program ?? 'controller',
      references: findReferences(project, refName).filter(reference => reference.resolved?.toLowerCase() === `${tag.program ?? 'controller'}::${refName}`.toLowerCase()),
      reference_completeness: 'static_partial' }
  }) }
}

/** Validate frames crossing the worker boundary. @param value - Worker message. @returns A bounded scalar frame. */
export function decodePollFrame(value: unknown): PollFrame {
  if (!value || typeof value !== 'object' || !('type' in value)) throw new Error('Invalid polling frame')
  if (value.type === 'failure' && 'message' in value && typeof value.message === 'string') throw new Error(value.message)
  if (value.type === 'identity' && 'controller' in value) {
    const controller = value.controller
    if (controller && typeof controller === 'object' && 'product_name' in controller && typeof controller.product_name === 'string'
      && 'serial_number' in controller && typeof controller.serial_number === 'number' && Number.isInteger(controller.serial_number)
      && 'revision' in controller && typeof controller.revision === 'string' && 'status' in controller && typeof controller.status === 'number')
      return { type: 'identity', controller: { product_name: controller.product_name, serial_number: controller.serial_number, revision: controller.revision, status: controller.status } }
  }
  if (value.type === 'sample' && 'index' in value && 'elapsed_ms' in value && 'sweep_ms' in value && 'overrun' in value && 'values' in value
    && typeof value.index === 'number' && Number.isInteger(value.index) && value.index >= 0
    && typeof value.elapsed_ms === 'number' && Number.isFinite(value.elapsed_ms) && value.elapsed_ms >= 0
    && typeof value.sweep_ms === 'number' && Number.isFinite(value.sweep_ms) && value.sweep_ms >= 0
    && typeof value.overrun === 'boolean' && Array.isArray(value.values) && value.values.length <= 256) {
    const values: LogicSample['values'] = value.values.map((item: unknown) => {
      if (!item || typeof item !== 'object' || !('tag' in item) || typeof item.tag !== 'string' || !('value' in item)
        || !(item.value === null || typeof item.value === 'boolean' || typeof item.value === 'number' && Number.isFinite(item.value))
        || !('quality' in item) || !['good', 'bad'].includes(String(item.quality))
        || !('observed_at' in item) || typeof item.observed_at !== 'string' || !Number.isFinite(Date.parse(item.observed_at)))
        throw new Error('Invalid polling value')
      return { tag: item.tag, value: item.value, quality: String(item.quality), observed_at: item.observed_at,
        ...('error' in item && typeof item.error === 'string' ? { error: item.error.slice(0, 1000) } : {}) }
    })
    return { type: 'sample', index: value.index, elapsed_ms: value.elapsed_ms, sweep_ms: value.sweep_ms, overrun: value.overrun, values }
  }
  throw new Error('Invalid polling frame')
}

/** Own isolated connections across chats and await worker exit during disposal. */
export class DirectPolling {
  private readonly active = new Map<string, PollHandle>()
  private disposed = false
  constructor(private readonly workerPath: string, readonly config: PollingConfig) {
    if (config.minIntervalMs > config.defaultIntervalMs || config.defaultIntervalMs > config.maxDurationMs
      || config.allowedAddresses.some(address => !isIPv4(address)))
      throw new Error('Invalid direct polling interval or IPv4 allowlist')
  }

  /**
   * Start one bounded read window; repeated sweeps reuse its connection.
   * @param request - Validated request.
   * @param onFrame - Synchronous logged-output consumer.
   * @param signal - Optional foreground lifetime.
   * @returns Owned cancellation and quiescent completion.
   */
  start(request: PollRequest, onFrame: (frame: PollFrame) => void, signal?: AbortSignal): PollHandle {
    const key = `${request.ip}:${request.slot}`
    if (this.disposed || this.active.has(key) || this.active.size >= this.config.maxConcurrent)
      throw new EngineeringError('POLL_BUSY', 'Controller polling capacity is occupied or the plugin is stopping')
    signal?.throwIfAborted()
    const worker = new Worker(this.workerPath, { workerData: request, env: {}, stdout: true, stderr: true })
    // Only structured frames enter tool/job output; drain private driver diagnostics.
    worker.stdout.resume(); worker.stderr.resume()
    const frames: PollFrame[] = []
    let identified = false; let sampleIndex = 0; let lastElapsed = -1
    let failure: Error | undefined
    const cancel = () => { failure ??= new EngineeringError('POLL_CANCELLED', 'Polling was cancelled'); void worker.terminate() }
    const timer = setTimeout(() => { failure = new EngineeringError('POLL_TIMEOUT', 'Polling exceeded its configured deadline'); void worker.terminate() }, this.config.maxDurationMs + this.config.requestTimeoutMs)
    const connecting = setTimeout(() => { failure = new EngineeringError('POLL_TIMEOUT', 'Controller connection exceeded its configured deadline'); void worker.terminate() }, this.config.requestTimeoutMs)
    signal?.addEventListener('abort', cancel, { once: true })
    const done = new Promise<PollFrame[]>((resolve, reject) => {
      worker.on('message', (message: unknown) => {
        if (failure) return
        try {
          const frame = decodePollFrame(message)
          if (frame.type === 'identity') {
            if (identified || frames.length !== 0) throw new Error('Unexpected controller identity frame')
            identified = true; clearTimeout(connecting)
          } else {
            if (!identified || frame.index !== sampleIndex || frame.elapsed_ms < lastElapsed || frame.values.length !== request.tags.length
              || frame.values.some((value, index) => value.tag !== (request.tags[index]!.program ? `Program:${request.tags[index]!.program}.${request.tags[index]!.name}` : request.tags[index]!.name)))
              throw new Error('Polling samples do not match the requested watch')
            sampleIndex++; lastElapsed = frame.elapsed_ms
          }
          if (frames.length >= request.samples + 1) throw new Error('Polling frame limit exceeded')
          frames.push(frame); onFrame(frame)
        } catch (error) { failure = error instanceof Error ? error : new Error('Polling frame failed'); void worker.terminate() }
      })
      worker.once('error', error => { failure = error })
      worker.once('exit', code => {
        clearTimeout(timer); clearTimeout(connecting); signal?.removeEventListener('abort', cancel); this.active.delete(key)
        if (failure) reject(failure)
        else if (code !== 0 || frames.filter(frame => frame.type === 'sample').length !== request.samples) reject(new Error('Polling ended without all requested samples'))
        else resolve(frames)
      })
    })
    const handle = { cancel, done }
    this.active.set(key, handle)
    // A just-returned background handle may be collected on a later turn.
    void done.catch(() => {})
    return handle
  }

  /** Stop only owned workers and await all exits. @returns Quiescent disposal. */
  async dispose(): Promise<void> {
    this.disposed = true
    const handles = [...this.active.values()]
    for (const handle of handles) handle.cancel()
    await Promise.allSettled(handles.map(handle => handle.done))
  }
}

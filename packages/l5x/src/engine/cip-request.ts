/**
 * Validation for one-shot controller transactions.
 *
 * Nothing here opens a socket. Every argument is resolved against the open
 * export first, so a mistyped tag, an alias, an array or a type-mismatched write
 * is refused before the controller is contacted.
 *
 * @module dsh-engineering-l5x/engine/cip-request
 */

import { isIPv4 } from 'node:net'
import { EngineeringError, type ProjectSnapshot } from '../session.ts'
import { aliasesOf } from './configuration.ts'
import { findReferences } from './analysis.ts'
import { resolveTag } from './tag-resolution.ts'
import { controllerElementOf } from '../model/parse.ts'
import { elementChildren, firstChild } from '../model/xml.ts'
import { baseNameOf, ELEMENT_SUFFIX, POLL_NAME, type PollingConfig } from './direct-polling.ts'

/** Scalar types this surface can read and write. */
const SCALARS = ['BOOL', 'INT', 'DINT', 'REAL'] as const
type Scalar = (typeof SCALARS)[number]

/** Integer ranges enforced before a write leaves the machine. */
const RANGES: Record<'INT' | 'DINT', readonly [number, number]> = { INT: [-32768, 32767], DINT: [-2147483648, 2147483647] }

/** One resolved scalar address. */
export interface ScalarTag { name: string; program?: string; data_type: Scalar; alias_for?: string }

const isScalar = (value: unknown): value is Scalar => typeof value === 'string' && (SCALARS as readonly string[]).includes(value)

/** One declaration resolved from the export, before the read/write rules diverge. */
interface DeclaredTag {
  readonly name: string
  readonly scope: string
  readonly dataType: string
  readonly aliasFor?: string
  readonly dimensions: string
  /** The indices one array-element address gives, when the name carried brackets. */
  readonly elementIndices?: readonly number[]
  readonly externalAccess?: string
}

/** Resolve one entry against the export: name, scope, declaration and alias target. */
function declaredTag(project: ProjectSnapshot, entry: unknown, errorCode: 'UNSUPPORTED_WRITE_TAG' | 'UNSUPPORTED_POLL_TAG' | 'INVALID_POLL' = 'UNSUPPORTED_WRITE_TAG'): DeclaredTag {
  if (!entry || typeof entry !== 'object' || !('name' in entry) || typeof entry.name !== 'string'
    || !POLL_NAME.test(entry.name)
    || !Object.keys(entry).every(key => key === 'name' || key === 'scope'))
    throw new EngineeringError(errorCode, 'Each tag needs an exact tag name, scalar member or array element, and optional scope only')
  const scope = 'scope' in entry ? entry.scope : 'controller'
  if (typeof scope !== 'string' || (scope !== 'controller' && !/^[A-Za-z_][A-Za-z0-9_]*$/u.test(scope)))
    throw new EngineeringError('INVALID_POLL', 'scope must be controller or an exact program name')
  // A read may name one scalar member of a structured tag (Timer.PRE) or one array element
  // (F8[39]); the declaration lives on the base tag, with the brackets and member path stripped.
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
  if (!declared) {
    throw new EngineeringError(errorCode, `${String(entry.name)} is not a declared tag in this export`, 'Open the export that declares it, or check the name with l5x_list_components kind="tag".')
  }
  return {
    name: entry.name,
    scope,
    dataType: declared.dataType,
    ...(element === null ? {} : { elementIndices: element[1].split(',').map(Number) }),
    ...(declaration?.attrs.AliasFor === undefined ? {} : { aliasFor: declaration.attrs.AliasFor }),
    dimensions,
    ...(declaration?.attrs.ExternalAccess === undefined ? {} : { externalAccess: declaration.attrs.ExternalAccess }),
  }
}

/**
 * Resolve one *readable* scalar.
 *
 * Reading is not writing: an alias resolves to the same value the controller
 * serves under either name, and ExternalAccess="None" only stops writes. Refusing
 * aliases here made the ordinary case - a BOOL alias onto a module point - look
 * like a mistyped tag.
 */
function resolveReadable(project: ProjectSnapshot, entry: unknown, errorCode: 'UNSUPPORTED_WRITE_TAG' | 'UNSUPPORTED_POLL_TAG' = 'UNSUPPORTED_WRITE_TAG'): ScalarTag {
  const tag = declaredTag(project, entry, errorCode)
  // One array element: the declared array bounds the index, and the element type is the
  // array's own scalar type. The CIP driver parses the index itself; the export proves the
  // bound. A real session needed F8[39] live and the surface refused the whole array.
  if (tag.elementIndices !== undefined) {
    const dims = tag.dimensions === '' || tag.dimensions === '0' ? [] : tag.dimensions.split(/[,\s]+/u).map(Number)
    const base = baseNameOf(tag.name)
    if (!isScalar(tag.dataType) || dims.length !== tag.elementIndices.length || tag.elementIndices.some((value, position) => value >= (dims[position] ?? 0)))
      throw new EngineeringError(errorCode,
        !isScalar(tag.dataType)
          ? `${tag.name} names an element of ${base}, whose elements are ${tag.dataType || 'not scalar'}; this surface reads BOOL, INT, DINT and REAL elements`
          : dims.length !== tag.elementIndices.length
            ? `${base} is declared with ${String(dims.length)} dimension(s) ([${dims.join(', ')}]), and ${tag.name} gives ${String(tag.elementIndices.length)}`
            : `${tag.name} is out of range; the export declares ${base} as [${dims.join(', ')}]`,
        'Read the element the export declares, or read the value in Studio.')
    return { name: tag.name, ...(tag.scope === 'controller' ? {} : { program: tag.scope }), data_type: tag.dataType as Scalar, ...(tag.aliasFor === undefined ? {} : { alias_for: tag.aliasFor }) }
  }
  // A member read names the base declaration but takes the member's type: Timer.PRE is a
  // DINT inside a TIMER. resolveTag walks the member path and follows any alias.
  const dotted = tag.name.includes('.')
  const resolution = dotted || !isScalar(tag.dataType) ? resolveTag(project.document, tag.scope, tag.name) : undefined
  const type = dotted
    ? resolution?.resolved === true && isScalar(resolution.data_type) ? resolution.data_type : undefined
    : isScalar(tag.dataType) ? tag.dataType
      : resolution?.resolved === true && isScalar(resolution.data_type) ? resolution.data_type : undefined
  if (!isScalar(type)) {
    throw new EngineeringError(errorCode, `${tag.name} is ${tag.dataType || 'an undeclared type'}; this surface reads BOOL, INT, DINT and REAL scalars, scalar members of TIMER, COUNTER, PID, CONTROL or STRING structures, and scalar array elements`, 'Read a scalar tag, one scalar member such as Timer.PRE or Loop.SP, or one element such as F8[39].')
  }
  if (tag.dimensions !== '' && tag.dimensions !== '0') {
    throw new EngineeringError(errorCode, `${tag.name} is an array (${tag.dimensions}); this surface reads one scalar at a time`, `Read one element as ${baseNameOf(tag.name)}[i], or use the export tools for the array.`)
  }
  return { name: tag.name, ...(tag.scope === 'controller' ? {} : { program: tag.scope }), data_type: type, ...(tag.aliasFor === undefined ? {} : { alias_for: tag.aliasFor }) }
}

/**
 * Resolve one *writable* scalar: no alias, external access, declared range.
 */
function resolveWritable(project: ProjectSnapshot, entry: unknown): ScalarTag {
  // Reads may name one member or one element; a write changes one whole scalar so the
  // controller changes exactly one known operand and the readback proves it.
  if (typeof entry === 'object' && entry !== null && 'name' in entry && typeof entry.name === 'string' && entry.name.includes('.'))
    throw new EngineeringError('UNSUPPORTED_WRITE_TAG', `${entry.name} is a member, and writes accept whole scalar tags`, 'Read a scalar member freely; to change it, write the scalar tag its logic uses.')
  if (typeof entry === 'object' && entry !== null && 'name' in entry && typeof entry.name === 'string' && entry.name.includes('['))
    throw new EngineeringError('UNSUPPORTED_WRITE_TAG', `${entry.name} names an array element, and writes accept whole scalar tags`, 'Read the element freely; to change it, write the scalar tag its logic uses.')
  const tag = declaredTag(project, entry)
  if (aliasesOf(project.document).has(`${tag.scope}::${tag.name}`))
    throw new EngineeringError('UNSUPPORTED_WRITE_TAG', `${tag.name} is an alias; write the tag it points at`, 'Read aliases freely; a write must name the declared tag so the controller changes one known operand.')
  if (!isScalar(tag.dataType))
    throw new EngineeringError('UNSUPPORTED_WRITE_TAG', `${tag.name} is ${tag.dataType || 'an undeclared type'}; writes accept BOOL, INT, DINT and REAL scalars`, 'Read the value, or use the export tools for structured values.')
  if (tag.dimensions !== '' && tag.dimensions !== '0')
    throw new EngineeringError('UNSUPPORTED_WRITE_TAG', `${tag.name} is an array (${tag.dimensions}); write one scalar at a time`, 'Write one element the controller declares, or use the export tools for the array.')
  if (tag.externalAccess === 'None')
    throw new EngineeringError('UNSUPPORTED_WRITE_TAG', `${tag.name} is ExternalAccess="None"; the controller refuses external writes`, 'Change ExternalAccess in Studio, or write a different tag.')
  return { name: tag.name, ...(tag.scope === 'controller' ? {} : { program: tag.scope }), data_type: tag.dataType as Scalar }
}

/**
 * Resolve the controller address and slot both read and write share.
 * @param input - Tool arguments.
 * @param config - Resolved deployment limits.
 * @returns The validated target.
 */
export function controllerTarget(input: Readonly<Record<string, unknown>>, config: PollingConfig): { ip: string; slot: number; timeout: number } {
  if (!config.enabled) throw new EngineeringError('DIRECT_POLLING_DISABLED', 'Enable directPollingEnabled to use SDK-independent reads')
  const ip = input.ip_address
  if (typeof ip !== 'string' || !isIPv4(ip) || (config.allowedAddresses.length > 0 && !config.allowedAddresses.includes(ip)))
    throw new EngineeringError('INVALID_CONTROLLER', 'Select an explicit IPv4 address allowed by this profile')
  const slot = input.slot ?? 0
  if (typeof slot !== 'number' || !Number.isInteger(slot) || slot < 0 || slot > 31)
    throw new EngineeringError('INVALID_POLL', 'slot must be an integer between 0 and 31')
  return { ip, slot, timeout: config.requestTimeoutMs }
}

/**
 * Resolve declared scalar tags for a batch read, then bound the batch.
 * @param project - Fresh export snapshot.
 * @param input - Tool arguments carrying `tags`.
 * @param config - Resolved deployment limits.
 * @param maxBatch - Largest accepted batch.
 * @returns Worker request and operand evidence.
 */
export function batchReadRequest(project: ProjectSnapshot, input: Readonly<Record<string, unknown>>, config: PollingConfig, maxBatch: number) {
  const target = controllerTarget(input, config)
  const raw: unknown = typeof input.tags_json === 'string' ? JSON.parse(input.tags_json) : null
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > maxBatch)
    throw new EngineeringError('INVALID_POLL', `tags must contain 1 through ${String(maxBatch)} declared scalar tags`)
  const tags = raw.map((entry: unknown): ScalarTag => resolveReadable(project, entry))
  const seen = new Set<string>()
  for (const tag of tags) {
    const key = `${tag.program ?? 'controller'}::${tag.name}`.toLowerCase()
    if (seen.has(key)) throw new EngineeringError('INVALID_POLL', 'Duplicate tag in the batch')
    seen.add(key)
  }
  return {
    request: { op: 'read', ...target, tags },
    evidence: tags.map(tag => {
      // References are written against the declared tag; an element index is an addressing
      // detail the export's reference list does not carry, so evidence looks up the base.
      const refName = tag.name.includes('[') ? tag.name.replace(/\[.*$/u, '') : tag.name
      return {
        tag: tag.name,
        scope: tag.program ?? 'controller',
        references: findReferences(project, refName)
          .filter(reference => reference.resolved?.toLowerCase() === `${tag.program ?? 'controller'}::${refName}`.toLowerCase()),
        reference_completeness: 'static_partial',
      }
    }),
  }
}

/**
 * Resolve one writable scalar and check the value against its declared type.
 * @param project - Fresh export snapshot.
 * @param input - Tool arguments carrying `name`, optional `program`, and `value`.
 * @param config - Resolved deployment limits.
 * @returns The validated worker request.
 */
export function writableTagRequest(project: ProjectSnapshot, input: Readonly<Record<string, unknown>>, config: PollingConfig) {
  const target = controllerTarget(input, config)
  const name = input.name
  const program = input.program
  const tag = resolveWritable(project, { name, ...(program === undefined ? {} : { scope: program }) })
  const value = input.value
  if (tag.data_type === 'BOOL') {
    if (typeof value !== 'boolean') throw new EngineeringError('INVALID_WRITE', `${tag.name} is BOOL; value must be true or false`, 'Pass value: true or value: false.')
  } else if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new EngineeringError('INVALID_WRITE', `${tag.name} is ${tag.data_type}; value must be a finite number`, 'Pass a number for INT, DINT or REAL.')
  } else if (tag.data_type !== 'REAL') {
    const [min, max] = RANGES[tag.data_type]
    if (!Number.isInteger(value) || value < min || value > max)
      throw new EngineeringError('INVALID_WRITE', `${tag.name} is ${tag.data_type}; value must be an integer between ${String(min)} and ${String(max)}`, 'Use whole numbers inside the declared range.')
  }
  return { request: { op: 'write', ...target, tag, value } }
}

/**
 * Bound a discovery window.
 * @param input - Tool arguments carrying optional `duration_seconds`.
 * @param config - Resolved deployment limits.
 * @returns Worker request with the window in milliseconds.
 */
export function discoverRequest(input: Readonly<Record<string, unknown>>, config: PollingConfig) {
  if (!config.enabled) throw new EngineeringError('DIRECT_POLLING_DISABLED', 'Enable directPollingEnabled to use controller discovery')
  const seconds = input.duration_seconds ?? 3
  if (typeof seconds !== 'number' || !Number.isInteger(seconds) || seconds < 1 || seconds > 15)
    throw new EngineeringError('INVALID_POLL', 'duration_seconds must be an integer between 1 and 15')
  return { request: { op: 'discover', duration: seconds * 1000, timeout: config.requestTimeoutMs } }
}


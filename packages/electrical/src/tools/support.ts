/**
 * Shared plumbing for the twenty-two tools: row configuration, the MCP
 * connection a call opens, host-state reads, and the text extraction that turns
 * an editor reply into something a parser can use.
 *
 * @module dsh-engineering-electrical/tools/support
 */

import { delimiter, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { EcadError } from '../core/errors.ts'
import { McpClient, withEditor, type McpConfig } from '../mcp.ts'
import { newRequestId } from '../cad.ts'

/** The row configuration the entry hands over. */
export interface RowConfig {
  readonly exe?: string
  readonly args?: readonly string[]
  readonly workFolder?: string
  readonly managed?: boolean
  readonly timeoutMs?: number
  readonly allowLaunch?: boolean
  readonly cad?: boolean
}

/** The open document, as `ocs_read state` reports it. */
export interface HostState {
  readonly documentId?: number
  readonly revision?: number
  readonly geometryRevision?: number
  readonly sessionId?: string
  readonly documents: ReadonlyArray<{ id?: number; title?: string; path?: string; dirty?: boolean }>
  readonly command?: { name?: string; accepts?: readonly string[]; options?: readonly string[] }
  readonly raw: unknown
}

/** One command result. */
export interface RunResult {
  readonly text: string
  readonly blockedBy?: string
  readonly unconsumed?: string
  readonly raw: unknown
}

/** Build the MCP configuration for one call, including managed mode. */
export function mcpFrom(config: RowConfig, args: Readonly<Record<string, unknown>>): { config: McpConfig; managed: boolean; workFolder?: string } {
  const workFolderArg = typeof args['workFolder'] === 'string' ? args['workFolder'].trim() : ''
  const workFolder = workFolderArg !== '' ? workFolderArg : config.workFolder?.trim()
  const managed = typeof args['managed'] === 'boolean' ? args['managed'] : (config.managed ?? (workFolder !== undefined && workFolder !== ''))
  if (managed && (workFolder === undefined || workFolder === '')) {
    throw new EcadError(
      'WORK_FOLDER_REQUIRED',
      'Managed mode is on but no work folder is configured, so every file the editor writes would be confined to nothing.',
      'Pass workFolder (the project folder this session may write inside), or set managed:false for an unconfined run.',
    )
  }
  const env: Record<string, string> = {}
  if (workFolder !== undefined && workFolder !== '') env['OPENAEC_MAP'] = workFolder
  if (managed) env['OPENAEC_BEHEERD'] = '1'
  return {
    config: {
      exe: config.exe,
      args: config.args ?? ['--mcp'],
      env,
      timeoutMs: config.timeoutMs ?? 120_000,
      allowLaunch: config.allowLaunch ?? true,
    },
    managed,
    ...(workFolder === undefined || workFolder === '' ? {} : { workFolder }),
  }
}

/** Run one MCP call against the editor and close the connection. */
export async function withClient<T>(config: RowConfig, args: Readonly<Record<string, unknown>>, run: (client: McpClient, managed: boolean, workFolder?: string) => Promise<T>): Promise<T> {
  const { config: mcpConfig, managed, workFolder } = mcpFrom(config, args)
  return withEditor(mcpConfig, client => run(client, managed, workFolder))
}

/** Read the editor state once per call. */
export async function readState(client: McpClient): Promise<HostState> {
  const result = await client.callOk('ocs_read', { op: 'state' })
  const value = result.value as Record<string, unknown> | undefined
  if (value === undefined || value === null || typeof value !== 'object') {
    return { documents: [], raw: result.value }
  }
  const documents = Array.isArray(value['documents'])
    ? (value['documents'] as Array<Record<string, unknown>>).map(document => ({
        id: typeof document['id'] === 'number' ? document['id'] : undefined,
        title: typeof document['title'] === 'string' ? document['title'] : undefined,
        path: typeof document['path'] === 'string' ? document['path'] : undefined,
        dirty: typeof document['dirty'] === 'boolean' ? document['dirty'] : undefined,
      }))
    : []
  const command = value['command'] !== null && typeof value['command'] === 'object'
    ? (value['command'] as Record<string, unknown>)
    : undefined
  return {
    documentId: typeof value['document_id'] === 'number' ? value['document_id'] : documents.find(document => document.id !== undefined)?.id,
    revision: typeof value['revision'] === 'number' ? value['revision'] : undefined,
    geometryRevision: typeof value['geometry_revision'] === 'number' ? value['geometry_revision'] : undefined,
    sessionId: typeof value['session_id'] === 'string' ? value['session_id'] : undefined,
    documents,
    ...(command === undefined
      ? {}
      : {
          command: {
            name: typeof command['name'] === 'string' ? command['name'] : undefined,
            accepts: Array.isArray(command['accepts']) ? command['accepts'].map(String) : undefined,
            options: Array.isArray(command['options']) ? command['options'].map(String) : undefined,
          },
        }),
    raw: value,
  }
}

/** Extract readable text from an editor value, whatever shape it arrived in. */
export function textOf(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(textOf).filter(text => text !== '').join('\n')
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>
    for (const key of ['text', 'message', 'output', 'log', 'result', 'messages', 'summary']) {
      if (record[key] !== undefined) {
        const text = textOf(record[key])
        if (text !== '') return text
      }
    }
    return ''
  }
  return ''
}

/** The request body `ocs_execute` carries, with the id the editor requires. */
export function executeBody(op: string, fields: Readonly<Record<string, unknown>>, documentId?: number, revision?: number): Record<string, unknown> {
  return {
    request: {
      op,
      request_id: newRequestId(op),
      ...(documentId === undefined ? {} : { document_id: documentId }),
      ...(revision === undefined ? {} : { revision }),
      ...fields,
    },
  }
}

/** Run one `ocs_execute` operation. */
export async function execute(client: McpClient, op: string, fields: Readonly<Record<string, unknown>>, documentId?: number, revision?: number): Promise<unknown> {
  const result = await client.callOk('ocs_execute', executeBody(op, fields, documentId, revision))
  return result.value
}

/** Run one typed command line. */
export async function runCommand(client: McpClient, command: string, documentId?: number): Promise<RunResult> {
  const result = await client.callOk('ocs_run', { command, ...(documentId === undefined ? {} : { document_id: documentId }) })
  const value = result.value as Record<string, unknown> | undefined
  const blockedBy = value !== undefined && typeof value['blocked_by'] === 'string' ? value['blocked_by'] : undefined
  const unconsumed = value !== undefined && typeof value['unconsumed'] === 'string' ? value['unconsumed'] : undefined
  const text = textOf(value) || result.text
  return { text, ...(blockedBy === undefined ? {} : { blockedBy }), ...(unconsumed === undefined ? {} : { unconsumed }), raw: value ?? result.value }
}

/** The plugin id the contract names. */
export const PLUGIN_ID = 'com.ecad.electrical'

/** Call one plugin tool through `plugin_call`. */
export async function pluginCall(client: McpClient, tool: string, args: Readonly<Record<string, unknown>>, documentId?: number): Promise<unknown> {
  const result = await client.callOk('ocs_execute', {
    request: {
      op: 'plugin_call',
      request_id: newRequestId(`call-${tool}`),
      ...(documentId === undefined ? {} : { document_id: documentId }),
      plugin: PLUGIN_ID,
      tool,
      arguments: { ...args },
    },
  })
  return result.value
}

/** Read the plugin command manifest, if the host exposes it. */
export async function readCommandIds(client: McpClient): Promise<string[]> {
  try {
    const result = await client.callOk('ocs_read', { op: 'commands' })
    const value = result.value
    const list = Array.isArray(value)
      ? value
      : value !== null && typeof value === 'object' && Array.isArray((value as Record<string, unknown>)['commands'])
        ? (value as Record<string, unknown>)['commands'] as unknown[]
        : []
    const ids = list
      .map(entry => typeof entry === 'string'
        ? entry
        : entry !== null && typeof entry === 'object'
          ? String((entry as Record<string, unknown>)['id'] ?? (entry as Record<string, unknown>)['name'] ?? '')
          : '')
      .filter(id => id.startsWith('ECAD_'))
    return [...new Set(ids)].sort()
  } catch {
    return []
  }
}

/** Read the plugin list and find this plugin's entry. */
export async function readPlugin(client: McpClient): Promise<Record<string, unknown> | undefined> {
  const result = await client.callOk('ocs_read', { op: 'plugins' })
  const value = result.value
  const list = Array.isArray(value)
    ? value
    : value !== null && typeof value === 'object' && Array.isArray((value as Record<string, unknown>)['plugins'])
      ? (value as Record<string, unknown>)['plugins'] as unknown[]
      : []
  for (const entry of list) {
    if (entry !== null && typeof entry === 'object' && (entry as Record<string, unknown>)['id'] === PLUGIN_ID) {
      return entry as Record<string, unknown>
    }
  }
  return undefined
}

/** Resolve the workspace directory a call may write into. */
export function artifactDir(config: RowConfig, workFolder: string | undefined, exec?: { cwd?: string }): string {
  const base = workFolder ?? config.workFolder ?? exec?.cwd ?? process.cwd()
  return resolve(base, 'ecad')
}

/** Refuse a path that leaves the managed work folder. */
export function insideWorkFolder(path: string, workFolder: string | undefined): string {
  const target = resolve(path)
  if (workFolder === undefined || workFolder === '') return target
  const root = resolve(workFolder)
  const rel = relative(root, target)
  if (rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))) return target
  throw new EcadError(
    'PATH_OUTSIDE_WORK_FOLDER',
    `The path ${target} lies outside the work folder ${root}, which managed mode confines.`,
    'Choose a path inside the work folder, or run the call with managed:false and a work folder that contains it.',
  )
}

/** A stable, filesystem-safe file stem from a caller-supplied name. */
export function fileStem(name: string): string {
  const stem = name.replace(/[^A-Za-z0-9._-]+/gu, '-').replace(/^-+|-+$/gu, '')
  return stem === '' ? 'drawing' : stem.slice(0, 80)
}

/** Join a directory and file name, keeping the platform separator. */
export function inDir(directory: string, name: string): string {
  return directory.endsWith(sep) ? `${directory}${name}` : join(directory, name)
}

/** Normalise an array of numbers into a point pair. */
export function pair(value: unknown, name: string): [number, number] {
  if (!Array.isArray(value) || value.length < 2 || !Number.isFinite(Number(value[0])) || !Number.isFinite(Number(value[1]))) {
    throw new EcadError('INVALID_ARGUMENT', `"${name}" must be a point [x, y].`, `Pass ${name} as two finite numbers.`)
  }
  return [Number(value[0]), Number(value[1])]
}

/** Split a PATH-style list; used by discovery messages. */
export function pathList(value: string | undefined): string[] {
  return (value ?? '').split(delimiter).filter(entry => entry.trim() !== '')
}
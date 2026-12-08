/**
 * Notice when OpenCadElectrical has moved past the tag this bundle pinned.
 *
 * Two modes:
 *
 * - `--check` is offline and runs in CI. It proves `SOURCE.json`,
 *   `contract.json`, the knowledge corpus and `components.json` agree on the
 *   same tag, commit, API and surface counts.
 * - `--latest` asks GitHub for the newest tag, fetches only the files that name
 *   the surface, and prints a structured diff. It never edits a tracked file;
 *   the scheduled workflow turns its output into an issue.
 *
 * The plugin ships daily and its default branch has lagged its tags, so the tag
 * is the unit of truth. Nothing here follows `main`.
 *
 * Usage:
 *   pnpm ecad:drift --check
 *   pnpm ecad:drift --latest [--json]
 *
 * @module scripts/ecad-drift
 */

import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { compareVersions } from '../packages/electrical/src/contract.ts'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const REPO = 'KonnectSuite/OpenCadElectrical'
const TAG = /^v(\d+)\.(\d+)\.(\d+)$/u

interface ContractLike {
  readonly captured: string
  readonly plugin: { readonly version: string; readonly tag: string; readonly api: number; readonly commit: string; readonly tested: readonly string[] }
  readonly commands: readonly string[]
  readonly pluginTools: readonly string[]
  readonly moduleClasses: readonly unknown[]
  readonly templates: readonly string[]
  readonly fingerprint: string
  readonly [key: string]: unknown
}

interface SourceLike {
  readonly plugin: {
    readonly version: string
    readonly tag: string
    readonly api: number
    readonly commit: string
    readonly surface: { readonly commands: number; readonly plugin_tools: number; readonly module_classes: number; readonly templates: number }
  }
  readonly tested_versions: readonly string[]
}

/** One difference between the pinned surface and a fetched tag. */
export interface SurfaceDiff {
  readonly tag: string
  readonly commit: string
  readonly version: string
  readonly api: number
  readonly addedCommands: string[]
  readonly removedCommands: string[]
  readonly addedTools: string[]
  readonly removedTools: string[]
  readonly addedModuleClasses: string[]
  readonly removedModuleClasses: string[]
  readonly addedTemplates: string[]
  readonly removedTemplates: string[]
  readonly staleMain: string | undefined
}

/** A manifest's version and API. */
export function parseManifest(text: string): { version: string; api: number } {
  const version = /^\s*version\s*=\s*"([^"]+)"/mu.exec(text)?.[1]
  const api = /^\s*api_version\s*=\s*(\d+)/mu.exec(text)?.[1]
  if (version === undefined || api === undefined) throw new Error('ecad-drift: manifest has no version/api_version')
  return { version, api: Number(api) }
}

/** Command ids from the INVENTORY command table. */
export function parseInventoryCommands(text: string): string[] {
  const found = new Set<string>()
  for (const match of text.matchAll(/^\|\s*`(ECAD_[A-Z0-9_]+)`\s*\|/gmu)) found.add(match[1] ?? '')
  return [...found].sort()
}

/** Registered plugin AI tool names from the plugin source. */
export function parseToolNames(source: string): string[] {
  const found = new Set<string>()
  for (const match of source.matchAll(/\bname:\s*"([a-z][a-z0-9_]*)"/gu)) found.add(match[1] ?? '')
  return [...found].sort()
}

/** The module class ids from a `content/modules` listing. */
export function parseModuleClasses(names: readonly string[]): string[] {
  return names.filter(name => name.endsWith('.json')).map(name => name.replace(/\.json$/u, '')).sort()
}

/** The drawing template names from a `content/templates` listing. */
export function parseTemplateNames(names: readonly string[]): string[] {
  return names.filter(name => name.endsWith('.dwt')).map(name => name.replace(/\.dwt$/u, '')).sort()
}

/** Compare the pinned contract with a fetched tag's surface. */
export function diffSurface(
  contract: Pick<ContractLike, 'commands' | 'pluginTools' | 'moduleClasses' | 'templates'>,
  latest: { tag: string; commit: string; version: string; api: number; commands: readonly string[]; tools: readonly string[]; modules: readonly string[]; templates: readonly string[]; staleMain?: string },
): SurfaceDiff {
  const added = (current: readonly string[], next: readonly string[]): string[] => next.filter(item => !current.includes(item))
  const removed = (current: readonly string[], next: readonly string[]): string[] => current.filter(item => !next.includes(item))
  const currentModules = contract.moduleClasses.map(entry => (entry as { id?: string }).id ?? String(entry))
  return {
    tag: latest.tag,
    commit: latest.commit,
    version: latest.version,
    api: latest.api,
    addedCommands: added(contract.commands, latest.commands),
    removedCommands: removed(contract.commands, latest.commands),
    addedTools: added(contract.pluginTools, latest.tools),
    removedTools: removed(contract.pluginTools, latest.tools),
    addedModuleClasses: added(currentModules, latest.modules),
    removedModuleClasses: removed(currentModules, latest.modules),
    addedTemplates: added(contract.templates, latest.templates),
    removedTemplates: removed(contract.templates, latest.templates),
    staleMain: latest.staleMain,
  }
}

/** Whether a diff describes any changed surface. */
export function hasDrift(diff: SurfaceDiff): boolean {
  return diff.addedCommands.length + diff.removedCommands.length +
    diff.addedTools.length + diff.removedTools.length +
    diff.addedModuleClasses.length + diff.removedModuleClasses.length +
    diff.addedTemplates.length + diff.removedTemplates.length > 0 || diff.staleMain !== undefined
}

/** Recompute the contract fingerprint without its own field. */
export function fingerprintOf(contract: ContractLike): string {
  const { fingerprint: _ignored, ...body } = contract
  return `sha256:${createHash('sha256').update(JSON.stringify(body)).digest('hex')}`
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(join(ROOT, path), 'utf8')) as T
}

async function check(): Promise<string[]> {
  const failures: string[] = []
  const source = await readJson<SourceLike>('packages/electrical/SOURCE.json')
  const contract = await readJson<ContractLike>('packages/electrical/contract.json')
  const components = await readJson<{ components: { id: string; requires?: readonly { version?: string }[] }[] }>('components.json')
  const index = await readJson<{ source?: { version?: string; tag?: string; commit?: string } }>('packages/electrical/knowledge/index.json')

  const same = (label: string, left: unknown, right: unknown): void => {
    if (JSON.stringify(left) !== JSON.stringify(right)) failures.push(`${label}: ${JSON.stringify(left)} != ${JSON.stringify(right)}`)
  }
  same('SOURCE/contract version', source.plugin.version, contract.plugin.version)
  same('SOURCE/contract tag', source.plugin.tag, contract.plugin.tag)
  same('SOURCE/contract commit', source.plugin.commit, contract.plugin.commit)
  same('SOURCE/contract api', source.plugin.api, contract.plugin.api)
  same('SOURCE/contract tested', source.tested_versions, contract.plugin.tested)
  same('SOURCE surface commands', source.plugin.surface.commands, contract.commands.length)
  same('SOURCE surface plugin tools', source.plugin.surface.plugin_tools, contract.pluginTools.length)
  same('SOURCE surface module classes', source.plugin.surface.module_classes, contract.moduleClasses.length)
  same('SOURCE surface templates', source.plugin.surface.templates, contract.templates.length)
  same('knowledge index version', index.source?.version, source.plugin.version)
  same('knowledge index tag', index.source?.tag, source.plugin.tag)
  same('knowledge index commit', index.source?.commit, source.plugin.commit)
  same('contract fingerprint', contract.fingerprint, fingerprintOf(contract))

  const ecad = components.components.find(component => component.id === 'ecad')
  const requires = ecad?.requires?.find(entry => /plugin/iu.test(entry.of ?? ''))?.version
  if (requires === undefined || !requires.includes(source.plugin.version)) {
    failures.push(`components.json ecad requires: ${requires ?? 'nothing'} does not name ${source.plugin.version}`)
  }

  const short = source.plugin.commit.slice(0, 7)
  const marker = `<!-- source: OpenCadElectrical ${source.plugin.tag} @ ${short} -->`
  const pages = await readdir(join(ROOT, 'packages/electrical/knowledge'))
  for (const file of pages.filter(name => name.endsWith('.md'))) {
    const body = await readFile(join(ROOT, 'packages/electrical/knowledge', file), 'utf8')
    if (!body.startsWith(marker)) failures.push(`knowledge/${file}: missing provenance line "${marker}"`)
  }
  return failures
}

async function github(path: string, accept = 'application/vnd.github+json'): Promise<string> {
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN
  const response = await fetch(`https://api.github.com/repos/${REPO}/${path}`, {
    headers: {
      accept,
      'user-agent': 'dsh-engineering-ecad-drift',
      ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
    },
  })
  if (!response.ok) throw new Error(`ecad-drift: GitHub ${path} answered ${String(response.status)} ${response.statusText}`)
  return response.text()
}

interface RawContentsEntry { readonly name: string; readonly type: string }

async function latest(): Promise<SurfaceDiff> {
  const tags = JSON.parse(await github('tags?per_page=100')) as { name: string; commit: { sha: string } }[]
  const semver = tags.filter(entry => TAG.test(entry.name)).sort((left, right) => compareVersions(right.name.slice(1), left.name.slice(1)))
  const newest = semver[0]
  if (newest === undefined) throw new Error('ecad-drift: no semver tag found')
  const tag = newest.name
  const ref = newest.commit.sha
  const manifest = parseManifest(await github(`contents/plugin.toml?ref=${ref}`, 'application/vnd.github.raw'))
  const commands = parseInventoryCommands(await github(`contents/docs/INVENTORY.md?ref=${ref}`, 'application/vnd.github.raw'))
  const tools = parseToolNames(await github(`contents/src/lib.rs?ref=${ref}`, 'application/vnd.github.raw'))
  const modules = parseModuleClasses((JSON.parse(await github(`contents/content/modules?ref=${ref}`)) as RawContentsEntry[]).map(entry => entry.name))
  const templates = parseTemplateNames((JSON.parse(await github(`contents/content/templates?ref=${ref}`)) as RawContentsEntry[]).map(entry => entry.name))
  const contract = await readJson<ContractLike>('packages/electrical/contract.json')
  let staleMain: string | undefined
  try {
    const main = parseManifest(await github('contents/plugin.toml', 'application/vnd.github.raw'))
    if (compareVersions(main.version, manifest.version) < 0) staleMain = `main is at ${main.version}, newest tag is ${manifest.version}`
  } catch {
    staleMain = 'main could not be read'
  }
  return diffSurface(contract, { tag, commit: ref, version: manifest.version, api: manifest.api, commands, tools, modules, templates, staleMain })
}

/** Human-readable lines for a diff. */
function describe(diff: SurfaceDiff): string[] {
  const lines = [`ecad-drift: newest tag ${diff.tag} (${diff.version}, API ${String(diff.api)}, ${diff.commit.slice(0, 7)})`]
  const sections: [string, readonly string[]][] = [
    ['commands added', diff.addedCommands],
    ['commands removed', diff.removedCommands],
    ['plugin tools added', diff.addedTools],
    ['plugin tools removed', diff.removedTools],
    ['module classes added', diff.addedModuleClasses],
    ['module classes removed', diff.removedModuleClasses],
    ['templates added', diff.addedTemplates],
    ['templates removed', diff.removedTemplates],
  ]
  for (const [label, items] of sections) if (items.length > 0) lines.push(`  ${label}: ${items.join(', ')}`)
  if (diff.staleMain !== undefined) lines.push(`  warning: ${diff.staleMain}`)
  if (lines.length === 1) lines.push('  no surface change against the pinned contract')
  return lines
}

const arguments_ = process.argv.slice(2)
const isEntrypoint = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href
if (isEntrypoint) {
  if (arguments_.includes('--check')) {
    const failures = await check()
    if (failures.length === 0) {
      console.log('ecad-drift: ok — source, contract, knowledge and components agree')
    } else {
      for (const failure of failures) console.error(`ecad-drift: ${failure}`)
      process.exitCode = 1
    }
  } else if (arguments_.includes('--latest')) {
    const diff = await latest()
    if (arguments_.includes('--json')) console.log(JSON.stringify(diff, null, 2))
    else console.log(describe(diff).join('\n'))
  } else {
    console.error('ecad-drift: pass --check (offline) or --latest (GitHub)')
    process.exitCode = 2
  }
}
/**
 * The dependency board: one manifest of what this machine needs for the
 * bundle's tools to work, one report that both the `engineering_dependencies`
 * tool and the resources row's settings board read, and the install actions
 * behind the board's buttons.
 *
 * Why this lives in the resources row: the board is cross-product, the slot
 * that renders a row's settings is keyed by a declared row, and the resources
 * component's admission gate already spans every product skill — so a plant
 * session that loaded any one product skill could see this tool without a new
 * row, a new namespace or a new activation entry. The Optix row keeps its own
 * Toolchain panel; the overlap on dotnet, Tesseract and the companion service
 * is deliberate — same bundled installers, same state, one cross-product view.
 *
 * The probes are deliberately triage-grade: path and command lookups that
 * answer "is it here at all", with the detail naming what was found and the
 * per-product status tool to call for depth (`l5x_studio_sdk_status`,
 * `ftview_studio_status`, `ecad_status`, the Optix Toolchain panel). The board
 * never disagrees with a refusal because it installs through the same bundled
 * scripts the Optix Toolchain uses, and a licensed product is never installed
 * from here — a guided row says so instead of offering a button that cannot
 * work.
 *
 * The package stays on node built-ins: the installers are the Optix payload's
 * own PowerShell scripts, resolved by relative path in both trees (packages/
 * and vendor/), so this module imports nothing from a sibling package.
 *
 * @module dsh-engineering-resources/dependencies
 */

import { execFile } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** The one host route the resources row's settings board reads and posts to. */
export const DEPENDENCIES_ROUTE = '/engineering/dependencies'

/** A token outlives one page interaction, not a session. */
const TOKEN_TTL_MS = 120_000
/** The panel sends a two-field object; anything bigger is not that panel. */
const MAX_BODY_BYTES = 8192
/** How much installer output the report carries back. */
const OUTPUT_TAIL = 400
/** An install is a download plus its own installer; it gets more room than a probe. */
const INSTALL_TIMEOUT_MS = 300_000
/** A probe never blocks the board: the companion-service health check gives up fast. */
const HEALTH_TIMEOUT_MS = 1500
/** Every bundled installer is PowerShell. */
const POWERSHELL = 'powershell.exe'
/** The actions the panel may post; the tool exposes the same set as parameters. */
const ROUTE_ACTIONS = ['install', 'uninstall', 'recheck'] as const

/** The states a dependency can be in. The board shows the word, never colour alone. */
export type NeedState = 'ready' | 'missing' | 'not_installed' | 'stopped' | 'bundle_native' | 'manual'

/** One row of the board, with the fields the settings page renders and the tool returns. */
export interface NeedRow {
  id: string
  product: string
  title: string
  required: boolean
  /** Status-only rows (informational) never demand an install. */
  info: boolean
  state: NeedState
  version: string
  /** Which tools this dependency unblocks, in plain words. */
  enables: string
  /** Whether a button can install it: `winget`, this bundle's `script`, or `none`. */
  installable: boolean
  method: string
  uninstallable: boolean
  action: string
  command: string
  caveat: string
  detail: string
  /** What a person does for a licensed piece — guidance text, never an installer. */
  guidance: string
}

/** A capability that works on this machine with nothing installed. */
export interface CapabilityRow {
  title: string
  enables: string
  note: string
}

/** One product's section of the board. */
export interface GroupRow {
  product: string
  title: string
  needs: NeedRow[]
}

/** The whole board: grouped dependencies, the native capabilities, and the verdict. */
export interface BoardReport {
  environment: Record<string, string>
  groups: GroupRow[]
  capabilities: CapabilityRow[]
  ready: boolean
  missing_required: string[]
  missing_optional: string[]
  next: string
}

/** A probe's answer. */
interface ProbeResult {
  state: NeedState
  version?: string
  detail?: string
}

/** The manifest entry: what the board knows about one dependency. */
interface NeedSpec {
  id: string
  product: string
  title: string
  required: boolean
  info?: boolean
  enables: string
  guidance: string
  probe: () => Promise<ProbeResult> | ProbeResult
  /** winget package id, when one exists and winget is the preferred path. */
  wingetId?: string
  /** Bundled installer file name under the Optix toolchain scripts. */
  script?: string
  uninstallable?: boolean
  order: number
}

/** The products the board groups by, in display order. */
const PRODUCT_ORDER: Array<{ product: string; title: string }> = [
  { product: 'l5x', title: 'Studio 5000 L5X' },
  { product: 'ftview', title: 'FactoryTalk View ME' },
  { product: 'mwi', title: 'MotionWorks IEC' },
  { product: 'optix', title: 'FactoryTalk Optix' },
  { product: 'electrical', title: 'Electrical Designer' },
  { product: 'legacy', title: 'RSLogix 500 / 5 migration' },
  { product: 'shared', title: 'Shared' },
]

/**
 * Whether an executable is reachable the way a spawned child would find it.
 *
 * Mirrors the Optix toolchain's probe, including the winget alias under the
 * per-user WindowsApps folder that a scrubbed environment may not name.
 * @param name - Executable name without an extension.
 * @param env - Environment to search.
 * @returns The absolute path, or an empty string.
 */
export function commandOnPath(name: string, env: NodeJS.ProcessEnv = process.env): string {
  const extensions = String(env.PATHEXT ?? '.COM;.EXE;.BAT;.CMD').split(';').filter(Boolean)
  const candidates: string[] = []
  for (const directory of String(env.PATH ?? '').split(';').filter(Boolean)) {
    for (const extension of extensions) {
      candidates.push(join(directory, `${name}${extension.toLowerCase()}`), join(directory, `${name}${extension.toUpperCase()}`))
    }
  }
  if (name.toLowerCase() === 'winget' && env.LOCALAPPDATA !== undefined) {
    candidates.push(join(env.LOCALAPPDATA, 'Microsoft', 'WindowsApps', 'winget.exe'))
    candidates.push(join(env.ProgramFiles ?? '', 'WindowsApps', 'Microsoft.DesktopAppInstaller_8wekyb3d8bbwe', 'winget.exe'))
  }
  for (const candidate of candidates) if (existsSync(candidate)) return candidate
  return ''
}

/**
 * Scan the top level of one directory for entries matching a pattern.
 *
 * Triage-grade on purpose: the board answers "is it here at all", and the
 * detail names what was found so a person can confirm. A missing directory is
 * an empty result, not an error.
 * @param directory - Absolute directory to scan.
 * @param pattern - Match against each entry's name, case-insensitive.
 * @returns The matching entry names, stable order.
 */
function scanDirectory(directory: string, pattern: RegExp): string[] {
  if (!existsSync(directory)) return []
  try {
    return readdirSync(directory, { withFileTypes: true })
      .filter(entry => entry.isDirectory() && pattern.test(entry.name))
      .map(entry => entry.name)
      .sort((left, right) => left.localeCompare(right))
  } catch {
    return []
  }
}

/** The Rockwell and Yaskawa install roots this host's probes look under. */
function vendorRoots(): string[] {
  const pf = process.env.ProgramFiles ?? 'C:\\Program Files'
  const pf86 = process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)'
  return [
    join(pf86, 'Rockwell Software'), join(pf, 'Rockwell Software'),
    join(pf86, 'Rockwell Automation'), join(pf, 'Rockwell Automation'),
    join(pf86, 'Yaskawa'), join(pf, 'Yaskawa'),
    pf86, pf,
  ]
}

/** The absolute path of a bundled Optix installer, or "" when the payload lacks it. */
function optixScript(file: string): string {
  // This module compiles to <root>/resources/lib/dependencies.js in both trees
  // (packages/ and vendor/), so one relative hop pair reaches the Optix scripts.
  const here = dirname(fileURLToPath(import.meta.url))
  const path = join(here, '..', '..', 'optix', 'toolchain', file)
  return existsSync(path) ? path : ''
}

/**
 * Run one bundled installer and resolve its combined output, never rejecting.
 *
 * `-ExecutionPolicy Bypass` is scoped to this process and is the documented way
 * to run a shipped script on a box whose policy forbids unsigned files; the
 * script itself is in the tarball the engineer installed.
 * @param path - Script path from `optixScript`.
 * @param args - Script arguments.
 * @param signal - Cancellation.
 * @returns `{ ok, output, code }`.
 */
function runScript(path: string, args: string[], signal?: AbortSignal): Promise<{ ok: boolean; output: string; code: number }> {
  return new Promise(resolve => {
    execFile(
      POWERSHELL,
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path, ...args],
      { timeout: INSTALL_TIMEOUT_MS, windowsHide: true, maxBuffer: 4_000_000, encoding: 'utf8', signal },
      (error, stdout, stderr) => {
        resolve({ ok: error === null, output: `${stdout ?? ''}\n${stderr ?? ''}`.trim(), code: error === null ? 0 : typeof error.code === 'number' ? error.code : 1 })
      },
    )
  })
}

/**
 * Run one command and resolve its combined output, never rejecting.
 *
 * An install that fails is a report, not an exception: the page has to show the
 * installer's own words, and `engineering_dependencies` has to answer with them.
 * @param command - Executable.
 * @param args - Arguments.
 * @param signal - Cancellation.
 * @returns `{ ok, output, code }`.
 */
function runCommand(command: string, args: string[], signal?: AbortSignal): Promise<{ ok: boolean; output: string; code: number }> {
  return new Promise(resolve => {
    execFile(command, args, { timeout: INSTALL_TIMEOUT_MS, windowsHide: true, maxBuffer: 4_000_000, encoding: 'utf8', signal }, (error, stdout, stderr) => {
      resolve({ ok: error === null, output: `${stdout ?? ''}\n${stderr ?? ''}`.trim(), code: error === null ? 0 : typeof error.code === 'number' ? error.code : 1 })
    })
  })
}

/** Strip the escape sequences winget writes for its progress spinner. */
function stripAnsi(text: string): string {
  return String(text ?? '').replace(/\u001B\[[0-9;]*[A-Za-z]/gu, '')
}

/** The last part of an installer log, which is where the failure lives. */
function tail(text: string): string {
  const clean = stripAnsi(text).trim()
  return clean.length <= OUTPUT_TAIL ? clean : `…${clean.slice(-OUTPUT_TAIL)}`
}

/** Probe the .NET SDK the way the bundled installers leave it. */
function probeDotnet(): ProbeResult {
  const onPath = commandOnPath('dotnet')
  if (onPath !== '') return { state: 'ready', detail: onPath }
  const localAppData = process.env.LOCALAPPDATA ?? ''
  const programFiles = process.env.ProgramFiles ?? 'C:\\Program Files'
  const candidates = [
    join(localAppData, 'Microsoft', 'dotnet', 'dotnet.exe'),
    join(programFiles, 'dotnet', 'dotnet.exe'),
  ]
  for (const candidate of candidates) if (existsSync(candidate)) return { state: 'ready', detail: candidate }
  return { state: 'missing', detail: 'No dotnet.exe on PATH or at the bundled installer destinations.' }
}

/** Probe Tesseract the way the bundled installer and winget leave it. */
function probeTesseract(): ProbeResult {
  const onPath = commandOnPath('tesseract')
  if (onPath !== '') return { state: 'ready', detail: onPath }
  const localAppData = process.env.LOCALAPPDATA ?? ''
  const candidate = join(localAppData, 'Programs', 'Tesseract-OCR', 'tesseract.exe')
  if (existsSync(candidate)) return { state: 'ready', detail: candidate }
  return { state: 'not_installed', detail: 'No tesseract.exe on PATH or at the bundled installer destination.' }
}

/** Probe the companion service by its health endpoint, then by its install folder. */
async function probeService(signal?: AbortSignal): Promise<ProbeResult> {
  const url = 'http://127.0.0.1:8765/health'
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS) })
    if (response.ok) return { state: 'ready', detail: `${url} answered` }
  } catch {
    // Below: distinguish "installed but down" from "never installed".
  }
  const localAppData = process.env.LOCALAPPDATA ?? ''
  if (existsSync(join(localAppData, 'ftx-mcp'))) {
    return { state: 'stopped', detail: `${url} did not answer; an install exists under %LOCALAPPDATA%\\ftx-mcp.` }
  }
  return { state: 'not_installed', detail: `${url} did not answer and no install exists under %LOCALAPPDATA%\\ftx-mcp.` }
}

/** Probe SQL Server client tools for the tag-database snapshot. */
function probeSqlTools(): ProbeResult {
  const sqlcmd = commandOnPath('sqlcmd')
  if (sqlcmd !== '') return { state: 'ready', detail: sqlcmd }
  const sqllocaldb = commandOnPath('sqllocaldb')
  if (sqllocaldb !== '') return { state: 'ready', detail: `${sqllocaldb} (sqlcmd not found)` }
  return { state: 'not_installed', detail: 'No sqlcmd or sqllocaldb on PATH.' }
}

/** Probe one Rockwell-family product by scanning the vendor roots for a name. */
function vendorProductProbe(pattern: RegExp, roots?: string[]): () => Promise<ProbeResult> {
  return async () => {
    for (const root of roots ?? vendorRoots()) {
      const found = scanDirectory(root, pattern)
      if (found.length > 0) return { state: 'ready', detail: `Found under ${root}: ${found.join(', ')}` }
    }
    return { state: 'not_installed', detail: `No directory matching /${pattern.source}/i under the vendor install roots.` }
  }
}

/**
 * The manifest: every dependency the bundle's tools declare, grouped by the
 * product that needs it. `enables` names the tools in plain words; `guidance`
 * is what a person does for a licensed piece.
 */
export const MANIFEST: readonly NeedSpec[] = [
  {
    id: 'studio5000', product: 'l5x', title: 'Studio 5000 Logix Designer + SDK service', required: true, order: 1,
    enables: 'l5x_verify_offline_l5x, l5x_build_acd_from_draft, l5x_edit_io_descriptions, l5x_export_acd_to_l5x, l5x_capture_controller_snapshot, l5x_change_controller_mode, l5x_download_project — everything that builds, exports or talks to a controller through the SDK.',
    guidance: 'Install Studio 5000 (Logix Designer) with the Logix Designer SDK from Rockwell using the account that owns the licence. The bundle never installs licensed products.',
    probe: vendorProductProbe(/studio\s*5000/i, [join(process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)', 'Rockwell Software'), join(process.env.ProgramFiles ?? 'C:\\Program Files', 'Rockwell Software')]),
  },
  {
    id: 'livecip', product: 'l5x', title: 'Live EtherNet/IP reads (bundle-native CIP)', required: false, info: true, order: 2,
    enables: 'l5x_poll_live_tags, l5x_read_live_tags, l5x_read_live_tag, l5x_controller_identity, l5x_discover_controllers, l5x_read_controller_clock, l5x_write_live_tag — tag polling, batch reads, identity and discovery over EtherNet/IP with no Studio, no Linx and no SDK.',
    guidance: '',
    probe: () => ({ state: 'bundle_native', detail: 'The bundle ships its own CIP worker; nothing to install. A reachable controller on the network is the only requirement.' }),
  },
  {
    id: 'ftviewme', product: 'ftview', title: 'FactoryTalk View ME + vendor export server', required: true, order: 3,
    enables: 'ftview_export, ftview_apps — the documented text exports the read and edit surface works from.',
    guidance: 'Install FactoryTalk View ME (with its export server) from Rockwell using the account that owns the licence.',
    probe: vendorProductProbe(/factorytalk view(?!.*studio)/i),
  },
  {
    id: 'studio-me', product: 'ftview', title: 'FactoryTalk View Studio ME', required: true, order: 4,
    enables: 'ftview_studio_import_prepare, ftview_component_package, ftview_studio_handoff — the Studio import handoff for the parts the agent should not change itself.',
    guidance: 'Install FactoryTalk View Studio ME from Rockwell using the account that owns the licence.',
    probe: vendorProductProbe(/factorytalk view.*studio|view studio/i),
  },
  {
    id: 'sqltools', product: 'ftview', title: 'SQL Server tools (tag-database snapshot)', required: false, order: 5,
    enables: 'ftview_tag_snapshot — renders the wizard-identical tag CSV from the application database; the vendor wizard stays the fallback when this is absent.',
    guidance: 'Install SQL Server client tools (sqlcmd) or a LocalDB instance from Microsoft. The vendor tag wizard remains the fallback.',
    probe: probeSqlTools,
  },
  {
    id: 'mwi3', product: 'mwi', title: 'MotionWorks IEC 3 Pro', required: true, order: 6,
    enables: 'every mw_* tool — session, reads, verify, edit and compile run against the MotionWorks IDE.',
    guidance: 'Install MotionWorks IEC 3 Pro from Yaskawa. The bundle never installs licensed products.',
    probe: vendorProductProbe(/motionworks/i, [join(process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)', 'Yaskawa'), join(process.env.ProgramFiles ?? 'C:\\Program Files', 'Yaskawa')]),
  },
  {
    id: 'optix-studio', product: 'optix', title: 'FactoryTalk Optix Studio 1.8.1', required: true, order: 7,
    enables: 'every Optix bridge read and authoring call — the bridge runs inside Studio, so nothing reads or authors a project without it.',
    guidance: 'Install FactoryTalk Optix Studio 1.8.1 from Rockwell using the account that owns the licence.',
    probe: vendorProductProbe(/optix/i),
  },
  {
    id: 'dotnet8', product: 'optix', title: '.NET 8 SDK', required: false, order: 8,
    enables: 'optix_build — compiles the NetLogic C# solution; bridge reads and model authoring do not need it.',
    guidance: 'winget install --id Microsoft.DotNet.SDK.8, or run this bundle\u2019s install-dotnet.ps1 (no administrator prompt).',
    wingetId: 'Microsoft.DotNet.SDK.8', script: 'install-dotnet.ps1',
    probe: probeDotnet,
  },
  {
    id: 'tesseract', product: 'optix', title: 'Tesseract OCR', required: false, order: 9,
    enables: 'optix_ocr — reads canvas text from a served preview when a screen has no accessibility tree.',
    guidance: 'winget install --id UB-Mannheim.TesseractOCR, or run this bundle\u2019s install-tesseract.ps1 (pinned 5.4.0, SHA-256 and signer checked).',
    wingetId: 'UB-Mannheim.TesseractOCR', script: 'install-tesseract.ps1',
    probe: probeTesseract,
  },
  {
    id: 'ftzmcp', product: 'optix', title: 'ftx-mcp companion service', required: false, order: 10,
    enables: 'optix_screenshot, optix_save foreground automation, native input and the doctor — CDP capture and save helpers. Bridge reads and authoring do not need it.',
    guidance: 'Run this bundle\u2019s install-ftx-mcp.ps1 (private venv under %LOCALAPPDATA%\\ftx-mcp, one scheduled task, no administrator prompt).',
    script: 'install-ftx-mcp.ps1', uninstallable: true,
    probe: probeService,
  },
  {
    id: 'opencad', product: 'electrical', title: 'OpenCAD Studio + OpenCadElectrical plugin', required: true, order: 11,
    enables: 'every ecad_* tool — the drafting surface and the Electrical plugin, reached through the editor\u2019s own MCP server.',
    guidance: 'Install OpenCAD Studio and the OpenCadElectrical plugin from their own distribution. The bundle never installs or bundles the editor.',
    probe: vendorProductProbe(/opencad/i),
  },
  {
    id: 'rslogix500', product: 'legacy', title: 'RSLogix 500 (SLC 500 / MicroLogix)', required: true, order: 12,
    enables: 'slc_read and the migration readers — open a legacy project hidden through the 32-bit automation server and never save.',
    guidance: 'Install RSLogix 500 from Rockwell (32-bit) using the account that owns the licence. The text-export reader answers from an export alone when it is absent.',
    probe: vendorProductProbe(/rslogix\s*500/i),
  },
  {
    id: 'rslogix5', product: 'legacy', title: 'RSLogix 5 (PLC-5)', required: true, order: 13,
    enables: 'plc5_open, plc5_data_read and the migration readers — open a .RSP project hidden and never save.',
    guidance: 'Install RSLogix 5 from Rockwell (32-bit) using the account that owns the licence. The container reader answers from the file alone when it is absent.',
    probe: vendorProductProbe(/rslogix\s*5(?!\d)/i),
  },
  {
    id: 'winget', product: 'shared', title: 'winget (App Installer)', required: false, info: true, order: 14,
    enables: 'the one-click install path for .NET, Tesseract and the companion service; without it the bundled scripts are the path.',
    guidance: 'Install App Installer from the Microsoft Store. The bundled scripts work without it.',
    probe: () => (commandOnPath('winget') === ''
      ? { state: 'not_installed', detail: 'No winget.exe on PATH or under WindowsApps.' }
      : { state: 'ready', detail: commandOnPath('winget') }),
  },
]

/** The capabilities that work on this machine with nothing installed. */
export const CAPABILITIES: readonly CapabilityRow[] = [
  {
    title: 'Live EtherNet/IP reads',
    enables: 'l5x_poll_live_tags, l5x_read_live_tags, l5x_controller_identity, l5x_discover_controllers, l5x_read_controller_clock',
    note: 'The bundle ships its own CIP worker — a reachable controller is the only requirement. MPiec drives refuse direct Logix CIP; read drive status through the master\u2019s connection images.',
  },
  {
    title: 'Alarm decode and cross-reference',
    enables: 'ftview_alarm_snapshot, ftview_alarm_report, ftview_cross_reference',
    note: 'The decoder reads the real .mal store (including the narrow header of near-empty databases); the cross-reference resolves the SLC data-table dialect against an L5X.',
  },
  {
    title: 'Display render and preview',
    enables: 'ftview_render (with its sheet option), the FactoryTalk View display preview face',
    note: 'Renders displays and sheets to SVG/PNG for review without Studio.',
  },
  {
    title: 'Migration lint and report',
    enables: 'migration_assess, l5k_lint, migration_resolve, migration_report',
    note: 'Lints the wizard\u2019s .L5K, resolves its conversion markers and writes the report from the legacy project and the export alone.',
  },
  {
    title: 'Ladder and drawing viewers',
    enables: 'the L5X ladder viewer, the DXF/DWG drawing preview, l5x_routine_diagram',
    note: 'Client faces and generated diagrams need nothing beyond the bundle itself.',
  },
]

/** The environment facts the board states once. */
function environmentReport(): Record<string, string> {
  return {
    platform: `${process.platform} ${process.arch}`,
    node: process.version,
    winget: commandOnPath('winget') === '' ? 'none' : 'winget',
  }
}

/** Build one report row from a spec and its probe result. */
function row(spec: NeedSpec, result: ProbeResult): NeedRow {
  const installable = spec.wingetId !== undefined || spec.script !== undefined
  return {
    id: spec.id,
    product: spec.product,
    title: spec.title,
    required: spec.required,
    info: spec.info === true,
    state: result.state,
    version: result.version ?? '',
    enables: spec.enables,
    installable,
    method: spec.wingetId !== undefined ? 'winget' : spec.script !== undefined ? 'script' : 'none',
    uninstallable: spec.uninstallable === true,
    action: installable ? 'install' : '',
    command: spec.wingetId !== undefined ? `winget install --id ${spec.wingetId}` : '',
    caveat: '',
    detail: result.detail ?? '',
    guidance: spec.guidance,
  }
}

/**
 * Read the whole board: every manifest entry probed, grouped by product, with
 * the native capabilities and the verdict.
 *
 * `probe` exists so the tests can answer without touching this machine; the
 * real probes are the lookups above, so the board cannot disagree with what an
 * install would find.
 * @param options - `{ signal, probe }`, where probe maps id to a stub.
 * @returns The grouped report.
 */
export async function dependenciesReport(options: { signal?: AbortSignal; probe?: Record<string, () => Promise<ProbeResult> | ProbeResult> } = {}): Promise<BoardReport> {
  options.signal?.throwIfAborted()
  const results = await Promise.all(MANIFEST.map(spec =>
    Promise.resolve(options.probe?.[spec.id] !== undefined ? options.probe[spec.id]!() : spec.probe())))
  options.signal?.throwIfAborted()
  const rows = MANIFEST.map((spec, index) => row(spec, results[index] as ProbeResult))
  const groups: GroupRow[] = []
  for (const { product, title } of PRODUCT_ORDER) {
    const needs = rows.filter(entry => entry.product === product)
    if (needs.length > 0) groups.push({ product, title, needs })
  }
  const missingRequired = rows.filter(entry => entry.required && (entry.state === 'missing' || entry.state === 'not_installed')).map(entry => entry.id)
  const missingOptional = rows.filter(entry => !entry.required && !entry.info && (entry.state === 'missing' || entry.state === 'not_installed')).map(entry => entry.id)
  const ready = missingRequired.length === 0
  const next = ready
    ? 'Everything required is present. The board is a triage surface: a per-product status tool names the exact version and what is still unproved.'
    : `Missing required: ${missingRequired.join(', ')}. Install them from their vendor (the board names each one), or press Recheck after installing.`
  return { environment: environmentReport(), groups, capabilities: [...CAPABILITIES], ready, missing_required: missingRequired, missing_optional: missingOptional, next }
}

/** The result of one install/uninstall action. */
export interface ActionResult {
  ok: boolean
  need: string
  action: string
  state: string
  method: string
  command: string
  output_tail: string
  caveat: string
  next: string
}

/**
 * Run one board action: install or uninstall a dependency, or refuse honestly.
 *
 * A licensed piece is never installed from here — the answer is the guidance
 * text and the state `manual`. A bundled installer runs the same script the
 * Optix Toolchain runs, so the two surfaces cannot drift.
 * @param need - The dependency id.
 * @param action - `install` or `uninstall`.
 * @param options - `{ signal }`.
 * @returns The action result.
 */
export async function dependenciesAction(need: string, action: string, options: { signal?: AbortSignal } = {}): Promise<ActionResult> {
  const spec = MANIFEST.find(entry => entry.id === need)
  if (spec === undefined) {
    return { ok: false, need, action, state: 'unknown', method: 'none', command: '', output_tail: '', caveat: `Unknown dependency "${need}".`, next: 'Call the tool with action report for the ids this board knows.' }
  }
  if (action === 'uninstall') {
    if (!spec.uninstallable || spec.script === undefined) {
      return { ok: false, need, action, state: 'refused', method: 'none', command: '', output_tail: '', caveat: `${need} is not something this bundle installed, so there is nothing here to remove.`, next: '' }
    }
    const script = optixScript('uninstall-ftx-mcp.ps1')
    if (script === '') {
      return { ok: false, need, action, state: 'refused', method: 'none', command: '', output_tail: '', caveat: 'The uninstall script is not in this payload.', next: '' }
    }
    const result = await runScript(script, [], options.signal)
    return {
      ok: result.ok, need, action, state: result.ok ? 'removed' : 'failed', method: 'script', command: script,
      output_tail: tail(result.output), caveat: result.ok ? '' : `The uninstaller exited ${result.code}.`,
      next: result.ok ? 'The companion service is gone; copies of it on PATH would still answer.' : 'Read the output tail and retry, or remove the install by hand.',
    }
  }
  if (action !== 'install') {
    return { ok: false, need, action, state: 'refused', method: 'none', command: '', output_tail: '', caveat: `Unknown action "${action}".`, next: 'Actions are install, uninstall and recheck.' }
  }
  // A licensed piece: guidance, never a button that cannot work.
  if (spec.wingetId === undefined && spec.script === undefined) {
    return { ok: false, need, action, state: 'manual', method: 'none', command: '', output_tail: '', caveat: spec.guidance, next: spec.guidance }
  }
  const winget = commandOnPath('winget')
  if (spec.wingetId !== undefined && winget !== '') {
    const result = await runCommand(winget, ['install', '--id', spec.wingetId, '--accept-package-agreements', '--accept-source-agreements'], options.signal)
    return {
      ok: result.ok, need, action, state: result.ok ? 'installed' : 'failed', method: 'winget', command: `winget install --id ${spec.wingetId}`,
      output_tail: tail(result.output), caveat: result.ok ? '' : `winget exited ${result.code}.`,
      next: result.ok ? `${need} is ready. The tool that refused it works now.` : 'Read the output tail, fix what it names, then press Recheck.',
    }
  }
  if (spec.script !== undefined) {
    const script = optixScript(spec.script)
    if (script !== '') {
      const result = await runScript(script, [], options.signal)
      return {
        ok: result.ok, need, action, state: result.ok ? 'installed' : 'failed', method: 'script', command: script,
        output_tail: tail(result.output), caveat: result.ok ? '' : `The installer exited ${result.code}.`,
        next: result.ok ? `${need} is ready. The tool that refused it works now.` : 'Read the output tail, fix what it names, then press Recheck.',
      }
    }
  }
  return {
    ok: false, need, action, state: 'manual', method: 'none', command: '', output_tail: '',
    caveat: `No package manager and no bundled installer in this payload for ${need}. ${spec.guidance}`,
    next: 'Install it by the vendor\u2019s own path, then press Recheck.',
  }
}

/** The failure envelope every resource tool returns. */
function failure(error: unknown): unknown {
  const code = typeof error === 'object' && error !== null && typeof (error as { code?: unknown }).code === 'string'
    ? (error as { code: string }).code
    : 'INTERNAL'
  const message = error instanceof Error ? error.message : String(error)
  return {
    error: {
      code,
      message,
      fix: code === 'NEED_REQUIRED' ? 'Pass need: the dependency id from the report.' : 'Correct the argument and retry; the board reads the machine and needs no network.',
      candidates: [],
    },
  }
}

/** Render one JSON result as text, the shape the harness tool contract requires. */
const renderJson = (_args: unknown, value: unknown): Array<{ type: 'text'; text: string }> => [{
  type: 'text',
  text: typeof value === 'string' ? value : JSON.stringify(value, null, 2),
}]

/**
 * The `engineering_dependencies` tool definition.
 *
 * One operation, two callers: this tool and the resources row's settings board
 * read the same report and run the same actions, so neither can disagree with
 * the other.
 * @returns The tool definition.
 */
export function dependenciesTool() {
  return {
    name: 'engineering_dependencies',
    description: 'Report what this machine needs for the bundle\u2019s tools to work — Studio 5000, FactoryTalk View ME and Studio ME, MotionWorks IEC, Optix Studio, the .NET SDK, Tesseract, the ftx-mcp service, RSLogix 500/5, SQL tools and winget — grouped by product, with the state of each and the tools it unblocks; and install the ones this bundle can (winget where the machine has it, otherwise a bundled per-user installer). The resources row\u2019s settings board shows the same report with the same buttons. Licensed products are never installed from here: their rows carry guidance instead. Call report before telling an engineer a tool cannot run on this host, and read the bundle-native capabilities section before reaching for an external substitute — live EtherNet/IP reads ship with the bundle and need nothing installed.',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['report', 'install', 'recheck', 'uninstall'], description: 'report lists every dependency and its state; install runs the installer for need and reports again; recheck re-reads the machine without changing it; uninstall removes the companion service this bundle installed.' },
        need: { type: 'string', description: 'Which dependency the action concerns. install accepts the installable ids (dotnet8, tesseract, ftzmcp); uninstall accepts ftzmcp only; every id may be reported.' },
      },
      additionalProperties: false,
      required: [],
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: renderJson },
    presentCall: () => ({ card: 'generic', title: 'Engineering dependencies', kind: 'read' as const }),
    async execute(args: Readonly<Record<string, unknown>> = {}, exec?: { signal?: AbortSignal }) {
      const action = typeof args.action === 'string' && args.action !== '' ? args.action : 'report'
      const need = typeof args.need === 'string' ? args.need : ''
      try {
        exec?.signal?.throwIfAborted()
        if (action === 'install' || action === 'uninstall') {
          if (need === '') throw Object.assign(new Error('An install or uninstall needs the dependency id.'), { code: 'NEED_REQUIRED' })
          return await dependenciesAction(need, action, { signal: exec?.signal })
        }
        const report = await dependenciesReport({ signal: exec?.signal })
        return { action, ...report }
      } catch (error) {
        return failure(error)
      }
    },
  }
}

/** The host request shape the route reads. */
interface RouteRequest {
  method: string
  headers: Record<string, string | string[] | undefined>
  on(event: 'data' | 'end' | 'error', handler: (chunk?: Buffer | Error) => void): void
  destroy(): void
}

/** The host response shape the route writes. */
interface RouteResponse {
  writeHead(status: number, headers: Record<string, string>): void
  end(body: string): void
}

/** Single-use, short-lived tokens, so a page cannot be driven by another origin. */
const tokens = new Map<string, number>()

/** @returns A fresh token, expiring in `TOKEN_TTL_MS`. */
function issueToken(): string {
  const now = Date.now()
  for (const [key, expires] of tokens) if (expires <= now) tokens.delete(key)
  const token = randomBytes(16).toString('hex')
  tokens.set(token, now + TOKEN_TTL_MS)
  return token
}

/**
 * Consume a token: a second post with the same one is refused.
 * @param token - The header value.
 * @returns true when it was valid and unused.
 */
function redeemToken(token: unknown): boolean {
  if (typeof token !== 'string' || token === '') return false
  const expires = tokens.get(token)
  if (expires === undefined) return false
  tokens.delete(token)
  return expires > Date.now()
}

/**
 * Whether a request came from the app's own page.
 *
 * `sec-fetch-site` is the reliable signal for a browser; `origin` covers the
 * rest. A request that carries neither is still token-gated, because the token
 * is only ever handed to the page that loaded the route.
 * @param request - The host request.
 * @returns true when the browser says the request is same-origin, or says nothing.
 */
function sameOrigin(request: RouteRequest): boolean {
  const site = request.headers['sec-fetch-site']
  if (site !== undefined && site !== 'same-origin') return false
  const origin = request.headers.origin
  if (origin === undefined) return true
  try {
    return new URL(origin).host === request.headers.host
  } catch {
    return false
  }
}

/** Write one JSON answer. */
function answer(response: RouteResponse, status: number, body: unknown): void {
  response.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' })
  response.end(JSON.stringify(body))
}

/** Read a small JSON body, refusing anything that is not one. */
function readBody(request: RouteRequest): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    request.on('data', (chunk?: Buffer | Error) => {
      const buffer = chunk as Buffer
      size += buffer.length
      if (size > MAX_BODY_BYTES) {
        reject(new Error(`request body over ${MAX_BODY_BYTES} bytes`))
        request.destroy()
        return
      }
      chunks.push(buffer)
    })
    request.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8').trim()
      if (text === '') return resolve({})
      try {
        const value = JSON.parse(text)
        if (value === null || typeof value !== 'object' || Array.isArray(value)) return reject(new Error('body must be a JSON object'))
        resolve(value as Record<string, unknown>)
      } catch {
        reject(new Error('body is not JSON'))
      }
    })
    request.on('error', error => reject(error instanceof Error ? error : new Error(String(error))))
  })
}

/**
 * Mount the settings board's host route.
 *
 * GET returns the report and a single-use token; POST needs that token and is
 * same-origin only. A host without a web server leaves the board to answer
 * "call engineering_dependencies instead", exactly like the Optix panel.
 * @param ctx - The row's context (gated or plain).
 * @param options - `{ signal }`.
 */
export function mountDependenciesRoutes(ctx: { inject?: (names: string[], callback: (scope: unknown) => unknown) => unknown }, options: { signal?: AbortSignal } = {}): void {
  if (typeof ctx.inject !== 'function') return
  ctx.inject(['webServer'], (injected: unknown) => {
    const scope = injected as {
      webServer?: { register?(route: unknown): void }
      effect?: (register: () => void, label: string) => unknown
    }
    const register = (): void => {
      scope.webServer?.register?.({
        kind: 'exact',
        path: DEPENDENCIES_ROUTE,
        handler: async (request: RouteRequest, response: RouteResponse) => {
          if (request.method === 'GET') {
            const report = await dependenciesReport().catch((error: unknown) => ({
              environment: environmentReport(), groups: [], capabilities: [], ready: false,
              missing_required: [], missing_optional: [],
              next: '', error: error instanceof Error ? error.message : String(error),
            }))
            answer(response, 200, { ok: (report as { error?: string }).error === undefined, report, token: issueToken(), expires_in_s: TOKEN_TTL_MS / 1000 })
            return
          }
          if (request.method !== 'POST') {
            answer(response, 405, { ok: false, error: 'GET or POST only' })
            return
          }
          if (!sameOrigin(request)) {
            answer(response, 403, { ok: false, error: 'cross-origin request refused' })
            return
          }
          if (!redeemToken(request.headers['x-engineering-token'])) {
            answer(response, 403, { ok: false, error: 'missing or expired token: reload the panel' })
            return
          }
          let body: Record<string, unknown>
          try {
            body = await readBody(request)
          } catch (error) {
            answer(response, 400, { ok: false, error: error instanceof Error ? error.message : String(error) })
            return
          }
          const action = typeof body.action === 'string' ? body.action : 'recheck'
          const need = typeof body.need === 'string' ? body.need : ''
          if (!(ROUTE_ACTIONS as readonly string[]).includes(action)) {
            answer(response, 400, { ok: false, error: `unknown action "${action}"` })
            return
          }
          if (action !== 'recheck') {
            const spec = MANIFEST.find(entry => entry.id === need)
            if (spec === undefined) {
              answer(response, 400, { ok: false, error: `unknown need "${need}"` })
              return
            }
            if (action === 'uninstall' && !spec.uninstallable) {
              answer(response, 409, { ok: false, error: `${need} is not something this bundle installed.` })
              return
            }
          }
          try {
            if (action === 'recheck') {
              answer(response, 200, { ok: true, report: await dependenciesReport() })
              return
            }
            const result = await dependenciesAction(need, action, options)
            // A refusal is a documented answer, not a 500: the panel prints it.
            answer(response, result.ok ? 200 : 409, result)
          } catch (error) {
            answer(response, 409, { ok: false, error: error instanceof Error ? error.message : String(error) })
          }
        },
      })
    }
    // The host's `effect` schedules the registration and may return nothing;
    // the fallback keeps a double (or an older host) mounting the route now.
    scope.effect?.(register, 'engineering-dependencies: routes') ?? register()
  })
}
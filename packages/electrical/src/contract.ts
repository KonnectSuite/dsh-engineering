/**
 * What this row expects of the editor and the plugin, and how it notices drift.
 *
 * The plugin ships daily. Behaviour is therefore never chosen by a version
 * string: a feature is available when the live probe says the plugin is at or
 * above its floor and the host exposes the tools it needs. The snapshot below
 * exists to *describe* the pair this row was written against, to classify what
 * changed, and to give `ecad_status` something truthful to compare.
 *
 * @module dsh-engineering-electrical/contract
 */

/**
 * The pair this row was authored against.
 *
 * The plugin is pinned by TAG, not by branch: `main` lagged the newest tag by
 * two minor releases when this snapshot was taken, so the tag and its commit
 * are the only stable reference. `tested` lists every tag whose surface this
 * row has actually been checked against.
 */
export const SNAPSHOT = {
  plugin: '0.11.0',
  pluginTag: 'v0.11.0',
  pluginCommit: '3f96e348dff2868936d21d7900d939b68620d4db',
  host: '2026.49',
  hostApi: 46,
  hostCommit: 'e71c5e253321a2f7d36e971672cb2a57b26a0ee5',
  captured: '2026-12-08',
} as const

/** Every plugin tag this row's surface was checked against, oldest first. */
export const TESTED_VERSIONS = ['0.9.0', '0.10.0', '0.10.1', '0.11.0'] as const

/** The module classes shipped in `content/modules` at the pinned tag. */
export const MODULE_CLASSES = [
  { id: 'PLC_DI16', positions: 32, note: '16-channel PLC input card, 32 terminals.' },
  { id: 'VFD_6P', positions: 6, note: 'Drive power section, six positions.' },
] as const

/** The drawing templates shipped in `content/templates` at the pinned tag. */
export const TEMPLATES = [
  'FC-ANSI-A',
  'FC-ANSI-A-portrait',
  'FC-ANSI-B',
  'FC-ANSI-B-portrait',
  'FC-ANSI-C',
  'FC-ANSI-D',
  'FC-ISO-A3',
  'FC-ISO-A4',
] as const

/** The host MCP tools the row relies on. */
export const HOST_TOOLS = [
  'ocs_sessions',
  'ocs_read',
  'ocs_execute',
  'ocs_capture',
  'ocs_inspect',
  'ocs_query',
  'ocs_find_text',
  'ocs_run',
  'ocs_new',
  'ocs_open',
  'ocs_save',
  'ocs_save_verified',
  'ocs_select',
  'ocs_cancel',
  'ocs_undo',
  'ocs_redo',
  'ocs_audit',
  'ocs_commands',
  'ocs_measure',
  'ocs_render',
] as const

/** The plugin tools the row prefers when they exist. */
export const PLUGIN_TOOLS = ['insert_symbol', 'wire_tag'] as const

/** The plugin commands the row can build. */
export const OCE_COMMANDS = [
  'ECAD_ABOUT',
  'ECAD_SYMS',
  'ECAD_CIRCUIT',
  'ECAD_CIRCUIT_SAVE',
  'ECAD_AT',
  'ECAD_INSERT',
  'ECAD_INSERT_MULTI',
  'ECAD_TERMINAL',
  'ECAD_TERMINAL_AT',
  'ECAD_WIRE',
  'ECAD_WIRE_DRAW',
  'ECAD_WIRE_NEAREST',
  'ECAD_WIRE_TAG',
  'ECAD_WIRE_NUM',
  'ECAD_RATE',
  'ECAD_ASSOC',
  'ECAD_RECOMPUTE',
  'ECAD_EDIT_PICK',
  'ECAD_EDIT_COMP',
  'ECAD_DEV_TAG',
  'ECAD_PLACE',
  'ECAD_MODULE',
  'ECAD_SELPROBE',
  'ECAD_PROJ',
  'ECAD_REPORT',
  'ECAD_REPORT_TERM',
  'ECAD_REPORT_WIRE',
  'ECAD_REPORT_CSV',
  'ECAD_SB_NEW',
  'ECAD_SB_LINE',
  'ECAD_SB_TERM',
  'ECAD_SB_CHECK',
  'ECAD_SB_SAVE',
  'ECAD_SB_HARVEST',
  'ECAD_SB_CANCEL',
  'ECAD_SB_CIRCLE',
  'ECAD_LIST',
  'ECAD_FAMILY',
  'ECAD_SYMBOLS',
] as const

/** Commands the manifest may expose that this row deliberately does not build. */
export const UNCLAIMED_COMMANDS = [
  'ECAD_PLACE',
  'ECAD_SELPROBE',
  'ECAD_FAMILY',
  'ECAD_SYMBOLS',
  'ECAD_SB_NEW',
  'ECAD_SB_LINE',
  'ECAD_SB_TERM',
  'ECAD_SB_CHECK',
  'ECAD_SB_SAVE',
  'ECAD_SB_CANCEL',
] as const

/** One feature the skills promise, with the plugin floor that can keep it. */
export interface Feature {
  readonly label: string
  /** Lowest plugin version that implements it. */
  readonly minPlugin: string
  /** Lowest host API that implements it, when the host, not the plugin, gates it. */
  readonly minHostApi?: number
  /** Commands that must appear in the live manifest before the feature is used. */
  readonly commands?: readonly string[]
  /** Plugin AI tools that must appear in `read op:"plugins"` before it is used. */
  readonly pluginTools?: readonly string[]
  /** Why the floor exists, in the plugin's own terms. */
  readonly note: string
}

/** The feature gates this row applies. */
export const FEATURES: Readonly<Record<string, Feature>> = {
  symbols: { label: 'Symbol library and palette', minPlugin: '0.6.0', note: 'Manifest loader and ECAD_SYMS.' },
  placement: { label: 'Device placement with tag and description', minPlugin: '0.6.0', note: 'The single ECAD_AT write path.' },
  terminals: { label: 'Declared terminals and attributes', minPlugin: '0.7.0', note: 'Per-terminal attribute slots on a symbol.' },
  ratings: { label: 'Declared ratings', minPlugin: '0.7.0', note: 'ECAD_RATE validates against the manifest schema.' },
  associations: { label: 'Association lines', minPlugin: '0.7.0', note: 'ECAD_ASSOC / ECAD_RECOMPUTE.' },
  project: { label: 'Project manifest, sheets and BOM', minPlugin: '0.7.2', note: 'ECAD_PROJ verbs.' },
  circuits: { label: 'Stored circuits', minPlugin: '0.8.0', note: 'ECAD_CIRCUIT placement with renumber/re-tag.' },
  circuit_capture: { label: 'Circuit capture', minPlugin: '0.8.1', note: 'ECAD_CIRCUIT_SAVE.' },
  harvest: { label: 'Symbol harvest', minPlugin: '0.7.1', note: 'ECAD_SB_HARVEST with its firewalls.' },
  plot_floor: { label: 'Plot fixes (extents, text height, drift)', minPlugin: '0.8.2', note: 'D001-D004 fixed by plotting the FC-4A six-sheet set.' },
  modules: {
    label: 'Module builders (one device record over a run of positions)',
    minPlugin: '0.11.0',
    commands: ['ECAD_MODULE'],
    note: 'ECAD_MODULE places a data-driven class; one tag, one undo group, per-position XDATA.',
  },
  templates: {
    label: 'Drawing templates (ANSI/ISO sheet set)',
    minPlugin: '0.10.0',
    note: 'The pack installs into the editor template store by script; managed mode never writes it.',
  },
  selection_probe: {
    label: 'Live selection probe',
    minPlugin: '0.10.0',
    commands: ['ECAD_SELPROBE'],
    note: 'ECAD_SELPROBE reports the live selection; :REVERSE clears it.',
  },
  capture_geometry: {
    label: 'Capture plain geometry, not only inserts and wires',
    minPlugin: '0.10.0',
    note: 'Capture includes lines, arcs and circles drawn by the CAD tools.',
  },
} as const

/** One drift finding. */
export interface DriftFinding {
  readonly kind: 'missing' | 'unexpected' | 'changed'
  readonly subject: string
  readonly message: string
  readonly fix: string
}

/** What the live probe learned, in the shape the contract compares. */
export interface LiveState {
  readonly pluginId?: string
  readonly pluginVersion?: string
  readonly hostVersion?: string
  readonly hostApi?: number
  readonly pluginTools?: readonly string[]
  readonly commands?: readonly string[]
  readonly hostTools?: readonly string[]
}

/** Split a dotted version into comparable numbers. */
export function parseVersion(version: string | undefined): number[] | undefined {
  if (version === undefined) return undefined
  const match = /^v?(\d+)\.(\d+)\.(\d+)/u.exec(version.trim())
  if (match === null) return undefined
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

/** Compare two dotted versions: negative when `a` is older. */
export function compareVersions(a: string, b: string): number {
  const left = parseVersion(a) ?? [0, 0, 0]
  const right = parseVersion(b) ?? [0, 0, 0]
  for (let index = 0; index < 3; index += 1) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0)
    if (difference !== 0) return difference
  }
  return 0
}

/** The state of one feature against the live pair. */
export interface FeatureState {
  readonly feature: string
  readonly label: string
  readonly available: boolean
  readonly reason: string
}

/**
 * Decide whether one feature is available.
 *
 * An unknown plugin version is not a licence to guess: the feature is refused
 * with the version that would unlock it. A host API below the floor is refused
 * separately, so a 2026.48 host with a 0.9.0 build is reported as the mismatch
 * it is.
 */
export function featureState(feature: string, live: LiveState): FeatureState {
  const spec = FEATURES[feature]
  if (spec === undefined) {
    return { feature, label: feature, available: false, reason: `No feature named ${feature} is in the contract.` }
  }
  if (live.pluginVersion === undefined) {
    return { feature, label: spec.label, available: false, reason: 'The Electrical plugin is not loaded, so the feature cannot be used.' }
  }
  if (compareVersions(live.pluginVersion, spec.minPlugin) < 0) {
    return {
      feature,
      label: spec.label,
      available: false,
      reason: `${spec.label} needs the plugin at ${spec.minPlugin} or newer; the loaded plugin is ${live.pluginVersion}. ${spec.note}`,
    }
  }
  if (spec.commands !== undefined && live.commands !== undefined) {
    const missing = spec.commands.filter((command) => !(live.commands ?? []).includes(command))
    if (missing.length > 0) {
      return {
        feature,
        label: spec.label,
        available: false,
        reason: `${spec.label} needs ${missing.join(', ')}, which the loaded plugin does not list. ${spec.note}`,
      }
    }
  }
  if (spec.pluginTools !== undefined && live.pluginTools !== undefined) {
    const missing = spec.pluginTools.filter((tool) => !(live.pluginTools ?? []).includes(tool))
    if (missing.length > 0) {
      return {
        feature,
        label: spec.label,
        available: false,
        reason: `${spec.label} needs the plugin tool ${missing.join(', ')}; the loaded plugin lists ${(live.pluginTools ?? []).join(', ') || 'none'}. ${spec.note}`,
      }
    }
  }
  if (spec.minHostApi !== undefined && live.hostApi !== undefined && live.hostApi < spec.minHostApi) {
    return {
      feature,
      label: spec.label,
      available: false,
      reason: `${spec.label} needs host API ${String(spec.minHostApi)} or newer; this host reports API ${String(live.hostApi)}.`,
    }
  }
  return { feature, label: spec.label, available: true, reason: `${spec.label} is available on plugin ${live.pluginVersion}.` }
}

/**
 * Classify what differs between the snapshot and the live pair.
 *
 * Findings never block the row by themselves; they tell the model which
 * promises to soften and which surprises to report. A feature gate is the only
 * thing that refuses work.
 */
export function drift(live: LiveState): DriftFinding[] {
  const findings: DriftFinding[] = []
  if (live.pluginVersion === undefined) {
    findings.push({
      kind: 'missing',
      subject: 'plugin',
      message: 'The OpenCadElectrical plugin is not loaded in the running editor.',
      fix: 'Install the plugin for the installed host line and restart OpenCAD Studio; see docs/products/ecad/mcp-bridge.md.',
    })
    return findings
  }
  if (!(TESTED_VERSIONS as readonly string[]).includes(live.pluginVersion)) {
    const newer = compareVersions(live.pluginVersion, TESTED_VERSIONS[TESTED_VERSIONS.length - 1] ?? SNAPSHOT.plugin) > 0
    findings.push({
      kind: newer ? 'unexpected' : 'changed',
      subject: 'plugin-version',
      message: `This row was checked against plugin ${TESTED_VERSIONS.join(', ')}; the live plugin is ${live.pluginVersion}.`,
      fix: newer
        ? 'Prefer the live probe; run ecad_status again after a plugin update and report any command the tools refuse. Update the pinned snapshot when the new surface is verified.'
        : 'Update the plugin to a version the host line supports, or expect the features gated above the live version to refuse.',
    })
  }
  if (live.hostApi !== undefined && live.hostApi !== SNAPSHOT.hostApi) {
    findings.push({
      kind: 'changed',
      subject: 'host-api',
      message: `The row was authored against host API ${String(SNAPSHOT.hostApi)} (${SNAPSHOT.host}); the live host reports API ${String(live.hostApi)}.`,
      fix: 'Treat host operations as reported by ocs_read; the plugin must be built for this host line, because its wire schema is a compile-time fingerprint.',
    })
  }
  const snapshotTools = new Set<string>(PLUGIN_TOOLS)
  for (const tool of live.pluginTools ?? []) {
    if (!snapshotTools.has(tool)) {
      findings.push({
        kind: 'unexpected',
        subject: `plugin-tool:${tool}`,
        message: `The plugin exposes ${tool}, which this row's snapshot does not describe.`,
        fix: 'It is usable through plugin_call; report it so the snapshot and the skill can learn it.',
      })
    }
  }
  for (const tool of snapshotTools) {
    if (!(live.pluginTools ?? []).includes(tool)) {
      findings.push({
        kind: 'changed',
        subject: `plugin-tool:${tool}`,
        message: `The snapshot expects the plugin tool ${tool}, which the live plugin does not list.`,
        fix: 'The row falls back to the ECAD_AT command; confirm the placement wrote the expected records with ecad_verify.',
      })
    }
  }
  const snapshotCommands = new Set<string>(OCE_COMMANDS)
  for (const command of live.commands ?? []) {
    if (command.startsWith('ECAD_') && !snapshotCommands.has(command)) {
      findings.push({
        kind: 'unexpected',
        subject: `command:${command}`,
        message: `The plugin lists ${command}, which this row's snapshot does not describe.`,
        fix: 'No action for existing tools; report it so the snapshot and the corpus can learn it before a tool claims it.',
      })
    }
  }
  if ((live.commands ?? []).length > 0) {
    for (const expected of OCE_COMMANDS) {
      if (!(live.commands ?? []).includes(expected)) {
        findings.push({
          kind: 'changed',
          subject: `command:${expected}`,
          message: `The snapshot expects ${expected}; the loaded plugin does not list it.`,
          fix: 'The dependent tool refuses through its feature gate; confirm the plugin version and command prefix.',
        })
      }
    }
  }
  for (const hostTool of live.hostTools ?? []) {
    if (!(HOST_TOOLS as readonly string[]).includes(hostTool)) {
      findings.push({
        kind: 'unexpected',
        subject: `host-tool:${hostTool}`,
        message: `The editor exposes ${hostTool}, which this row does not use.`,
        fix: 'No action; the row keeps to its documented tools. Use the tool directly if the task needs it.',
      })
    }
  }
  for (const expected of HOST_TOOLS) {
    if ((live.hostTools ?? []).length > 0 && !(live.hostTools ?? []).includes(expected)) {
      findings.push({
        kind: 'changed',
        subject: `host-tool:${expected}`,
        message: `The snapshot expects ${expected}; the editor did not list it.`,
        fix: 'Check the OpenCAD Studio build; an older editor may predate the tool. The dependent ecad_* tool refuses rather than guessing.',
      })
    }
  }
  return findings
}

/** One line for the status summary. */
export function describePair(live: LiveState): string {
  const plugin = live.pluginVersion === undefined ? 'no Electrical plugin' : `plugin ${live.pluginVersion}`
  const host = live.hostVersion === undefined ? 'unknown editor' : `OpenCAD Studio ${live.hostVersion}`
  const api = live.hostApi === undefined ? '' : ` (API ${String(live.hostApi)})`
  return `${host}${api}, ${plugin}`
}
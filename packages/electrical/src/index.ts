/**
 * The Electrical Designer row.
 *
 * One row, twenty-one tools and five skills. It drives a running OpenCAD Studio
 * through the editor's own MCP server and the OpenCadElectrical plugin; it
 * never installs or bundles the editor, and it never promises a feature the
 * live probe cannot see.
 *
 * @module dsh-engineering-electrical
 */

import * as skill from './skill.ts'
import { allTools } from './tools/index.ts'
import type { PluginContext } from './core/tool.ts'

/** The row name the bundle mounts. */
export const name = 'engineering-electrical'

/** The host services the row injects. */
export const inject = ['tools'] as const

/** Per-tool switches, so an operator can narrow the row without editing it. */
export interface Config {
  /** Absolute path to OpenCADStudio.exe; empty means discover. */
  exe?: string
  /** Extra arguments to the editor; `--mcp` by default. */
  args?: string[]
  /** Project folder managed mode confines file writes to. Empty disables it. */
  workFolder?: string
  /** Force managed mode on/off (default on when a work folder is set). */
  managed?: boolean
  /** Per-request MCP timeout in milliseconds. */
  timeoutMs?: number
  /** Let the first call start the editor's MCP server (default true). */
  allowLaunch?: boolean
  /** Mount the eight CAD tools (default true). */
  cad?: boolean
  /** Mount the electrical tools (default true). */
  electrical?: boolean
  /** Name one skill to register alone; omitted registers all five. */
  skill?: string
}

/** The tool name each switch gates, for operators who want one group only. */
const CAD_TOOLS = new Set([
  'ecad_draw',
  'ecad_edit',
  'ecad_annotate',
  'ecad_layers',
  'ecad_blocks',
  'ecad_layout',
  'ecad_plot',
  'ecad_measure',
])

/** Mount the row: register the tools the config keeps, then the skills. */
export function apply(ctx: PluginContext, config: Config = {}): void {
  try {
    const includeCad = config.cad !== false
    const definitions = allTools(config, includeCad)
    for (const definition of definitions) {
      if (config.electrical === false && !CAD_TOOLS.has(definition.name)) continue
      ctx.tools.register(definition)
    }
    void skill.apply({ get: (service: string) => ctx.get?.(service), logger: ctx.logger }, config.skill)
  } catch (error) {
    try {
      ctx.logger?.warn?.(`engineering-electrical: the row did not mount: ${error instanceof Error ? error.message : String(error)}`)
    } catch {
      // The logger itself is optional; a failed mount must not throw out of apply.
    }
  }
}

export { allTools, electricalTools, cadTools } from './tools/index.ts'
export { SKILL, SKILLS } from './skill.ts'
export { discoverEditor, McpClient, withEditor } from './mcp.ts'
export { compareVersions, drift, FEATURES, featureState, SNAPSHOT } from './contract.ts'
export { profileDrawing, inferProfile } from './profile.ts'
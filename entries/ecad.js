/**
 * The Electrical Designer row: one switch for the OpenCAD Studio surface.
 *
 * The row drives a running editor through its own MCP server; nothing here
 * installs, bundles or starts the editor on a host that does not have it. The
 * editor may run managed (writes confined to `workFolder`), and the row's
 * switches narrow the surface: `electrical` keeps the plugin tools, `cad` keeps
 * the drafting tools, and `skill` names one registered skill instead of all
 * five.
 *
 * Everything the row registers is gated by `entries/activation.js`: a fresh
 * session sees the skill catalog only, and loading `ecad-electrical-designer`
 * (or any of the other four skills) reveals the row on the next step.
 */
import z from '@deepseek-ai/schemastery'
import * as row from '../vendor/electrical/lib/index.js'
import { mount } from './activation.js'

export const name = 'engineering-ecad'
/** The row registers tools and reads the skills service for its guidance. */
export const inject = ['tools', 'skills']

export const Config = z.object({
  exe: z.string().default('').description(
    'Absolute path to OpenCADStudio.exe. Empty discovers the default install and PATH.',
  ),
  args: z.array(z.string()).default([]).description(
    'Extra editor arguments. Default: --mcp (managed mode appends OPENAEC_BEHEERD and OPENAEC_MAP).',
  ),
  workFolder: z.string().default('').description(
    'Project folder managed mode confines file writes to. Empty runs the editor unmanaged.',
  ),
  managed: z.boolean().default(true).description(
    'Launch managed (managed write boundary) when a work folder is set. The default refuses writes no folder can hold.',
  ),
  timeoutMs: z.number().default(90000).description(
    'Per-request MCP timeout in milliseconds. The first launch may need more than a read.',
  ),
  allowLaunch: z.boolean().default(true).description(
    'Let the first call start the editor MCP server when nothing is listening. The launch is the editor GUI, not this bundle.',
  ),
  cad: z.boolean().default(true).description(
    'The eight CAD drafting tools (draw, edit, annotate, layers, blocks, layout, plot, measure).',
  ),
  electrical: z.boolean().default(true).description(
    'The thirteen electrical tools from the OpenCadElectrical plugin.',
  ),
  skill: z.string().default('').description(
    'Register one skill by name instead of all five. Empty registers the full Electrical Designer set.',
  ),
})

/**
 * Mount the row.
 * @param ctx - plugin context.
 * @param config - the switch values.
 */
export function apply(ctx, config = {}) {
  const skill = typeof config.skill === 'string' && config.skill !== '' ? config.skill : undefined
  mount(ctx, 'ecad', row, {
    exe: config.exe ?? '',
    args: config.args ?? [],
    workFolder: config.workFolder ?? '',
    managed: config.managed !== false,
    timeoutMs: config.timeoutMs ?? 90000,
    allowLaunch: config.allowLaunch !== false,
    cad: config.cad !== false,
    electrical: config.electrical !== false,
    ...(skill === undefined ? {} : { skill }),
  })
}
/**
 * The engineering resources row: the standards corpus, the house-style profile,
 * the dependency board and the `engineering-standards` skill.
 *
 * The corpus and the index are generated data shipped inside the vendored
 * package; this entry only mounts them. A profile needs a product row to have a
 * project open, and says so when none is. The row also serves the dependency
 * board (`/engineering/dependencies` and the `engineering_dependencies` tool):
 * the settings page's Configure control renders it, and the `Config` schema
 * below is what lets the Plugins page describe the row at all.
 */
import z from '@deepseek-ai/schemastery'
import * as resources from '../vendor/resources/lib/index.js'
import { apply as mountRow } from './activation.js'

export const name = 'engineering-resources'

/** The tools need the registry; the skill is registered when the host offers it. */
export const inject = ['tools']

/**
 * The row's configuration. The reference switch controls the two read tools;
 * the dependency board has no switch of its own — it stays on either way.
 */
export const Config = z.object({
  reference: z.boolean().default(true).description(
    'Registers engineering_reference and engineering_profile. The dependency board (engineering_dependencies and the row settings page) stays on either way.',
  ),
})

/**
 * Mount the resources surface.
 * @param ctx - plugin context.
 * @param config - `reference` (default true) controls the two read tools.
 */
export function apply(ctx, config = {}) {
  mountRow(ctx, 'engineering-resources', resources, config)
}

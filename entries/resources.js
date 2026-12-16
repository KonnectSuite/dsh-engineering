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
import { mount } from './activation.js'
import { flag } from './config.js'

export const name = 'engineering-resources'

/** The tools need the registry; the skill is registered when the host offers it. */
export const inject = ['tools']

/**
 * The row's configuration. The reference switch controls the two read tools;
 * the dependency board has no switch of its own — it stays on either way.
 *
 * `reference` is `.volatile()` on purpose: the AryaCode host serves a row's
 * settings page only when its Config declares at least one volatile field
 * (`volatileForm` in the settings service), so without it the Configure page
 * answers "This row has no configuration to change." and the dependency board
 * never renders.
 */
export const Config = z.object({
  reference: z.boolean().default(true).volatile().description(
    'Registers engineering_reference and engineering_profile. The dependency board (engineering_dependencies and the row settings page) stays on either way.',
  ),
})

/**
 * Mount the resources surface.
 * @param ctx - plugin context.
 * @param config - `reference` (default true; a volatile reference) controls the two read tools.
 */
export function apply(ctx, config = {}) {
  // Volatile-only config changes never re-run apply(): the loader commits the
  // new value and emits loader/volatile-update. Remount the part from its
  // resolved switch so flipping it on the row page takes effect at once.
  let fiber
  const sync = () => {
    if (fiber !== undefined) {
      void fiber.dispose()
      fiber = undefined
    }
    fiber = mount(ctx, 'engineering-resources', resources, { reference: flag(config.reference, true) })
  }
  sync()
  // A stub context (the entry contract specs) has no event bus; a real Cordis row always does.
  if (typeof ctx.on === 'function') ctx.on('loader/volatile-update', sync)
}

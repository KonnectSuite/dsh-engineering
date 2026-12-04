/**
 * The L5X studio entry: offline SDK work over the read entry's project handles.
 *
 * Separate so the SDK's ACD export, build and verification schemas are paid for
 * only where Studio 5000 is installed and the user opted in. No tool in this
 * entry contacts a controller.
 *
 * @module dsh-engineering-l5x/studio
 */
import { StudioState } from "./studio-state.js";
import { studioTools } from "./tools/studio.js";
import { controllerTools } from "./tools/controller.js";
import { PROJECTS_SERVICE } from "./index.js";
/** Plugin name in a composition. */
export const name = 'l5x-studio';
/** The read entry's project service must already be mounted. */
export const inject = ['tools', PROJECTS_SERVICE];
/**
 * Register the studio tools.
 *
 * @param ctx - Plugin context carrying the read entry's project service.
 * @param config - Deployment limits.
 */
export function apply(ctx, config = {}) {
    const session = ctx.get?.(PROJECTS_SERVICE);
    if (session === undefined) {
        throw new Error('l5x-studio: the l5xProjects service is unavailable; mount the L5X read entry before this one');
    }
    const maxFileBytes = config.maxFileBytes ?? 64 * 1024 * 1024;
    if (!Number.isInteger(maxFileBytes) || maxFileBytes <= 0) {
        throw new Error('l5x-studio: maxFileBytes must be a positive integer');
    }
    const state = new StudioState();
    for (const definition of [...studioTools(session, state), ...controllerTools(session, state, ctx)]) {
        ctx.tools.register(definition);
    }
}
export { StudioState } from "./studio-state.js";
export { studioTools } from "./tools/studio.js";
export { controllerTools } from "./tools/controller.js";

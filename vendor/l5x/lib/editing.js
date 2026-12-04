/**
 * The L5X editing entry: drafts over the read entry's project handles.
 *
 * Kept separate so a profile that only reads, checks and compares does not pay
 * for the draft schemas. It consumes the `l5xProjects` service the read entry
 * provides, so a project is opened once and both entries see the same handle.
 *
 * @module dsh-engineering-l5x/editing
 */
import { DraftStore } from "./drafts.js";
import { draftTools } from "./tools/drafts.js";
import { PROJECTS_SERVICE } from "./index.js";
/** Plugin name in a composition. */
export const name = 'l5x-editing';
/** The read entry's project service must already be mounted. */
export const inject = ['tools', PROJECTS_SERVICE];
/**
 * Register the draft tools.
 *
 * @param ctx - Plugin context carrying the read entry's project service.
 * @param config - Deployment limits.
 */
export function apply(ctx, config = {}) {
    const session = ctx.get?.(PROJECTS_SERVICE);
    if (session === undefined) {
        throw new Error('l5x-editing: the l5xProjects service is unavailable; mount the L5X read entry before this one');
    }
    const maxFileBytes = config.maxFileBytes ?? 64 * 1024 * 1024;
    if (!Number.isInteger(maxFileBytes) || maxFileBytes <= 0) {
        throw new Error('l5x-editing: maxFileBytes must be a positive integer');
    }
    const maxDraftOperations = config.maxDraftOperations ?? 200;
    if (!Number.isInteger(maxDraftOperations) || maxDraftOperations <= 0) {
        throw new Error('l5x-editing: maxDraftOperations must be a positive integer');
    }
    const drafts = new DraftStore();
    for (const definition of draftTools(session, drafts, maxDraftOperations, maxFileBytes)) {
        ctx.tools.register(definition);
    }
}
export { DraftStore } from "./drafts.js";
export { draftTools } from "./tools/drafts.js";

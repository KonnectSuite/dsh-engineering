/**
 * The L5X editing entry: drafts over the read entry's project handles.
 *
 * Kept separate so a profile that only reads, checks and compares does not pay
 * for the draft schemas. It consumes the `l5xProjects` service the read entry
 * provides, so a project is opened once and both entries see the same handle.
 *
 * @module dsh-engineering-l5x/editing
 */
import type { PluginContext } from './core/tool.ts';
/** Plugin name in a composition. */
export declare const name = "l5x-editing";
/** The read entry's project service must already be mounted. */
export declare const inject: readonly ["tools", "l5xProjects"];
/** Configuration for the editing entry. */
export interface Config {
    /** Largest export, in bytes, one preparation may read. Defaults to 64 MiB. */
    maxFileBytes?: number;
    /** Most operations one draft may accumulate. Defaults to 200. */
    maxDraftOperations?: number;
}
/**
 * Register the draft tools.
 *
 * @param ctx - Plugin context carrying the read entry's project service.
 * @param config - Deployment limits.
 */
export declare function apply(ctx: PluginContext, config?: Config): void;
export { DraftStore } from './drafts.ts';
export { draftTools } from './tools/drafts.ts';

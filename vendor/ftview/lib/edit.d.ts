/**
 * The L5X-style editing entry for FactoryTalk View ME: drafts over the read
 * entry's opened views.
 *
 * Separate so a read-only profile does not pay for five edit schemas. It
 * consumes the `ftviewViews` service the read entry provides, so an export is
 * scanned once and both entries see the same handle.
 *
 * @module dsh-engineering-ftview/edit
 */
import { type PluginContext } from './core.ts';
/** Plugin name in a composition. */
export declare const name = "ftview-edit";
/** The read entry's view service must already be mounted. */
export declare const inject: readonly ["tools", "fs", "ftviewViews"];
/** Configuration for the editing entry. */
export interface Config {
    /** Most operations one draft may accumulate. Defaults to 100. */
    maxDraftOperations?: number;
}
/**
 * Register the editing tools.
 *
 * @param ctx - Plugin context carrying the read entry's view service.
 * @param config - Deployment limits.
 */
export declare function apply(ctx: PluginContext, config?: Config): void;
export { EditDrafts } from './edit/drafts.ts';
export { editTools } from './edit/tools.ts';
export { prepareEdit } from './edit/prepare.ts';

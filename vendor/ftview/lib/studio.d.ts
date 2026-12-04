/**
 * The FTView Studio entry: discovery, preflight and manual handoff.
 *
 * Deliberately does not execute vendor utilities. The old plugin's
 * `ftview_studio_apply` ran `SEAddComponent.exe` behind a capability probe that
 * only a licensed Studio install can produce; that path is out of scope until
 * it can be validated, so this entry stops at a verifiable handoff.
 *
 * @module dsh-engineering-ftview/studio
 */
import type { PluginContext } from './core.ts';
/** Plugin name in a composition. */
export declare const name = "ftview-studio";
/** The read entry's view service must already be mounted. */
export declare const inject: readonly ["tools", "fs", "ftviewViews"];
/** Configuration for the Studio entry. */
export interface Config {
    /** Install roots to search. Defaults to the two Rockwell Programs folders. */
    searchRoots?: string[];
}
/**
 * Register the Studio tools.
 *
 * @param ctx - Plugin context carrying the read entry's view service.
 * @param config - Deployment limits.
 */
export declare function apply(ctx: PluginContext, config?: Config): void;
export { discoverStudio, DEFAULT_SEARCH_ROOTS } from './studio/discover.ts';
export { handoffPlan, studioPreflight } from './studio/preflight.ts';
export { studioTools } from './studio/tools.ts';

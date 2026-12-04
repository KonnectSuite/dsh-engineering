/**
 * The rebuilt FactoryTalk View ME read surface.
 *
 * Six intents over one opened export folder: open, list, get, find, check and
 * compare. No Python engine, no Studio automation, no MER decoding.
 *
 * The same plugin registers `ftview_docs`, the read-only knowledge tool over
 * the authored ME corpus and the committed structural indexes of the installed
 * ME and SE help.
 *
 * @module dsh-engineering-ftview
 */
import { type PluginContext } from './core.ts';
/** Plugin name in a composition. */
export declare const name = "ftview-read";
/** Services this plugin cannot register without. */
export declare const inject: readonly ["tools", "fs"];
/** Service name the editing entry consumes. */
export declare const VIEWS_SERVICE = "ftviewViews";
/** Configuration for the read surface. */
export interface Config {
    /** Most display and tag files one open may scan. Defaults to 2000. */
    maxFiles?: number;
    /** Serve the live-values route a preview can poll. Defaults to true. */
    live?: boolean;
    /** Optional IPv4 allowlist for live reads; empty permits any explicit address. */
    allowedAddresses?: string[];
    /** Register the read-only `ftview_docs` knowledge tool. Defaults to true. */
    docs?: boolean;
}
/**
 * Register the ME read surface.
 *
 * @param ctx - Plugin context with the tool registry and filesystem provider.
 * @param config - Deployment limits.
 */
export declare function apply(ctx: PluginContext, config?: Config): void;
export { ViewSession } from './session.ts';
export { docsTools } from './docs.ts';
export { ftviewTools } from './tools.ts';
export { vendorTools } from './vendor-tools.ts';
export { EngineeringError } from './core.ts';
export type { Coverage, NextStep, Success, ToolDefinition } from './core.ts';

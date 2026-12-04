/**
 * The `mwi-verify` entry: compile, diagnostics and verification.
 *
 * @module dsh-engineering-mwi/verify
 */
import type { PluginContext } from './core/tool.ts';
/** Plugin name in a composition. */
export declare const name = "mwi-verify";
/** Services this plugin cannot register without. */
export declare const inject: readonly ["tools"];
/**
 * Register the verify tools.
 *
 * @param ctx - Plugin context with the tool registry.
 */
export declare function apply(ctx: PluginContext): void;
export { verifyTools } from './tools/verify.ts';

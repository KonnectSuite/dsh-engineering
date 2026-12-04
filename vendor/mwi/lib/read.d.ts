/**
 * The `mwi-read` entry: the saved project model, code, help and review evidence.
 *
 * The row registers on Windows only, like the session row: the engine reads a
 * MotionWorks project and the bridge covers the same installation.
 *
 * @module dsh-engineering-mwi/read
 */
import type { PluginContext } from './core/tool.ts';
/** Plugin name in a composition. */
export declare const name = "mwi-read";
/** Services this plugin cannot register without. */
export declare const inject: readonly ["tools"];
/**
 * Register the read tools.
 *
 * @param ctx - Plugin context with the tool registry.
 */
export declare function apply(ctx: PluginContext): void;
export { readTools } from './tools/read.ts';
export { ReadService } from './read/service.ts';

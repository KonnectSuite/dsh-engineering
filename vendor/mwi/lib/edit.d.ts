/**
 * The `mwi-edit` entry: staged edits, validation and apply.
 *
 * On by default; a read-only profile can switch it off. The row writes only the staged project and verifies that
 * unrelated saved and native state did not change.
 *
 * @module dsh-engineering-mwi/edit
 */
import type { PluginContext } from './core/tool.ts';
/** Plugin name in a composition. */
export declare const name = "mwi-edit";
/** Services this plugin cannot register without. */
export declare const inject: readonly ["tools"];
/**
 * Register the edit tools.
 *
 * @param ctx - Plugin context with the tool registry.
 */
export declare function apply(ctx: PluginContext): void;
export { editTools } from './tools/edit.ts';

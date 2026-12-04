/**
 * The L5X studio entry: offline SDK work over the read entry's project handles.
 *
 * Separate so the SDK's ACD export, build and verification schemas are paid for
 * only where Studio 5000 is installed and the user opted in. No tool in this
 * entry contacts a controller.
 *
 * @module dsh-engineering-l5x/studio
 */
import type { PluginContext } from './core/tool.ts';
/** Plugin name in a composition. */
export declare const name = "l5x-studio";
/** The read entry's project service must already be mounted. */
export declare const inject: readonly ["tools", "l5xProjects"];
/** Configuration for the studio entry. */
export interface Config {
    /** Largest export, in bytes, one verification may read. Defaults to 64 MiB. */
    maxFileBytes?: number;
}
/**
 * Register the studio tools.
 *
 * @param ctx - Plugin context carrying the read entry's project service.
 * @param config - Deployment limits.
 */
export declare function apply(ctx: PluginContext, config?: Config): void;
export { StudioState } from './studio-state.ts';
export { studioTools } from './tools/studio.ts';
export { controllerTools } from './tools/controller.ts';

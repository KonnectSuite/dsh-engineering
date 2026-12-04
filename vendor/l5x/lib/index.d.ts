/**
 * The rebuilt offline L5X read surface.
 *
 * Eleven read tools, one intent each, with described parameters, a
 * summary-first result and repairable failures. The project handles it opens are
 * provided as the `l5xProjects` service so the editing entry can draft against
 * the same exports without opening them twice.
 *
 * @module dsh-engineering-l5x
 */
import type { PluginContext } from './core/tool.ts';
/** Plugin name in a composition. */
export declare const name = "l5x-read";
/** Services this plugin cannot register without. */
export declare const inject: readonly ["tools", "fs"];
/** Service name the editing entry consumes. */
export declare const PROJECTS_SERVICE = "l5xProjects";
/** Configuration for the read surface. */
export interface Config {
    /** Largest export, in bytes, one open will read. Defaults to 64 MiB. */
    maxFileBytes?: number;
}
/**
 * Register the offline read surface.
 *
 * @param ctx - Plugin context with the tool registry and filesystem provider.
 * @param config - Deployment limits.
 */
export declare function apply(ctx: PluginContext, config?: Config): void;
export { ProjectSession } from './session.ts';
export { readTools } from './tools/read.ts';
export { referenceTools } from './tools/references.ts';
export { checkTools } from './tools/checks.ts';
export { documentTools } from './tools/document.ts';
export { previewTools } from './tools/preview.ts';
export { diagramTools } from './tools/diagram.ts';
export { docsTools, checkInstructionRevision, loadInstructionVersions, L5X_DOCS_TOOL_NAME } from './docs.ts';
export { L5xError } from './core/errors.ts';
export type { NextStep, Coverage, Success } from './core/result.ts';
export type { ToolDefinition } from './core/tool.ts';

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
import { ProjectSession } from "./session.js";
import { readTools } from "./tools/read.js";
import { referenceTools } from "./tools/references.js";
import { checkTools } from "./tools/checks.js";
import { documentTools } from "./tools/document.js";
import { previewTools } from "./tools/preview.js";
import { diagramTools } from "./tools/diagram.js";
import { docsTools } from "./docs.js";
/** Plugin name in a composition. */
export const name = 'l5x-read';
/** Services this plugin cannot register without. */
export const inject = ['tools', 'fs'];
/** Service name the editing entry consumes. */
export const PROJECTS_SERVICE = 'l5xProjects';
/**
 * Register the offline read surface.
 *
 * @param ctx - Plugin context with the tool registry and filesystem provider.
 * @param config - Deployment limits.
 */
export function apply(ctx, config = {}) {
    const maxFileBytes = config.maxFileBytes ?? 64 * 1024 * 1024;
    if (!Number.isInteger(maxFileBytes) || maxFileBytes <= 0) {
        throw new Error('l5x-read: maxFileBytes must be a positive integer');
    }
    // Optional: a composition without a confining provider has no policy service.
    const policy = ctx.get?.('sandboxPolicy');
    const session = new ProjectSession(ctx.fs, maxFileBytes, policy);
    ctx.provide?.(PROJECTS_SERVICE, session);
    for (const definition of [...readTools(session), ...referenceTools(session), ...checkTools(session), ...documentTools(session), ...previewTools(session), ...diagramTools(session), ...docsTools(ctx)]) {
        ctx.tools.register(definition);
    }
}
export { ProjectSession } from "./session.js";
export { readTools } from "./tools/read.js";
export { referenceTools } from "./tools/references.js";
export { checkTools } from "./tools/checks.js";
export { documentTools } from "./tools/document.js";
export { previewTools } from "./tools/preview.js";
export { diagramTools } from "./tools/diagram.js";
export { docsTools, checkInstructionRevision, loadInstructionVersions, L5X_DOCS_TOOL_NAME } from "./docs.js";
export { L5xError } from "./core/errors.js";

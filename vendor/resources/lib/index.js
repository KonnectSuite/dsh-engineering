/**
 * The engineering resources row: a local standards corpus, a house-style profile
 * and the `engineering-standards` skill that tells a model to read both before
 * authoring.
 *
 * The corpus is generated data (`index.json`, `SOURCE.json`) over authored
 * Markdown; the profile is produced by whichever product package has a project
 * open. This entry wires them to the tool registry and mounts the skill as a
 * sub-plugin that waits for the skills service, so row order cannot drop it.
 *
 * @module dsh-engineering-resources
 */
import { resourceTools } from "./tools.js";
import { getProfile } from "./store.js";
import * as skill from "./skill.js";
/** Plugin name in a composition. */
export const name = 'engineering-resources';
/** The tools need the registry; the skill is a sub-plugin with its own injection. */
export const inject = ['tools'];
/** The service name a generation tool can inject to read a profile by handle. */
export const PROFILES_SERVICE = 'engineeringProfiles';
/**
 * Register the resource tools and mount the standards skill.
 *
 * @param ctx - Plugin context with the tool registry and optional services.
 * @param config - Row configuration.
 */
export function apply(ctx, config = {}) {
    // A reference row must never be able to stop the application from booting:
    // in 0.9.0 a row id that collided with a harness service did exactly that.
    // A refused tool is reported at error level and the remaining work continues —
    // 0.94.3 swallowed a contract error here and every agent ran without the
    // standards tools while the row reported nothing.
    const report = (message) => {
        try {
            const logger = ctx.logger;
            if (typeof logger?.error === 'function')
                logger.error(message);
            else
                logger?.warn?.(message);
        }
        catch {
            // Nothing left to report to.
        }
    };
    try {
        const getService = (service) => (typeof ctx.get === 'function' ? ctx.get(service) : undefined);
        if (config.reference !== false) {
            const refused = [];
            for (const definition of resourceTools(getService)) {
                try {
                    ctx.tools.register(definition);
                }
                catch (error) {
                    refused.push(`${definition.name ?? '?'}: ${error instanceof Error ? error.message : String(error)}`);
                }
            }
            if (refused.length > 0)
                report(`engineering-resources: ${refused.length} tool(s) refused by the harness: ${refused.join('; ')}`);
        }
        ctx.provide?.(PROFILES_SERVICE, { get: getProfile });
        // Mount the skill as its own plugin: it declares `inject: ['skills']`, so the
        // host activates it when that service exists rather than at this row's turn.
        if (typeof ctx.plugin === 'function') {
            ctx.plugin(skill);
        }
        else {
            const skills = getService('skills');
            if (skills !== undefined)
                skill.registerSkill(skills);
        }
    }
    catch (error) {
        report(`engineering-resources: the row did not mount: ${error instanceof Error ? error.message : String(error)}`);
    }
}
export { getProfile } from "./store.js";
export { validateProfile, profileId } from "./profile.js";
export { resourceTools, referenceTool, profileTool } from "./tools.js";
export { SKILL } from "./skill.js";

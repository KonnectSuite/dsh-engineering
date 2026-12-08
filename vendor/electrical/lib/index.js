/**
 * The Electrical Designer row.
 *
 * One row, twenty-one tools and five skills. It drives a running OpenCAD Studio
 * through the editor's own MCP server and the OpenCadElectrical plugin; it
 * never installs or bundles the editor, and it never promises a feature the
 * live probe cannot see.
 *
 * @module dsh-engineering-electrical
 */
import * as skill from "./skill.js";
import { allTools } from "./tools/index.js";
/** The row name the bundle mounts. */
export const name = 'engineering-electrical';
/** The host services the row injects. */
export const inject = ['tools'];
/** The tool name each switch gates, for operators who want one group only. */
const CAD_TOOLS = new Set([
    'ecad_draw',
    'ecad_edit',
    'ecad_annotate',
    'ecad_layers',
    'ecad_blocks',
    'ecad_layout',
    'ecad_plot',
    'ecad_measure',
]);
/** Mount the row: register the tools the config keeps, then the skills. */
export function apply(ctx, config = {}) {
    try {
        const includeCad = config.cad !== false;
        const definitions = allTools(config, includeCad);
        for (const definition of definitions) {
            if (config.electrical === false && !CAD_TOOLS.has(definition.name))
                continue;
            ctx.tools.register(definition);
        }
        void skill.apply({ get: (service) => ctx.get?.(service), logger: ctx.logger }, config.skill);
    }
    catch (error) {
        try {
            ctx.logger?.warn?.(`engineering-electrical: the row did not mount: ${error instanceof Error ? error.message : String(error)}`);
        }
        catch {
            // The logger itself is optional; a failed mount must not throw out of apply.
        }
    }
}
export { allTools, electricalTools, cadTools } from "./tools/index.js";
export { SKILL, SKILLS } from "./skill.js";
export { discoverEditor, McpClient, withEditor } from "./mcp.js";
export { compareVersions, drift, FEATURES, featureState, SNAPSHOT } from "./contract.js";
export { profileDrawing, inferProfile } from "./profile.js";

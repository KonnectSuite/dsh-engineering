/**
 * The RSLogix 500 row.
 *
 * One row, ten read-only tools and the `rslogix-500` skill. The row ships off:
 * a machine without RSLogix 500 still gets the offline text and documentation
 * readers, but the operator opts in before any of it mounts.
 *
 * @module dsh-engineering-slc
 */
import * as skill from "./skill.js";
import { docsTools } from "./docs.js";
import { slc500Tools } from "./tools/index.js";
/** The row name the bundle mounts. */
export const name = 'engineering-slc';
/** The host services the row injects. */
export const inject = ['tools', 'fs'];
/** The tool name each config flag gates. */
const FLAG_TO_TOOL = [
    ['capabilities', 'slc500_capabilities'],
    ['open', 'slc500_open'],
    ['ladder', 'slc500_ladder'],
    ['find', 'slc500_find'],
    ['ioCensus', 'slc500_io_census'],
    ['ioConfig', 'slc500_io_config'],
    ['dataRead', 'slc500_data_read'],
    ['processor', 'slc500_processor'],
    ['database', 'slc500_database'],
];
/** Mount the row: register the ten tools the config keeps, then the skill. */
export function apply(ctx, config = {}) {
    try {
        const definitions = slc500Tools(ctx.fs, ctx.get?.('sandboxPolicy'));
        for (const definition of definitions) {
            const gated = FLAG_TO_TOOL.find(([, tool]) => tool === definition.name);
            if (gated !== undefined && config[gated[0]] === false)
                continue;
            ctx.tools.register(definition);
        }
        if (config.docs !== false) {
            for (const definition of docsTools(ctx))
                ctx.tools.register(definition);
        }
        void skill.apply(ctx);
    }
    catch (error) {
        try {
            ctx.logger?.warn?.(`engineering-slc: the row did not mount: ${error instanceof Error ? error.message : String(error)}`);
        }
        catch {
            // The logger itself is optional; a failed mount must not throw out of apply.
        }
    }
}
export { slc500Tools } from "./tools/index.js";
export { docsTools, slc500DocsTool, COLLECTION } from "./docs.js";
export { SKILL } from "./skill.js";
export { automationServerRegistered, AUTOMATION_TRANSCRIPT_ENV, parseAutomationTranscript, powershell32Path, SlcAutomationError, } from "./engine/automation.js";
export { censusIo, censusLines } from "./engine/census.js";
export { databaseFormatName, parseDatabaseExport, SlcDatabaseError } from "./engine/database.js";
export { dataFileByName, decodeSlcText, logicRungs, parseSlcText, programFileByName, SlcTextError, totalRungs, } from "./engine/slc-text.js";

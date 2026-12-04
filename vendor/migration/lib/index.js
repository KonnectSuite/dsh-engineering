/**
 * The migration support row: read a legacy RSLogix 500 project headlessly,
 * assess a saved legacy export, lint the `.L5K` the migration wizard writes,
 * compare the migrated Logix export with the legacy structure, resolve the
 * conversion errors the wizard left behind, and keep the resumable plan, with
 * the `legacy-to-logix-migration` skill that says to interview and prove rather
 * than assume.
 *
 * The readers read local files only. `slc_read` and `migration_compare` open
 * the project through RSLogix 500's 32-bit automation server, hidden and
 * read-only, and quit without saving; no tool claims a file is migrated.
 *
 * @module dsh-engineering-migration
 */
import { migrationTools } from "./tools.js";
import { docsTools } from "./docs.js";
import * as skill from "./skill.js";
/** Plugin name in a composition. */
export const name = 'engineering-migration';
/** Every tool needs the registry and the filesystem; the skill declares its own. */
export const inject = ['tools', 'fs'];
/**
 * Register the migration tools and mount the skill.
 *
 * @param ctx - plugin context with the tool registry and filesystem.
 * @param config - Row configuration.
 */
export function apply(ctx, config = {}) {
    try {
        for (const definition of migrationTools(ctx.fs, ctx.get?.('sandboxPolicy'))) {
            if (definition.name === 'slc_read' && config.read === false)
                continue;
            if (definition.name === 'migration_assess' && config.assess === false)
                continue;
            if (definition.name === 'l5k_lint' && config.lint === false)
                continue;
            if (definition.name === 'migration_compare' && config.compare === false)
                continue;
            if (definition.name === 'migration_resolve' && config.resolve === false)
                continue;
            if (definition.name === 'migration_report' && config.report === false)
                continue;
            if (definition.name === 'migration_plan' && config.plan === false)
                continue;
            ctx.tools.register(definition);
        }
        for (const definition of docsTools(ctx)) {
            if (definition.name === 'migration_docs' && config.docs === false)
                continue;
            ctx.tools.register(definition);
        }
        skill.apply(ctx);
    }
    catch (error) {
        try {
            ctx.logger?.warn?.(`engineering-migration: the row did not mount: ${error instanceof Error ? error.message : String(error)}`);
        }
        catch {
            // Nothing left to report to.
        }
    }
}
export { migrationTools } from "./tools.js";
export { docsTools, COLLECTION, DOCS_TOOL_NAME, DOCS_DESCRIPTION } from "./docs.js";
export { SKILL } from "./skill.js";
export { decodeL5k, readL5k, lintL5k } from "./engine/l5k.js";
export { readSlcProject, readSlcText, SlcError } from "./engine/rslogix500.js";
export { compareSides, matchRoutine, readLogix } from "./engine/compare.js";
export { legacyCalls, logixCalls, pairRungs, repairOperands, resolvePces, stripMarkers } from "./engine/pce.js";
export { STAGES, createPlan, parsePlan, planState, nextAction, openQuestions, summarize } from "./engine/plan.js";
export { buildMigrationReport, correctionsBetween, indirectSites, readModules, readTags } from "./engine/report.js";
export { wizardDefaultsAudit } from "./engine/wizard-audit.js";
export { INSTRUCTIONS, coveredMnemonics, instructionAdvice, lookupInstruction } from "./knowledge/instructions.js";

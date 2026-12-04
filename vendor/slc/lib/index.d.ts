/**
 * The RSLogix 500 row.
 *
 * One row, ten read-only tools and the `rslogix-500` skill. The row ships off:
 * a machine without RSLogix 500 still gets the offline text and documentation
 * readers, but the operator opts in before any of it mounts.
 *
 * @module dsh-engineering-slc
 */
import type { PluginContext } from './core/tool.ts';
/** The row name the bundle mounts. */
export declare const name = "engineering-slc";
/** The host services the row injects. */
export declare const inject: readonly ["tools", "fs"];
/** Per-tool switches, so an operator can narrow the row without editing it. */
export interface Config {
    capabilities?: boolean;
    open?: boolean;
    ladder?: boolean;
    find?: boolean;
    ioCensus?: boolean;
    ioConfig?: boolean;
    dataRead?: boolean;
    processor?: boolean;
    database?: boolean;
    docs?: boolean;
}
/** Mount the row: register the ten tools the config keeps, then the skill. */
export declare function apply(ctx: PluginContext, config?: Config): void;
export { slc500Tools } from './tools/index.ts';
export { docsTools, slc500DocsTool, COLLECTION } from './docs.ts';
export { SKILL } from './skill.ts';
export { automationServerRegistered, AUTOMATION_TRANSCRIPT_ENV, parseAutomationTranscript, powershell32Path, SlcAutomationError, type AutomationSnapshot, } from './engine/automation.ts';
export { censusIo, censusLines, type IoCell, type IoCensus, type IoReference } from './engine/census.ts';
export { databaseFormatName, parseDatabaseExport, SlcDatabaseError, type DatabaseExport, type DatabaseRow } from './engine/database.ts';
export { dataFileByName, decodeSlcText, logicRungs, parseSlcText, programFileByName, SlcTextError, totalRungs, type SlcDataFile, type SlcFile, type SlcIoModule, type SlcProcessorIdentity, type SlcProject, type SlcRung, type SlcSymbol, } from './engine/slc-text.ts';
export type { FsService, PluginContext, SandboxPolicyResolver, ToolDefinition, ToolExec, ToolOutput } from './core/tool.ts';

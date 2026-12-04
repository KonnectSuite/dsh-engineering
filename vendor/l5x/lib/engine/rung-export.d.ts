/**
 * Write the rung-target L5X that Studio's Import Rungs accepts.
 *
 * A routine-target export (`TargetType="Routine"`) is what `l5x_draft_apply`
 * writes and what Import Routine accepts. Import Rungs is a different shape:
 * the document target is a count of rungs, the routine and its container are
 * context, and each imported rung carries `Use="Target"` on the rung element.
 * Studio refuses a routine export with "The specified L5X file does not contain
 * a Rung export." (error 5078-0), so this module builds the rung shape from an
 * already prepared export without touching its logic.
 *
 * @module dsh-engineering-l5x/engine/rung-export
 */
import { type ProjectSnapshot } from '../session.ts';
/** Which rungs to put in the file, and where to find them. */
export interface RungTargetOptions {
    /** Program holding the routine; omit when the export has exactly one. */
    readonly program?: string;
    /** Ladder routine to read; omit when the program has exactly one routine. */
    readonly routine?: string;
    /** Rung numbers to export in document order; omit for every rung. */
    readonly rungs?: readonly number[];
}
/** The rung-target document and the choice it records. */
export interface RungTargetExport {
    /** XML text for Studio's Import Rungs file picker. */
    readonly xml: string;
    /** Program the rungs belong to. */
    readonly program: string;
    /** Routine the rungs belong to. */
    readonly routine: string;
    /** Rung numbers in the source routine, in the order exported. */
    readonly rung_numbers: readonly number[];
}
/**
 * Build a rung-target export from a parsed project.
 *
 * @param project - Open export (a controller project or a component with context).
 * @param options - Program, routine and optional rung selection.
 * @returns Rung-target XML, validated by the L5X parser before it is written.
 */
export declare function buildRungTargetExport(project: ProjectSnapshot, options?: RungTargetOptions): RungTargetExport;

/**
 * Static review findings for one drawing set.
 *
 * Every rule here is a text/layer measurement, never an electrical claim: a
 * duplicate tag is a "candidate", an unresolved sheet reference is a reference
 * the file set cannot answer, and the scope note that always closes the list
 * says exactly what was not proven. A clean result therefore reads "no finding
 * fired", not "the drawing is correct".
 *
 * @module dsh-engineering-ecad/engine/checks
 */
import type { EcadFinding, EcadIndexSheet, EcadProfile, EcadSheetModel, EcadTitleBlock } from './types.ts';
/** One sheet handed to {@link runChecks}. */
export interface EcadCheckSheet {
    /** Path of the drawing. */
    readonly path: string;
    /** Its built model. */
    readonly model: EcadSheetModel;
    /** Its detected title block. */
    readonly titleBlock: EcadTitleBlock;
    /** Its detected index sheet, when it is the index. */
    readonly index?: EcadIndexSheet;
}
/** Input of {@link runChecks}. */
export interface EcadChecksInput {
    /** Every sheet in the set. */
    readonly sheets: readonly EcadCheckSheet[];
    /** The confirmed or inferred profile. */
    readonly profile: EcadProfile;
    /** The set's index sheet, when one was detected. */
    readonly index?: EcadIndexSheet;
}
/** Options of {@link runChecks}. */
export interface EcadChecksOptions {
    /** Cap per rule family for the repetitive rules. Defaults to 20. */
    readonly maxPerRule?: number;
    /** Cap on the total number of findings. Defaults to 2000. */
    readonly maxFindings?: number;
}
/**
 * Run every static check over the set.
 *
 * @param input - sheets, profile and the set's index sheet.
 * @param options - per-rule and total caps.
 * @returns findings in stable rule order, ending with the scope note.
 */
export declare function runChecks(input: EcadChecksInput, options?: EcadChecksOptions): EcadFinding[];
/**
 * Numeric sheet number of a value: its trailing 1–4 digit run, or `undefined`.
 *
 * @param value - file stem or title-block sheet number.
 */
export declare function numericSuffix(value: string): number | undefined;
/**
 * Field labels the profile declares, for callers that render a title-block
 * table without importing the profile constants.
 *
 * @param profile - the ECAD profile.
 */
export declare function profileFields(profile: EcadProfile): string[];
/**
 * Single-line display form of a possibly multi-line title-block value.
 *
 * @param value - stored value.
 */
export declare function displayValue(value: string): string;

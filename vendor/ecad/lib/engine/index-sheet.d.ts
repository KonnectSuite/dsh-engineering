/**
 * Sheet-index detection.
 *
 * An index sheet is a layout that carries a `SHEET INDEX` heading and a table of
 * drawing numbers, sheet numbers and titles. The rows are recognised by their
 * columns rather than by reading order: a row is part of the table when one of
 * its cells sits in a column the table's own drawing-number rows established.
 * That is what lets the parser skip the title block on the same sheet, whose
 * cells never line up with the index columns.
 *
 * The table is an index, not a contract: a row without a drawing number is a
 * placeholder the checks must not treat as a missing drawing.
 *
 * @module dsh-engineering-ecad/engine/index-sheet
 */
import type { EcadIndexSheet, EcadProfile, EcadSheetModel } from './types.ts';
/** Options of {@link detectIndexSheet}. */
export interface DetectIndexSheetOptions {
    /** Cap on parsed rows. Defaults to 500. */
    readonly maxEntries?: number;
    /** Override the heading pattern (for a set whose index uses another word). */
    readonly headingPattern?: RegExp;
}
/**
 * Detect the index sheet in a drawing, if it has one.
 *
 * @param model - the sheet model to search (every layout is inspected).
 * @param profile - optional profile; title-block layers are excluded from table cells.
 * @param options - cap and heading pattern overrides.
 * @returns the index sheet, or `undefined` when the model has no index heading.
 */
export declare function detectIndexSheet(model: EcadSheetModel, profile?: EcadProfile, options?: DetectIndexSheetOptions): EcadIndexSheet | undefined;

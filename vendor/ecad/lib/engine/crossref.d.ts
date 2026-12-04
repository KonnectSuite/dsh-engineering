/**
 * Cross-reference candidates across one drawing set.
 *
 * This module is deliberately loud about what it is not: it groups text values
 * that look like device tags, wire labels and sheet references, and it says
 * where each candidate was seen. It does not know what a wire connects to, does
 * not follow a schematic, and cannot prove two identical tags are the same
 * device. Every row carries a confidence and a note saying what matched.
 *
 * @module dsh-engineering-ecad/engine/crossref
 */
import type { EcadCrossReferenceRow, EcadProfile, EcadSheetModel } from './types.ts';
/** One drawing in the set. */
export interface CrossrefModel {
    /** Path of the drawing, as the caller names it. */
    readonly path: string;
    /** Its built model. */
    readonly model: EcadSheetModel;
}
/** Options of {@link crossReference}. */
export interface CrossrefOptions {
    /** Cap on returned rows. Defaults to 5000; the last row notes a cap. */
    readonly maxRows?: number;
    /** Include text that came out of a block reference (`g` set). Defaults to false. */
    readonly includeBlockText?: boolean;
}
/**
 * Build cross-reference candidates for a set of drawings.
 *
 * @param models - every drawing in the set, with its model.
 * @param profile - the confirmed (or inferred) ECAD profile.
 * @param options - row cap and block-text switch.
 * @returns rows grouped by kind and value, each with status, confidence and note.
 */
export declare function crossReference(models: readonly CrossrefModel[], profile: EcadProfile, options?: CrossrefOptions): EcadCrossReferenceRow[];

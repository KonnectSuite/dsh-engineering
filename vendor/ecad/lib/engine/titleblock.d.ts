/**
 * Title-block extraction.
 *
 * Two shapes are supported, because real drawing sets use both:
 *
 * 1. **Attribute block** — a block reference whose attributes carry the field
 *    labels or tags (`SHEET_NUMBER`, `TITLE`, `REV`). This reads the database
 *    directly, because the JSON model does not carry attribute tags.
 * 2. **Label/value text on the title-block layer** — the owner's corpus shape:
 *    `SHEET NUMBER:` as TEXT on `TITLE_BLOCK` with the value in the cell below
 *    it. The pairing is positional, so every field says how sure it is.
 *
 * A filename fallback fills `sheetNumber` (`<set>-<sheet>`) when neither shape
 * yields one. Every value records its source and confidence; nothing here
 * claims more than it measured.
 *
 * @module dsh-engineering-ecad/engine/titleblock
 */
import type { EcadPoint, EcadProfile, EcadSheetModel, EcadTitleBlock, EcadTitleBlockField, EcadTitleBlockValue } from './types.ts';
import type { OpenedSheet } from './parse.ts';
/** Either an opened drawing (attribute path available) or an already-built model. */
export type TitleBlockSource = OpenedSheet | EcadSheetModel;
/** One unmatched title-block label, which the checks report as a blank field. */
export interface TitleBlockBlank {
    readonly field?: EcadTitleBlockField;
    readonly label: string;
    readonly layout: string;
    readonly layer: string;
    readonly entityId: string;
    readonly position: EcadPoint;
}
/** One label the pairing recognised. */
export interface TitleBlockLabel {
    readonly field?: EcadTitleBlockField;
    readonly label: string;
    readonly layout: string;
    readonly layer: string;
    readonly entityId: string;
    readonly position: EcadPoint;
}
/** The result of label/value pairing on one model. */
export interface TitleBlockPairing {
    readonly layout?: string;
    readonly labels: readonly TitleBlockLabel[];
    readonly blanks: readonly TitleBlockBlank[];
    readonly fields: Readonly<Partial<Record<EcadTitleBlockField, EcadTitleBlockValue>>>;
}
/** One attribute value read from an insert. */
export interface InsertAttributeRow {
    /** Attribute tag as stored, for example `SHEET_NUMBER`. */
    readonly tag: string;
    /** Attribute value as stored, with DXF control codes decoded. */
    readonly value: string;
}
/** One insert and its attribute values, as {@link extractInsertAttributes} reports it. */
export interface InsertRecord {
    readonly layout: string;
    readonly insertId: string;
    readonly blockName: string;
    readonly attributes: readonly InsertAttributeRow[];
}
/** Options of {@link detectTitleBlock}. */
export interface DetectTitleBlockOptions {
    /** Use this model instead of building one from {@link OpenedSheet}. */
    readonly model?: EcadSheetModel;
    /** Attribute rows from {@link extractInsertAttributes}; read from the database when omitted. */
    readonly inserts?: readonly InsertRecord[];
}
/** The field order used wherever fields are listed or merged. */
export declare const TITLE_BLOCK_FIELDS: readonly EcadTitleBlockField[];
/**
 * Field a label text belongs to, from the profile's label lists.
 *
 * @param profile - the ECAD profile.
 * @param label - decoded label text.
 */
export declare function fieldOfLabel(profile: EcadProfile, label: string): EcadTitleBlockField | undefined;
/**
 * Extract insert attribute rows from an opened drawing.
 *
 * @param opened - the opened drawing.
 * @param options - optional block-name filter.
 */
export declare function extractInsertAttributes(opened: OpenedSheet, options?: {
    blockName?: string | RegExp;
    layouts?: readonly string[];
}): InsertRecord[];
/**
 * Detect the title block of one sheet.
 *
 * @param source - opened drawing or built model.
 * @param profile - the ECAD profile supplying title-block layers and labels.
 * @param options - optional model/attribute rows to avoid rebuilding or re-reading.
 */
export declare function detectTitleBlock(source: TitleBlockSource, profile: EcadProfile, options?: DetectTitleBlockOptions): EcadTitleBlock;
/**
 * Pair labels to values on the title-block layer(s) of one model.
 *
 * Values sit below a label (the owner's corpus) or to its right (common on
 * attribute-style title blocks); both are searched and the closer, better-aligned
 * candidate wins. The comparison is in units of the label's text height, so it
 * works whatever the drawing scale is.
 *
 * @param model - the sheet model.
 * @param profile - the ECAD profile.
 */
export declare function pairTitleBlockValues(model: EcadSheetModel, profile: EcadProfile): TitleBlockPairing;
/**
 * True when a value is an {@link OpenedSheet}.
 *
 * @param value - opened drawing or model.
 */
export declare function isOpenedSheet(value: TitleBlockSource): value is OpenedSheet;

/**
 * The minimal L5X document the project viewer draws for composed logic.
 *
 * Three callers need the same document: `l5x_rung_preview`, when the caller asks to see rungs, and the
 * composer and draft tools, so that composing anything produces something the chat can draw without a
 * second call. It is scratch output - a controller, a program and one routine in the language that was
 * composed - and is never an importable project.
 *
 * @module dsh-engineering-l5x/engine/preview-document
 */
/** One rung the preview carries. */
export interface PreviewRung {
    /** Rung number the document declares. */
    readonly number: number;
    /** NeutralText the rung shows. */
    readonly text: string;
    /** Optional comment, shown above the rung. */
    readonly comment?: string;
}
/** What one preview document carries, in the language that was composed. */
export type PreviewBody = {
    readonly language: 'RLL';
    readonly rungs: readonly PreviewRung[];
} | {
    readonly language: 'ST';
    readonly code: string;
} | {
    readonly language: 'FBD';
    readonly content: string;
} | {
    readonly language: 'SFC';
    readonly content: string;
};
/** Escape text for XML element content. */
export declare function escapeXml(value: string): string;
/** Escape text for an XML attribute value. */
export declare function escapeAttribute(value: string): string;
/**
 * Build the minimal L5X document the viewer draws.
 *
 * @param title - Document and controller name.
 * @param body - The routine the document carries.
 * @returns L5X text.
 */
export declare function previewDocumentOf(title: string, body: PreviewBody): string;
/**
 * Build a preview document of ladder rungs.
 *
 * @param title - Document and controller name.
 * @param rungs - Validated rungs.
 * @returns L5X text.
 */
export declare function previewDocument(title: string, rungs: readonly PreviewRung[]): string;
/** A file-name-safe slug for a preview document. */
export declare function previewSlug(title: string): string;

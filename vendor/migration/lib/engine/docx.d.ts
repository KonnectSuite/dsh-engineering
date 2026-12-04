/**
 * Render a migration report as a Word document.
 *
 * Word files are a zip of XML parts. This module writes the package itself —
 * no dependency, no vendor library — with a stylesheet that gives the report a
 * title page header, coloured section headings, banded tables and a footer with
 * page numbers, so the document a customer receives looks like a document.
 *
 * The document is composed from the same {@link ReportModel} the markdown
 * renderer uses, so the two never disagree.
 *
 * @module dsh-engineering-migration/docx
 */
import type { ReportModel } from './report.ts';
/** One run of text with the emphasis a Markdown-lite string carries. */
interface Run {
    readonly text: string;
    readonly bold: boolean;
    readonly code: boolean;
}
/** Split `**bold**` and `` `code` `` out of a line, keeping the plain text. */
export declare function inlineRuns(text: string): readonly Run[];
/**
 * Zip entries with the store method.
 *
 * A store entry needs no compressor, which keeps this module free of a
 * dependency and of any platform API; a report is a few hundred kilobytes, so
 * the size the method costs does not matter.
 */
export declare function zipStore(entries: readonly {
    name: string;
    bytes: Uint8Array;
}[], now?: Date): Uint8Array;
/**
 * Render the report as a Word document.
 *
 * @param model - The report model.
 * @param now - Clock for the zip's timestamps.
 * @returns The bytes of a `.docx` file.
 */
export declare function renderDocx(model: ReportModel, now?: Date): Uint8Array;
export {};

/**
 * Build one self-contained HTML report for an export.
 *
 * This is the document, as opposed to `l5x_document_project`'s bundle: a cover, the identity of the
 * controller, what the export contains, the ladder drawn *inside* the page by the same renderer the
 * `l5x_routine_diagram` tool uses, the Structured Text bodies, the diagram elements as tables, the tag
 * list and the I/O modules — one file that prints to PDF from any browser.
 *
 * The renderer is reused rather than reimplemented: a document that drew ladder its own way would be a
 * second, silently diverging picture of the same logic. Every section that cannot be drawn says what it
 * could not draw, and the footer states what a generated document cannot prove.
 *
 * Pure: it returns text and writes nothing, so the tool decides where the file goes.
 *
 * @module dsh-engineering-l5x/engine/report
 */
import type { ProjectSnapshot } from '../session.ts';
/**
 * The sections every report contains, in order.
 *
 * A declared shape, rather than an ad-hoc assembly: a generator that loses a
 * section (an empty filter, a branch that returns early) fails here instead of
 * shipping a document that is quietly missing its tag list.
 */
export declare const REPORT_SECTIONS: readonly ["glance", "logic", "tags", "io"];
/** One named report section. */
export type ReportSectionName = typeof REPORT_SECTIONS[number];
/** What a caller may narrow or title. */
export interface ReportOptions {
    /** Programs to include; defaults to all. */
    readonly programs?: readonly string[];
    /** Routine names to include; defaults to all in the selected programs. */
    readonly routines?: readonly string[];
    /** Title printed on the cover. */
    readonly title?: string;
    /** Generation date for the cover, ISO `YYYY-MM-DD`; defaults to today. */
    readonly generated?: string;
    /**
     * The caller's own narrative, as Markdown, printed as a `Changes` section after
     * the cover.
     *
     * A report that only inventories the export cannot say what changed or why. The
     * writer supplies that prose; this generator supplies the structure, the ladder
     * and the citations it can prove.
     */
    readonly notes?: string;
}
/** The report text and the counts a caller can compare with `l5x_project_overview`. */
export interface ReportDocument {
    readonly html: string;
    /** Sections this document carries, in page order. */
    readonly sections: readonly (ReportSectionName | 'changes')[];
    readonly counts: {
        readonly programs: number;
        readonly routines: number;
        readonly rungs: number;
        readonly tags: number;
        readonly modules: number;
    };
}
/**
 * Highlight one Structured Text body.
 *
 * Not Prism and not a parser: a small scanner over the text that colours what a
 * reader needs to skim — comments, string literals, keywords, numbers and
 * directives — and leaves everything else as text. It runs in Node with no
 * dependency and cannot change what the document says, because every token is
 * escaped before it is wrapped in a span.
 *
 * @param code - The routine body as the export records it.
 * @returns HTML with the tokens wrapped in `st-*` spans.
 */
export declare function highlightSt(code: string): string;
/**
 * Build the report.
 *
 * @param project - Open project snapshot.
 * @param options - Title, date and the program/routine filters.
 * @returns The HTML and its counts.
 */
export declare function buildReportHtml(project: ProjectSnapshot, options?: ReportOptions): ReportDocument;

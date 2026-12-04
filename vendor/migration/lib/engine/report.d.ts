/**
 * Compose the migration report a person reads before touching the conversion.
 *
 * The report answers four questions in order: what was converted, what the
 * wizard could not translate (the `PCE` markers and the `?` operands), what was
 * corrected afterwards, and what still needs a human decision — a placeholder
 * tag standing in for a module with no Logix equivalent, a legacy I/O image that
 * is only a tag array, an array indexed by a tag, a revision below the one an
 * offline build needs.
 *
 * The report is built once as a small document model, then rendered as Markdown
 * for a diff or as a Word document for a person. It reads text only: the legacy
 * side arrives already read, the Logix side is parsed here, and nothing
 * contacts a controller or a vendor application.
 *
 * @module dsh-engineering-migration/report
 */
import { type Comparison, type LegacySide, type LogixSide } from './compare.ts';
import { type LegacyRungRef, type PceReport } from './pce.ts';
/** One module declaration in the Logix export. */
export interface ReportModule {
    readonly name: string;
    readonly catalog: string;
    readonly parent: string;
}
/** One tag declaration in the Logix export. */
export interface ReportTag {
    readonly name: string;
    readonly dataType: string;
    readonly dimensions: string;
    readonly aliasFor: string;
    readonly io: boolean;
}
/** One array reference whose subscript is a tag rather than a number. */
export interface IndirectSite {
    readonly expression: string;
    readonly file: string;
    readonly index: string;
    /** The element an alias index resolves to, when the index is an alias. */
    readonly indexTarget?: string;
    readonly kind: 'alias' | 'tag';
}
/** One rung that differs between the wizard's export and the corrected one. */
export interface Correction {
    readonly routine: string;
    readonly rung: number;
    readonly change: 'marker removed' | 'operand repaired' | 'rewritten' | 'rung removed';
    readonly before: string;
    readonly after: string;
}
/** One block of the report, independent of the format it is rendered in. */
export type ReportBlock = {
    readonly kind: 'para';
    readonly text: string;
} | {
    readonly kind: 'bullets';
    readonly items: readonly string[];
} | {
    readonly kind: 'table';
    readonly headers: readonly string[];
    readonly rows: readonly (readonly string[])[];
    /** A line under the table, for "…and 43 more". */
    readonly note?: string;
};
/** One numbered section of the report. */
export interface ReportSection {
    readonly title: string;
    readonly blocks: readonly ReportBlock[];
}
/** The whole report, before a renderer touches it. */
export interface ReportModel {
    readonly title: string;
    readonly subtitle: string;
    readonly intro: string;
    readonly sections: readonly ReportSection[];
}
/** What the report is composed from. */
export interface ReportInput {
    readonly sourceFile: string;
    readonly legacy: LegacySide;
    readonly legacyRungs: readonly LegacyRungRef[];
    readonly legacyProduct: string;
    readonly legacyRevision: number | undefined;
    readonly legacyRungsRead: number;
    readonly legacyTruncated: boolean;
    readonly pre: {
        readonly file: string;
        readonly bytes: number;
        readonly text: string;
    };
    readonly post?: {
        readonly file: string;
        readonly bytes: number;
        readonly text: string;
    };
    readonly generatedAt: string;
    /** Rows shown per table before the rest are counted. */
    readonly limit: number;
}
/** What the report found, so a caller can log or assert on it. */
export interface ReportFacts {
    readonly markers: number;
    readonly markersAfter: number | undefined;
    readonly unknownOperands: number;
    readonly unknownOperandsAfter: number | undefined;
    readonly corrections: number;
    readonly placeholders: readonly string[];
    readonly ioImages: readonly string[];
    readonly indirect: number;
    readonly indirectMechanical: number;
    readonly openItems: number;
    readonly characters: number;
}
/** The report plus the facts behind it. */
export interface ReportResult {
    readonly model: ReportModel;
    readonly markdown: string;
    readonly facts: ReportFacts;
    readonly comparison: Comparison;
    readonly pce: PceReport;
    readonly logix: LogixSide;
}
/**
 * The narrowest window of two rung texts that still shows what changed.
 *
 * A corrected rung is often two hundred characters of unchanged contacts around
 * a four-character difference; printing both in full hides the point. This keeps
 * the shared head and tail out and pads the difference on both sides.
 */
export declare function changeWindow(before: string, after: string, padding?: number): {
    before: string;
    after: string;
};
/** Read the module declarations of a Logix export. */
export declare function readModules(text: string): readonly ReportModule[];
/** Read the tag declarations of a Logix export, module I/O tags included. */
export declare function readTags(text: string): readonly ReportTag[];
/**
 * Find `File[index]` references whose subscript is a tag.
 *
 * A subscript that is an alias to `N48[2]` is a mechanical rewrite — Logix
 * accepts a tag expression there — while a plain tag index is a decision.
 */
export declare function indirectSites(text: string, tags: readonly ReportTag[]): readonly IndirectSite[];
/** Pair two exports routine by routine and report the rungs that differ. */
export declare function correctionsBetween(pre: string, post: string): readonly Correction[];
/**
 * Compose the report.
 *
 * @param input - The legacy read, the two exports and the clock.
 * @returns The model, its markdown rendering and the facts behind it.
 */
export declare function buildMigrationReport(input: ReportInput): ReportResult;
/** Render the model as Markdown. */
export declare function renderMarkdown(model: ReportModel): string;

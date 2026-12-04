/**
 * Build the handover documentation bundle for one export.
 *
 * Everything here is derived from the parsed project: the generator provides the
 * structure and the citations, and the narrative prose stays the caller's job.
 * That split is deliberate - a generated narrative would be an unsourced claim,
 * while a rung with its number, comment, text and referenced tags is evidence a
 * reviewer can check in one click.
 *
 * The builder is pure: it returns a map of relative path to text and writes
 * nothing. The tool decides where the folder goes.
 *
 * @module dsh-engineering-l5x/engine/documentation
 */
import type { ProjectSnapshot } from '../session.ts';
/** One documentation part a caller can ask for. */
export type DocumentPart = 'project' | 'io' | 'tags' | 'rungs' | 'report';
/** Every part, in the order the files are produced. */
export declare const DOCUMENT_PARTS: readonly DocumentPart[];
/** What one generation produced. */
export interface DocumentBundle {
    /** Relative path to file text. */
    readonly files: ReadonlyMap<string, string>;
    /** Counts a caller can compare with l5x_project_overview. */
    counts: {
        programs: number;
        /** AOI routines documented alongside the program routines. */
        aoiRoutines: number;
        /** Ladder rungs inside those AOI routines. */
        aoiRungs: number;
        /** User-defined data types the export declares. */
        udts: number;
        /** Add-on instruction definitions the export declares. */
        aois: number;
        /** Alarm definitions the export declares. */
        alarms: number;
        /** Vendor and product-defined data types, counted but not documented. */
        vendorTypes: number;
        tasks: number;
        routines: number;
        rungs: number;
        comments: number;
        tags: number;
        modules: number;
    };
    /** Programs and routines the filters excluded. */
    readonly excluded: {
        readonly programs: readonly string[];
        readonly routines: readonly string[];
    };
}
/** Options for one generation. */
export interface DocumentOptions {
    /** Parts to produce; defaults to all. */
    readonly include?: readonly DocumentPart[];
    /** Restrict to these programs. */
    readonly programs?: readonly string[];
    /** Restrict to these routine names. */
    readonly routines?: readonly string[];
    /** Most rungs per generated file before a continuation file is written. */
    readonly rungsPerFile?: number;
    /** Title the generated report prints on its cover. */
    readonly title?: string;
    /** The caller's own Markdown narrative, printed as the report's Changes section. */
    readonly notes?: string;
}
/**
 * Build the documentation bundle.
 *
 * @param project - Open export snapshot.
 * @param options - Parts, filters and file split.
 * @returns Files to write, counts, and what the filters excluded.
 */
export declare function buildDocumentation(project: ProjectSnapshot, options?: DocumentOptions): DocumentBundle;

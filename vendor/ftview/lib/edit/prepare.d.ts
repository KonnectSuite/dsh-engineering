/**
 * Prepare staged edits against one opened export.
 *
 * Preparation reads the source files, applies every operation to the text, and
 * re-parses the result. It writes nothing: apply is the only writer, and it
 * writes to a new folder.
 *
 * @module dsh-engineering-ftview/edit/prepare
 */
import { type Coverage, type FsService } from '../core.ts';
import { type Finding } from '../checks.ts';
import { type Application, type DisplayFile } from '../model.ts';
import { type EditOperation } from './operations.ts';
import { type SchemaValidation } from '../schema.ts';
/** One prepared edit set. */
export interface PreparedEdit {
    /** Files whose text changed, keyed by export-relative path. */
    readonly texts: ReadonlyMap<string, string>;
    /** Files the edit adds. */
    readonly added: readonly string[];
    /** Every file written by apply, including unchanged copies. */
    readonly changed: readonly string[];
    /** Findings after the edit. */
    readonly findings: readonly Finding[];
    /** Stable hash over the source hashes and the operations. */
    readonly hash: string;
    /** Vendor-schema validation of the changed and added displays. */
    readonly schema: SchemaValidation;
}
/** Coverage for anything derived from an export. */
export declare const EDIT_COVERAGE: Coverage;
/**
 * Report objects this draft places partially over a neighbour.
 *
 * Whole-display backdrops, panels that contain their controls and identical
 * rectangles are layering, not mistakes, so they stay quiet. Only a partial
 * intersection is reported: that is the case where a later object hides part of
 * an earlier one and the screen looks broken after import.
 *
 * @param operations - Staged operations.
 * @param displays - Displays after the edit.
 * @returns One finding per overlapping pair the draft created.
 */
export declare function draftLayoutFindings(operations: readonly EditOperation[], displays: readonly DisplayFile[]): Finding[];
/**
 * Apply every operation to text and re-parse the result.
 *
 * @param fs - Filesystem provider.
 * @param app - The opened export.
 * @param operations - Staged operations.
 * @param signal - Cancellation.
 * @returns Prepared texts, findings and a hash.
 */
export declare function prepareEdit(fs: FsService, app: Application, operations: readonly EditOperation[], signal: AbortSignal | undefined): Promise<PreparedEdit>;

/**
 * Staged tag declarations, so composition can see what the draft will declare.
 *
 * A rung is often written against a tag the same draft adds. The export has no
 * such tag yet, so composing against it alone answers TAG_NOT_FOUND — correct
 * for the export, wrong for the draft. The declarations ride on the project
 * snapshot instead of the parsed document: the document's symbol table is a
 * cache keyed by identity, and a copy would lose the parsed controller element.
 *
 * @module dsh-engineering-l5x/engine/staged-tags
 */
import type { DraftOperation } from '../drafts.ts';
import type { ProjectSnapshot } from '../session.ts';
/** One tag a draft declares and the export does not have. */
export interface StagedTag {
    readonly name: string;
    readonly scope: string;
    readonly data_type: string;
    /** Declared array dimensions, so array-slot checks see a staged array as an array. */
    readonly dimensions?: readonly number[];
}
/**
 * Collect the tags a draft adds that the export does not already declare.
 *
 * @param operations - The draft's operations in order.
 * @param project - The open project, whose tags are the baseline.
 * @returns The pending declarations, first occurrence wins.
 */
export declare function stagedTags(operations: readonly DraftOperation[], project: ProjectSnapshot): readonly StagedTag[];
/**
 * A project view carrying the staged declarations for composition.
 *
 * @param project - The open project.
 * @param tags - Staged declarations from {@link stagedTags}.
 * @returns A project whose operand checks may resolve those names.
 */
export declare function withStagedTags(project: ProjectSnapshot, tags: readonly StagedTag[]): ProjectSnapshot;

/**
 * Row-level tag differences between two exports.
 *
 * `ftview_compare` already reports displays and objects; a tag CSV only showed
 * up as a changed file hash, which cannot answer "which tags were added,
 * removed or re-addressed between two versions of the application".
 *
 * @module dsh-engineering-ftview/tag-diff
 */
import type { TagRow } from './model.ts';
/** One changed field of a tag that exists in both exports. */
export interface TagFieldChange {
    readonly name: string;
    readonly field: string;
    readonly before: string;
    readonly after: string;
}
/** Added, removed and changed tags. */
export interface TagDiff {
    readonly added: readonly string[];
    readonly removed: readonly string[];
    readonly changed: readonly TagFieldChange[];
}
/**
 * Compare the tag rows of two exports by name and field.
 *
 * @param before - Tag rows from the earlier export.
 * @param after - Tag rows from the later export.
 * @returns Added and removed names, and the fields that changed.
 */
export declare function tagDiff(before: readonly TagRow[], after: readonly TagRow[]): TagDiff;

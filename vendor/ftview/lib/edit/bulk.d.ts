/**
 * Bulk object edits: one attribute, caption or connection change applied to every
 * object that matches, across displays. The field sessions patched XML by script for
 * this; a draft operation per object is the same result through the validated path.
 *
 * Matching is intentionally simple — type, name glob, and existing attribute values —
 * because the caller states the change and the tool reports exactly what it selected.
 */
import type { DisplayFile, DisplayObject } from '../model.ts';
/** What an object must look like to be selected. Absent fields match anything. */
export interface BulkMatch {
    /** Object type, case-insensitive, for example `momentaryButton`. */
    readonly type?: string;
    /** Object name with `*` wildcards, case-insensitive. */
    readonly name?: string;
    /** Attribute values the object must already carry. */
    readonly attribute?: Readonly<Record<string, string>>;
}
/** One object selected for a bulk change. */
export interface BulkTarget {
    readonly display: string;
    readonly object: string;
    readonly type: string;
}
/** What the match selected, and what was left because of the cap. */
export interface BulkSelection {
    readonly targets: readonly BulkTarget[];
    readonly displays: readonly string[];
    readonly scanned: number;
    readonly truncated: boolean;
}
/**
 * Whether `pattern` matches `value`, where `*` matches any run of characters.
 *
 * @param pattern - Glob with `*` wildcards.
 * @param value - Text to test.
 */
export declare function globMatches(pattern: string, value: string): boolean;
/**
 * Whether one object satisfies every stated part of the match.
 *
 * @param object - Parsed object.
 * @param match - Rules stated by the caller.
 */
export declare function matchesBulk(object: DisplayObject, match: BulkMatch): boolean;
/**
 * Select objects across displays, stopping at `limit`.
 *
 * @param displays - Parsed displays from the open export.
 * @param match - Rules stated by the caller.
 * @param limit - Most objects to select.
 * @param only - Display names to restrict to, if the caller named any.
 */
export declare function selectBulk(displays: readonly DisplayFile[], match: BulkMatch, limit: number, only?: readonly string[]): BulkSelection;

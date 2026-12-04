import type { DisplayFile } from './model.ts';
/** One object that differs between two exports. */
export interface ChangedObject {
    /** Object name, or a synthetic key for an unnamed object. */
    readonly name: string;
    /** Attributes or connections that differ. */
    readonly fields: readonly string[];
}
/** What changed inside one display. */
export interface DisplayObjects {
    /** Display name. */
    readonly display: string;
    /** Objects the later export has and the earlier one did not. */
    readonly added: readonly string[];
    /** Objects the earlier export had and the later one does not. */
    readonly removed: readonly string[];
    /** Objects present in both whose geometry, caption, states or wiring differ. */
    readonly changed: readonly ChangedObject[];
}
/**
 * Compare the objects of two exports, display by display.
 *
 * Displays only in one side are reported by name; displays in both are compared
 * object by object on the fields an engineer reads off the screen.
 *
 * @param before - Displays of the earlier export.
 * @param after - Displays of the later export.
 * @param limit - Most displays to report.
 * @returns Per-display deltas, plus the totals needed to describe them.
 */
export declare function diffObjects(before: readonly DisplayFile[], after: readonly DisplayFile[], limit: number): {
    displays: readonly DisplayObjects[];
    changedDisplays: number;
    truncated: boolean;
};

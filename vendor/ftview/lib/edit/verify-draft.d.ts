import type { Application } from '../model.ts';
import type { EditDraft } from './drafts.ts';
/** One staged value that the landed export disagrees with. */
export interface DriftRow {
    readonly field: string;
    readonly staged: string;
    readonly landed: string;
}
/** One display the draft touched, compared with what the export now holds. */
export interface DisplayVerdict {
    readonly display: string;
    readonly present: boolean;
    readonly matched: number;
    readonly missing: readonly string[];
    readonly changed: readonly {
        readonly object: string;
        readonly drift: readonly DriftRow[];
    }[];
    readonly extra: readonly string[];
    readonly landed: boolean;
}
/** Whole-draft verdict. */
export interface ImportVerdict {
    readonly displays: readonly DisplayVerdict[];
    readonly landed: boolean;
    readonly matched: number;
    readonly missing: number;
    readonly changed: number;
}
/**
 * Prove a draft landed by comparing it with an export read back after the import.
 *
 * Objects are matched by name, which is how Studio keeps them; a renamed or
 * dropped object therefore shows up as one missing and no extra. Geometry, face
 * colours, the caption and connection targets are compared; anything the draft
 * did not set is ignored so an import is not blamed for unrelated existing values.
 *
 * @param draft - The staged draft that was applied and imported.
 * @param app - The export read back after the import.
 * @returns Per-display verdicts plus headline counts.
 */
export declare function verifyDraft(draft: EditDraft, app: Application): ImportVerdict;

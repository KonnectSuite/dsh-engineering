/**
 * Comparing two sheet models.
 *
 * The comparison is entity-level and normalised: geometry is rounded to a
 * tolerance, angles are wrapped, and two entities with the same id are compared
 * field by field so a change names what changed ("text", "geometry", "layer").
 * Entities whose handles changed but whose normalised content matches are not
 * reported, because a re-written file is not a change to the drawing.
 *
 * @module dsh-engineering-ecad/engine/diff
 */
import type { EcadDiff, EcadSheetModel } from './types.ts';
/** Options of {@link diffSheetModels}. */
export interface DiffSheetModelsOptions {
    /** Geometry rounding tolerance in drawing units. Defaults to 0.001. */
    readonly tolerance?: number;
    /** Cap on total added+removed+changed rows. Defaults to 1000. */
    readonly maxChanges?: number;
    /** Compare the owning insert (`g`). Defaults to false: a re-flattened block is not a change. */
    readonly compareOwners?: boolean;
}
/**
 * Compare two sheet models.
 *
 * @param a - the earlier model.
 * @param b - the later model.
 * @param options - tolerance and row cap.
 * @returns added, removed and changed entities with reasons, capped and flagged when truncated.
 */
export declare function diffSheetModels(a: EcadSheetModel, b: EcadSheetModel, options?: DiffSheetModelsOptions): EcadDiff;

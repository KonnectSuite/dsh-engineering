/**
 * Building the plain-JSON sheet model from an opened drawing.
 *
 * The model is the only thing the panel, the checks and the renderer read, so
 * this module is where every drawing-specific decision is made once: which
 * layouts exist, how block references flatten into world coordinates, how a
 * colour resolves through the layer and insert chain, which entity types are
 * carried exactly versus approximated, and where the entity cap bites.
 *
 * Two rules keep the output honest:
 *
 * - Every entity that exists in a layout appears in the model, even when it is
 *   only an `unsupported` marker, so an id never goes missing between a source
 *   drawing and its review.
 * - An approximated primitive says so (`approx` and `src`); the counters in
 *   `stats` are sums of those flags rather than a claim of completeness.
 *
 * @module dsh-engineering-ecad/engine/model
 */
import type { EcadBox, EcadEntity, EcadSheetModel } from './types.ts';
import type { OpenedSheet } from './parse.ts';
/** Default cap on primitives emitted for one layout. */
export declare const DEFAULT_MAX_ENTITIES_PER_LAYOUT = 200000;
/** Default recursion limit when flattening block references. */
export declare const DEFAULT_MAX_INSERT_DEPTH = 8;
/** Options of {@link buildSheetModel}. */
export interface BuildSheetModelOptions {
    /** Cap on primitives per layout; the layout's `stats.truncated` is set when it bites. */
    readonly maxEntitiesPerLayout?: number;
    /** Flatten block references into their layout. Defaults to true. */
    readonly flattenInserts?: boolean;
    /** Emit one `insert` marker per block reference. Defaults to true. */
    readonly includeInsertMarkers?: boolean;
    /** Maximum nested block depth before the rest is counted as unsupported. Defaults to 8. */
    readonly maxInsertDepth?: number;
    /** Skip entities flagged invisible. Defaults to true. */
    readonly skipInvisible?: boolean;
}
/**
 * Build the render model for one opened drawing.
 *
 * @param opened - the parsed sheet, already hashed and versioned.
 * @param options - caps and flattening switches.
 * @returns every layout, resolved layers, block summaries and coverage counters.
 */
export declare function buildSheetModel(opened: OpenedSheet, options?: BuildSheetModelOptions): EcadSheetModel;
/**
 * Approximate bounds of one emitted primitive, in drawing units.
 *
 * Text and MText use an estimated glyph width, ellipses are sampled at 16
 * points, and arcs account for any cardinal angle they sweep. The result is
 * what the renderer fits and what the layout extents report.
 *
 * @param entity - emitted primitive.
 * @returns the bounds, or `undefined` when the primitive has no geometry.
 */
export declare function entityBounds(entity: EcadEntity): EcadBox | undefined;
/**
 * Union of two optional boxes.
 *
 * @param a - first box.
 * @param b - second box.
 */
export declare function unionBounds(a: EcadBox | undefined, b: EcadBox | undefined): EcadBox | undefined;

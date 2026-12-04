/**
 * The sheet model, projected into the drawing primitives the pane draws.
 *
 * Everything here is a pure function of the cached `EcadSheetModel` the host
 * writes under `.ecad/previews/`: no React, no DOM, no theme read. The renderer
 * component maps these primitives to SVG, and the pure helpers are what the unit
 * tests judge without a browser.
 *
 * Coordinates stay in drawing units in this module. The pane applies one
 * transform for the fit and one for the user's pan and zoom, so a wheel gesture
 * never rebuilds a primitive.
 *
 * @module dsh-engineering-ecad/client/scene
 */
import type { EcadBox, EcadEntity, EcadEntityKind, EcadLayer, EcadLayout, EcadSheetModel } from '../engine/types.ts';
/** One primitive's geometry, in drawing units. */
export type EcadSceneGeometry = {
    readonly t: 'line';
    readonly x1: number;
    readonly y1: number;
    readonly x2: number;
    readonly y2: number;
} | {
    readonly t: 'path';
    readonly d: string;
    readonly fill: boolean;
    readonly hatch: boolean;
} | {
    readonly t: 'rect';
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly dashed: boolean;
} | {
    readonly t: 'circle';
    readonly cx: number;
    readonly cy: number;
    readonly r: number;
} | {
    readonly t: 'ellipse';
    readonly cx: number;
    readonly cy: number;
    readonly rx: number;
    readonly ry: number;
    readonly degrees: number;
} | {
    readonly t: 'dot';
    readonly cx: number;
    readonly cy: number;
    readonly r: number;
}
/** Text-only primitives draw no geometry of their own. */
 | {
    readonly t: 'none';
};
/** One text line, already anchored and rotated in drawing units. */
export interface EcadSceneTextLine {
    readonly text: string;
    readonly x: number;
    readonly y: number;
    readonly height: number;
    readonly degrees: number;
    readonly anchor: 'start' | 'middle' | 'end';
    readonly baseline: 'alphabetic' | 'text-after-edge' | 'middle' | 'text-before-edge';
}
/** One drawable primitive. */
export interface EcadScenePrimitive {
    /** The entity's stable id, also the selection key. */
    readonly id: string;
    readonly kind: EcadEntityKind;
    readonly layer: string;
    /** CSS paint for the stroke, or for the fill of a filled polygon. */
    readonly ink: string;
    readonly approx: boolean;
    readonly geometry: EcadSceneGeometry;
    /** Text runs when the primitive is text or a dimension's text. */
    readonly text: readonly EcadSceneTextLine[];
}
/** One layout projected for the pane. */
export interface EcadScene {
    readonly primitives: readonly EcadScenePrimitive[];
    readonly bounds: EcadBox;
    /** Entities the model carries but the pane cannot draw (flattened inserts, unsupported). */
    readonly undrawn: number;
    /** Entities omitted because their layer is hidden in the pane. */
    readonly hiddenByLayer: number;
    /** Entities in the layout. */
    readonly total: number;
}
/** The transform that fits a drawing box into a pixel canvas. */
export interface EcadFit {
    readonly scale: number;
    readonly translateX: number;
    readonly translateY: number;
}
/** The value the pane shows for the drawing's units code. */
export interface EcadCoverage {
    readonly entities: number;
    readonly approximate: number;
    readonly unsupportedTotal: number;
    readonly unsupported: readonly (readonly [string, number])[];
    readonly truncated: boolean;
}
/** The fields the inspector lists for one entity. */
export interface EcadEntityFacts {
    readonly id: string;
    readonly kind: EcadEntityKind;
    readonly layer: string;
    readonly text?: string;
    readonly point?: readonly [number, number];
    readonly points?: number;
    readonly block?: string;
    readonly approximate: boolean;
    readonly source?: string;
}
/**
 * Round a number for a path attribute, without the binary noise.
 * @param value - coordinate.
 * @returns the shortest faithful decimal.
 */
export declare function fmt(value: number): string;
/**
 * Format one point for the inspector.
 * @param point - drawing-unit point.
 * @returns `x, y`.
 */
export declare function formatPoint(point: readonly [number, number] | undefined): string;
/**
 * Estimated glyph width in ems, matching how the host engine sizes text boxes.
 * @param text - the run.
 * @returns the width in ems.
 */
export declare function textWidthEm(text: string): number;
/**
 * Approximate bounds of one primitive, in drawing units.
 * @param entity - the primitive.
 * @returns the box, or `undefined` when it has no geometry.
 */
export declare function entityBounds(entity: EcadEntity): EcadBox | undefined;
/**
 * Union of two boxes.
 * @param a - first box.
 * @param b - second box.
 * @returns the union.
 */
export declare function unionBounds(a: EcadBox | undefined, b: EcadBox | undefined): EcadBox | undefined;
/**
 * A box that can be fitted even when the layout carries no geometry.
 * @param box - candidate box.
 * @returns a box with a positive span.
 */
export declare function sanitiseBox(box: EcadBox): EcadBox;
/**
 * Fit a drawing box into a pixel canvas, preserving aspect ratio and centring.
 * @param bounds - drawing box.
 * @param width - canvas width in pixels.
 * @param height - canvas height in pixels.
 * @param margin - margin in pixels.
 * @returns the fit transform.
 */
export declare function fitBox(bounds: EcadBox, width: number, height: number, margin: number): EcadFit;
/** @param model - the sheet model. @returns layers keyed by upper-case name. */
export declare function layersOf(model: EcadSheetModel): ReadonlyMap<string, EcadLayer>;
/**
 * The layers shown in the pane's layer list, first-seen order.
 * @param model - the sheet model.
 * @returns the layer rows.
 */
export declare function layerRows(model: EcadSheetModel): readonly EcadLayer[];
/**
 * Count the entities on each layer.
 * @param entities - one layout's entities.
 * @returns layer name (upper case) to count.
 */
export declare function layerCounts(entities: readonly EcadEntity[]): ReadonlyMap<string, number>;
/**
 * Draw one entity as primitives. Inserts are already flattened into the layout,
 * and a primitive with no usable geometry draws nothing.
 * @param entity - the primitive.
 * @param layers - layer table, for by-layer and by-block colours.
 * @param pointRadius - point marker radius in drawing units.
 * @returns the primitives, possibly empty.
 */
export declare function primitivesOf(entity: EcadEntity, layers: ReadonlyMap<string, EcadLayer>, pointRadius: number): readonly EcadScenePrimitive[];
/**
 * Text runs laid out on their anchor, rotation and line breaks.
 * @param entity - text, mtext or dimension.
 * @returns the lines, empty when there is nothing to draw.
 */
export declare function textLines(entity: EcadEntity): readonly EcadSceneTextLine[];
/**
 * Fit one layout into the pane's primitives.
 * @param layout - the layout to draw.
 * @param layers - layer table keyed by upper-case name.
 * @param hiddenLayers - layer names hidden in the pane, upper case.
 * @returns the scene.
 */
export declare function sceneOf(layout: EcadLayout, layers: ReadonlyMap<string, EcadLayer>, hiddenLayers: ReadonlySet<string>): EcadScene;
/**
 * The inspector's facts for one entity.
 * @param entity - the primitive.
 * @returns the fields to show.
 */
export declare function factsOf(entity: EcadEntity): EcadEntityFacts;
/**
 * The sheet's coverage counters, in the shape the toolbar and badges read.
 * @param model - the sheet model.
 * @returns the coverage.
 */
export declare function coverageOf(model: EcadSheetModel): EcadCoverage;
/**
 * The colour a layer swatch shows.
 * @param layer - the layer.
 * @returns a CSS paint.
 */
export declare function layerInk(layer: EcadLayer): string;
/**
 * The layer's name as the drawing spells it, falling back to the raw name.
 * @param model - the sheet model.
 * @param name - the entity's layer string.
 * @returns the display name.
 */
export declare function layerNameOf(model: EcadSheetModel, name: string): string;
/**
 * The label for a drawing's units code.
 * @param units - the `$INSUNITS` value from the sheet model.
 * @returns the short unit label, or `undefined` when the drawing does not set one.
 */
export declare function unitLabel(units: number): string | undefined;

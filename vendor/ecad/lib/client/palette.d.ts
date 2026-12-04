/**
 * The AutoCAD Color Index (ACI) palette, as CSS.
 *
 * The table is generated the way AutoCAD lays it out rather than transcribed:
 * entries 1–9 and 250–256 are the documented fixed values, and 10–249 are the 24
 * hues at 15° steps, each with five brightness levels in a saturated and a
 * half-saturated pair. The drawing pane owns this copy because the browser face
 * is built on its own; the host engine has an equivalent used for its SVG output.
 *
 * A colour drawn straight from the table is unreadable in one of the two themes:
 * CAD linework is authored for a white or a black plot, not for a theme-aware
 * pane. {@link tintedInk} therefore mixes the authored colour toward the theme's
 * foreground token, so the hue survives while the contrast follows the theme.
 * Entity-colour data is factual and never redefined: ACI 7 and the by-layer /
 * by-block indexes draw in the theme's ink at full strength.
 *
 * @module dsh-engineering-ecad/client/palette
 */
/** An 8-bit RGB triple. */
export type EcadRgb = readonly [number, number, number];
/** @param index - ACI index. @returns the RGB triple, clamped to the legal span. */
export declare function aciToRgb(index: number): EcadRgb;
/** @param rgb - 8-bit components. @returns `#RRGGBB`. */
export declare function rgbToHex(rgb: EcadRgb): string;
/** @param index - ACI index. @returns `#RRGGBB`. */
export declare function aciHex(index: number): string;
/** True for the indexes that mean "the drawing's own foreground colour". */
export declare function isAutoColor(index: number): boolean;
/** The theme's foreground paint for undirected CAD linework. */
export declare const AUTO_INK = "var(--ecad-ink)";
/**
 * Share of the authored colour kept when it is tinted toward the theme ink.
 *
 * 55% is measured, not guessed: blending that share of every ACI colour with the
 * theme foreground keeps the worst entry at 3.19:1 against the light pane
 * surface and 3.25:1 against the dark one, above the 3:1 non-text threshold.
 * The sheet's own stylesheet may rebind `--ecad-ink-tint`.
 */
export declare const INK_TINT = "var(--ecad-ink-tint, 55%)";
/**
 * A paint that keeps an authored colour's hue while following the theme's
 * foreground, so one drawing reads on both a light and a dark pane.
 * @param hex - the authored colour.
 * @returns a CSS `color-mix` expression.
 */
export declare function tintedInk(hex: string): string;
/**
 * The paint for one primitive.
 *
 * @param color - resolved ACI index carried by the entity.
 * @param rgb - true colour, which wins when present.
 * @param layer - the owning layer, consulted only for the by-layer/by-block indexes.
 * @returns a CSS paint expression.
 */
export declare function inkFor(color: number, rgb: readonly [number, number, number] | undefined, layer: {
    readonly color: number;
    readonly rgb?: readonly [number, number, number];
} | undefined): string;
/**
 * A wash of one paint, for fills and hover surfaces.
 * @param ink - the paint.
 * @param share - percentage of the paint kept; the rest is transparent.
 * @returns a CSS paint expression.
 */
export declare function wash(ink: string, share?: number): string;

/**
 * The AutoCAD Color Index (ACI) palette.
 *
 * The palette is generated rather than transcribed: ACI 10–249 are the 24 hues at
 * 15° steps, each with five brightness levels in a saturated and a half-saturated
 * pair, which is exactly how AutoCAD lays the table out. Generating it keeps the
 * 240 middle entries honest; entries 1–9 and 250–255 are the documented fixed
 * values and are written out.
 *
 * @module dsh-engineering-ecad/engine/palette
 */
/** An 8-bit RGB triple. */
export type EcadRgb = readonly [number, number, number];
/**
 * RGB value of an ACI index.
 *
 * Out-of-range input is clamped to the legal 0–256 span so a malformed drawing
 * cannot make the renderer throw.
 *
 * @param index - ACI index, normally 1–255.
 * @returns the 8-bit RGB triple.
 */
export declare function aciToRgb(index: number): EcadRgb;
/**
 * CSS colour for an ACI index, adapting index 7 (AutoCAD's "white") to the
 * background so a print reads on screen.
 *
 * @param index - ACI index.
 * @param options - `lightBackground` flips index 7 to black.
 */
export declare function aciToCss(index: number, options?: {
    lightBackground?: boolean;
    rgb?: EcadRgb;
}): string;
/**
 * CSS colour for a true-colour RGB triple.
 *
 * @param rgb - 0–255 components.
 */
export declare function rgbToCss(rgb: EcadRgb): string;
/**
 * The palette as CSS strings, for the renderer and for tests.
 *
 * @param options - `lightBackground` flips index 7 to black.
 */
export declare function aciPaletteCss(options?: {
    lightBackground?: boolean;
}): readonly string[];

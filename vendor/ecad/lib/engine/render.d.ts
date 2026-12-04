/**
 * SVG rendering of a sheet model.
 *
 * The output is a static SVG string — no DOM, no canvas, no browser — so the
 * same call works in the host, in a test and in a headless check. The drawing
 * is drawn in drawing coordinates inside one group that flips the Y axis, which
 * is what makes the result read like CAD rather than like a plot with the
 * origin at the top-left; text carries its own counter-flip so it stays upright.
 *
 * Fidelity is stated per primitive: lines, arcs, circles, ellipses, splines and
 * polygons are drawn as themselves, text uses an estimated width, and anything
 * the model marked `approx` draws its approximation rather than a claim.
 *
 * @module dsh-engineering-ecad/engine/render
 */
import type { EcadSheetModel } from './types.ts';
/** Options of {@link renderLayoutSvg} and {@link renderStackSvg}. */
export interface RenderOptions {
    /** Canvas width in pixels. Defaults to 1200. */
    readonly width?: number;
    /** Canvas height in pixels. Defaults to 900. */
    readonly height?: number;
    /** Margin around the drawing in pixels. Defaults to 24. */
    readonly margin?: number;
    /** Page background. Defaults to `#ffffff`. */
    readonly background?: string;
    /** Layer names to hide, case-insensitive. */
    readonly hiddenLayers?: readonly string[];
    /** Draw entities on layers the drawing marks off or frozen. Defaults to false. */
    readonly showHiddenLayers?: boolean;
    /** Stroke width in pixels (non-scaling). Defaults to 1. */
    readonly strokeWidth?: number;
    /** Point marker radius in drawing units. Defaults to a fraction of the span. */
    readonly pointRadius?: number;
    /** Multiplier on text heights. Defaults to 1. */
    readonly textScale?: number;
    /** Cap on primitives drawn. Defaults to 100000. */
    readonly maxEntities?: number;
}
/** Options of {@link renderStackSvg}, which stacks several sheets on one page. */
export interface RenderStackOptions extends RenderOptions {
    /** Height of one sheet tile in pixels. Defaults to 900. */
    readonly itemHeight?: number;
    /** Height of the title strip above each tile in pixels. Defaults to 28. */
    readonly titleHeight?: number;
    /** Gap between tiles in pixels. Defaults to 12. */
    readonly gap?: number;
}
/** One sheet in a stacked review page. */
export interface RenderStackItem {
    /** Title printed above the sheet. */
    readonly title: string;
    /** The model to draw. */
    readonly model: EcadSheetModel;
    /** Layout id; `Model` when omitted. */
    readonly layoutId?: string;
}
/**
 * Render one layout of a sheet as an SVG document.
 *
 * @param model - the sheet model.
 * @param layoutId - layout to draw (`Model` or a paper layout id); `Model` when omitted.
 * @param options - size, background, layer filter and caps.
 * @returns a complete SVG string.
 */
export declare function renderLayoutSvg(model: EcadSheetModel, layoutId?: string, options?: RenderOptions): string;
/**
 * Render several sheets onto one review page, each with its title.
 *
 * @param items - sheets to draw, in order.
 * @param options - page width, tile size, title strip and drawing options.
 * @returns a complete SVG string.
 */
export declare function renderStackSvg(items: readonly RenderStackItem[], options?: RenderStackOptions): string;

/**
 * The sheet workflow's export helper: the current view as a standalone SVG.
 *
 * The pane draws with theme tokens; an exported drawing must not carry a
 * `var(--…)` colour into a file opened outside the app, so this module renders
 * the scene's own geometry on a white ground with the drawing's own colours.
 * The PNG path rasterises this same document through a browser canvas.
 *
 * Pure: no React, no DOM. The unit tests judge the document shape and escaping.
 *
 * @module dsh-engineering-ecad/client/svgExport
 */
import type { EcadScene, EcadFit } from './scene.ts';
/** The user's pan and zoom on top of the fitted drawing. */
export interface CadExportView {
    readonly zoom: number;
    readonly panX: number;
    readonly panY: number;
}
/** Options of one exported SVG document. */
export interface CadSvgOptions {
    readonly title: string;
    readonly width: number;
    readonly height: number;
}
/**
 * Render the current sheet view as a standalone SVG document.
 * @param scene - the projected scene.
 * @param fit - the fitted transform.
 * @param view - the user's pan and zoom.
 * @param options - title and canvas size.
 * @returns the SVG source.
 */
export declare function svgDocumentOf(scene: EcadScene, fit: EcadFit, view: CadExportView, options: CadSvgOptions): string;

import type { DisplayObject } from './model.ts';
/** How much of the display the renderer may claim. */
export interface RenderOptions {
    /**
     * The coordinate space the file carries.
     *
     * `export` is a display Studio wrote: its `line`/`path` coordinates are display
     * pixels. `draft` is a file the editing tools staged and Studio has not imported
     * yet, where the same attributes are percent of the object's own box — measured
     * in the authoring pass, where a drafted `line="0 0 100 0"` imported as
     * `15 15 105 15 ` on a 100 px box.
     */
    readonly mode?: 'export' | 'draft';
}
/** Canvas size and background read from `displaySettings`. */
export interface RenderSettings {
    readonly width: number;
    readonly height: number;
    readonly backColor: string;
}
/** What the renderer produced. */
export interface RenderResult {
    readonly svg: string;
    readonly width: number;
    readonly height: number;
    readonly drawn: number;
    readonly skipped: readonly string[];
    readonly problems: readonly RenderProblem[];
    /** Objects whose element name the installed schema does not declare. */
    readonly unknown: readonly string[];
    /** The coordinate space the drawing used. */
    readonly mode: 'export' | 'draft';
}
/** A geometry problem the drawing exposes before anyone imports it. */
export interface RenderProblem {
    readonly object: string;
    readonly kind: 'outside' | 'overflows';
    readonly detail: string;
}
/** One raster the renderer can inline: the image bytes and their media type. */
export interface RasterImage {
    readonly mime: string;
    readonly base64: string;
}
/** Read the canvas from a display file, falling back to template defaults. */
export declare function settingsFromXml(xml: string): RenderSettings;
/** Render a display to an SVG document. */
export declare function renderDisplaySvg(name: string, objects: readonly DisplayObject[], settings: RenderSettings, images?: ReadonlyMap<string, RasterImage>, options?: RenderOptions): RenderResult;
/** One drawing on a review sheet: the display name and its finished raster. */
export interface SheetEntry {
    readonly name: string;
    /** The finished drawing as an image the rasteriser can embed directly. */
    readonly image: RasterImage;
    readonly width: number;
    readonly height: number;
}
/**
 * Stack finished display drawings onto one image so a reviewer can look at a set
 * in a single glance instead of opening a dozen files.
 *
 * Each drawing is embedded as an `<image>` holding its raster. The PNG a display
 * was rasterised to is passed when a browser produced one, because headless Chrome
 * cannot rasterise an SVG nested inside an `<image>` — measured: a sheet built from
 * SVG documents rendered every panel as a broken-image glyph while the per-display
 * PNGs were correct. PNG bytes rasterise cleanly through the same call.
 *
 * @param entries - Rendered displays in review order, each with its raster and size.
 * @param width - Sheet width in pixels; narrower drawings are centred.
 * @returns The sheet document and its size.
 */
export declare function composeSheet(entries: readonly SheetEntry[], width: number, footer?: string): {
    readonly svg: string;
    readonly width: number;
    readonly height: number;
};
/** Whether a headless browser exists to rasterise the SVG. */
export declare function findBrowser(): string | undefined;
/** Rasterise an SVG file to PNG with a headless browser; returns the PNG path when it landed. */
export declare function rasterize(svgPath: string, pngPath: string, size: {
    readonly width: number;
    readonly height: number;
}): Promise<string | undefined>;
/** Copy a render to disk next to the export, returning what landed. */
export declare function writeRender(outputRoot: string, display: string, result: RenderResult): Promise<{
    svg: string;
    png?: string;
}>;
/** Read a display file's settings without a full export open. */
export declare function settingsOfFile(file: string): Promise<RenderSettings>;

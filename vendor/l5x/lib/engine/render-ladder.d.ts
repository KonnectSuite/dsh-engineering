/** One rung to draw: its number, its verified text and an optional comment. */
export interface RungSpec {
    readonly number: number;
    readonly text: string;
    readonly comment?: string;
}
/** A rendered diagram plus layout notes; empty when every element could be drawn. */
export interface LadderRaster {
    readonly svg: string;
    readonly width: number;
    readonly height: number;
    readonly rungs: number;
    /** Elements the layout could not draw; branches are drawn with their join, so this is usually empty. */
    readonly flattened: readonly string[];
}
/** Colours for one drawing surface. */
export interface LadderPalette {
    /** Page or pane behind the drawing. */
    readonly background: string;
    /** Heading above the rungs. */
    readonly title: string;
    /** The note under the heading. */
    readonly note: string;
    /** The rung number in the margin. */
    readonly number: string;
    /** Rung comment lines. */
    readonly comment: string;
    /** The horizontal rung line. */
    readonly wire: string;
    /** The two power rails. */
    readonly rail: string;
    /** Instruction labels. */
    readonly text: string;
    /** Block colours the layout assigns, mapped for this surface. */
    readonly blocks: Readonly<Record<string, string>>;
}
/**
 * The dark palette the in-app preview pane draws with.
 *
 * Kept as the default so every existing caller — the preview tool, the diagram
 * tool, the tests — draws exactly what it drew before a paper palette existed.
 */
export declare const DARK_PALETTE: LadderPalette;
/**
 * The paper palette a printed document draws with.
 *
 * The document is white, so the pane's dark blocks would be a hole in the page —
 * the defect that made the first generated report show near-black panels inside
 * a white sheet. The drawing code, the geometry and the rung parsing stay the
 * same; only these colours change.
 */
export declare const PAPER_PALETTE: LadderPalette;
/**
 * Break a label into at most two lines, preferring a separator near the middle.
 *
 * @param label - Instruction label as drawn.
 */
export declare function splitLabel(label: string): string[];
/** How one drawing is painted; the geometry is the same on every surface. */
export interface LadderRenderOptions {
    /** Defaults to the dark preview palette. */
    readonly palette?: LadderPalette;
}
/** Render rungs to one SVG document. */
export declare function renderLadderSvg(rungs: readonly RungSpec[], title?: string, note?: string, options?: LadderRenderOptions): LadderRaster;
/** Find a Chromium on this host, if one is installed. */
export declare function findChromium(): string | undefined;
/** Rasterise one SVG file with a headless browser; true when a PNG appeared. */
export declare function rasterise(svgPath: string, pngPath: string, width: number, height: number): Promise<boolean>;
/** Print one HTML file to PDF with a headless browser; true when a PDF appeared. */
export declare function printPdf(htmlPath: string, pdfPath: string): Promise<boolean>;
/** Write the SVG beside its PNG and rasterise it when a browser exists. */
export declare function writeLadderRaster(outputRoot: string, name: string, raster: LadderRaster): Promise<{
    svg: string;
    png?: string;
}>;

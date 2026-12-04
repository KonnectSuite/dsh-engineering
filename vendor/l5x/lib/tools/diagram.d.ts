/**
 * Whole-project ladder diagram: every rung of a controller on one page.
 *
 * `l5x_routine_diagram` draws one routine; a review of an unfamiliar project
 * needs the whole scan, and twenty calls is why the field session looked at
 * text instead. This tool draws every RLL routine into a single SVG (and a PNG
 * when a browser is available), so one file answers "what does this program
 * do?". It reads the open project and writes only the image.
 *
 * @module dsh-engineering-l5x/tools/diagram
 */
import type { ToolDefinition } from '../core/tool.ts';
import type { ProjectSession } from '../session.ts';
import { type LadderRaster } from '../engine/render-ladder.ts';
/** One instruction on a rung. */
interface Device {
    readonly op: string;
    readonly operand: string;
}
/** One rung somewhere in the project. */
interface Row {
    readonly program: string;
    readonly routine: string;
    readonly number: number;
    readonly comment: string;
    readonly devices: readonly Device[];
}
/** Draw the rows as a ladder page. */
export declare function renderProjectDiagram(rows: readonly Row[], title: string, note?: string): LadderRaster;
/** The whole-project diagram tool. */
export declare function diagramTools(session: ProjectSession): readonly ToolDefinition[];
export {};

/**
 * The CAD group: `ecad_draw`, `ecad_edit`, `ecad_annotate`, `ecad_layers`,
 * `ecad_blocks`, `ecad_layout`, `ecad_plot`, `ecad_measure`.
 *
 * These are thin, convention-bearing wrappers. The geometry, the layer table
 * and the layout engine are the editor's; the wrapper supplies the house
 * defaults the skills teach, one undo step per call, managed-mode path
 * confinement and a readable result.
 *
 * @module dsh-engineering-electrical/tools/drawing
 */
import { type ToolDefinition } from '../core/tool.ts';
import { newRequestId } from '../cad.ts';
import { type RowConfig } from './support.ts';
/** Build the draw tool. */
export declare function drawTool(config: RowConfig): ToolDefinition;
/** Build the edit tool. */
export declare function editTool(config: RowConfig): ToolDefinition;
/** Build the annotate tool. */
export declare function annotateTool(config: RowConfig): ToolDefinition;
/** Build the layers tool. */
export declare function layersTool(config: RowConfig): ToolDefinition;
/** Build the blocks tool. */
export declare function blocksTool(config: RowConfig): ToolDefinition;
/** Build the layout tool. */
export declare function layoutTool(config: RowConfig): ToolDefinition;
/** Build the plot tool. */
export declare function plotTool(config: RowConfig): ToolDefinition;
/** Build the measure tool. */
export declare function measureTool(config: RowConfig): ToolDefinition;
export { newRequestId };

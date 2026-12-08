/**
 * Every tool the Electrical Designer row registers.
 *
 * @module dsh-engineering-electrical/tools
 */
import type { ToolDefinition } from '../core/tool.ts';
import type { RowConfig } from './support.ts';
/** The electrical group. */
export declare function electricalTools(config: RowConfig): ToolDefinition[];
/** The CAD group. */
export declare function cadTools(config: RowConfig): ToolDefinition[];
/** All twenty-two tools, in registration order. */
export declare function allTools(config: RowConfig, includeCad?: boolean): ToolDefinition[];
export { statusTool } from './status.ts';
export { profileTool } from './profile-tool.ts';
export { projectTool, drawingsTool } from './projects.ts';
export { symbolsTool } from './symbols.ts';
export { placeTool, wireTool, deviceTool, harvestTool } from './authoring.ts';
export { moduleTool } from './modules.ts';
export { reportTool, verifyTool, captureTool } from './reporting.ts';
export { docsTool } from './docs-tool.ts';
export { drawTool, editTool, annotateTool, layersTool, blocksTool, layoutTool, plotTool, measureTool } from './drawing.ts';
export type { RowConfig } from './support.ts';

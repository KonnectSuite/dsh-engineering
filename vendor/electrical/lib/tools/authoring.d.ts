/**
 * The authoring tools: `ecad_place`, `ecad_wire`, `ecad_device`, `ecad_harvest`.
 *
 * Every write is one editor call with one request id; a placement is never
 * retried blindly, because the plugin's undo does not release an allocated tag.
 *
 * @module dsh-engineering-electrical/tools/authoring
 */
import { type ToolDefinition } from '../core/tool.ts';
import { executeBody, type RowConfig } from './support.ts';
/** Build the placement tool. */
export declare function placeTool(config: RowConfig): ToolDefinition;
/** Build the wire tool. */
export declare function wireTool(config: RowConfig): ToolDefinition;
/** Build the device tool. */
export declare function deviceTool(config: RowConfig): ToolDefinition;
/** Build the harvest tool. */
export declare function harvestTool(config: RowConfig): ToolDefinition;
export { executeBody };

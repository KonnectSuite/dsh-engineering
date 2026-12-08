/**
 * The reporting and evidence tools: `ecad_report`, `ecad_verify`, `ecad_capture`.
 *
 * The gate is `ecad_verify`: it compares what the caller expected with what the
 * drawing's own records report, and it can fail. A report is evidence, not a
 * conclusion; the capture is visual evidence with a named limit.
 *
 * @module dsh-engineering-electrical/tools/reporting
 */
import { type ToolDefinition } from '../core/tool.ts';
import { type RowConfig } from './support.ts';
/** Build the report tool. */
export declare function reportTool(config: RowConfig): ToolDefinition;
/** Build the verify tool. */
export declare function verifyTool(config: RowConfig): ToolDefinition;
/** Build the capture tool. */
export declare function captureTool(config: RowConfig): ToolDefinition;

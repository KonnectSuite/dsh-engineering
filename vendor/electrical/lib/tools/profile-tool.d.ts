/**
 * `ecad_profile`: read a drawing set's own conventions before authoring.
 *
 * @module dsh-engineering-electrical/tools/profile
 */
import { type ToolDefinition } from '../core/tool.ts';
import { type RowConfig } from './support.ts';
/** Build the profile tool. */
export declare function profileTool(config: RowConfig): ToolDefinition;
export type { RowConfig };

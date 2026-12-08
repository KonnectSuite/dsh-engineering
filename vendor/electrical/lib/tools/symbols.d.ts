/**
 * `ecad_symbols`: the live library, reconciling the plugin's loader with the
 * manifest files on disk.
 *
 * @module dsh-engineering-electrical/tools/symbols
 */
import { type ToolDefinition } from '../core/tool.ts';
import { type RowConfig } from './support.ts';
/** Build the symbols tool. */
export declare function symbolsTool(config: RowConfig): ToolDefinition;

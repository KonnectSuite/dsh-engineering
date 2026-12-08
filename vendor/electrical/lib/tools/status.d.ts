/**
 * `ecad_status`: the one probe every other tool trusts.
 *
 * It answers what the editor is, what the plugin is, which features the skills
 * may promise, and what changed since the snapshot. It never writes.
 *
 * @module dsh-engineering-electrical/tools/status
 */
import { type ToolDefinition } from '../core/tool.ts';
import { type RowConfig } from './support.ts';
/** The skill names this row registers. */
export declare const SKILLS: readonly ["ecad-electrical-designer", "cad-drafting", "cad-sheet-set", "ecad-symbol-authoring", "ecad-project-books"];
/** Build the status tool. */
export declare function statusTool(config: RowConfig): ToolDefinition;

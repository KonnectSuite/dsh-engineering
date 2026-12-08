/**
 * The project and drawing tools: `ecad_project` and `ecad_drawings`.
 *
 * @module dsh-engineering-electrical/tools/projects
 */
import { type ToolDefinition } from '../core/tool.ts';
import { type RowConfig } from './support.ts';
/** Build the project tool. */
export declare function projectTool(config: RowConfig): ToolDefinition;
/** Build the drawings tool. */
export declare function drawingsTool(config: RowConfig): ToolDefinition;
/** Write one text artifact into the workspace and return its path. */
export declare function writeArtifact(config: RowConfig, workFolder: string | undefined, name: string, body: string, exec?: {
    cwd?: string;
}): Promise<string>;

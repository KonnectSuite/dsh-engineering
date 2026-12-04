/**
 * The edit row: replace code, edit declarations, change structure and apply.
 *
 * Editing is on by default; a read-only profile can switch it off. Every tool writes the open project (the real files
 * for a workspace project, with a verified backup already taken) and the proven
 * native helpers verify that unrelated saved and native state did not change.
 *
 * @module dsh-engineering-mwi/tools/edit
 */
import { type ToolDefinition } from '../core/tool.ts';
import { type SessionRuntime } from '../session/service.ts';
/** How the tools reach a workspace runtime; injectable for tests. */
export type EditRuntimeFactory = (workspace: string) => SessionRuntime;
/**
 * The edit tools.
 *
 * @param runtimeOf - Workspace runtime factory; defaults to the PowerShell bridge.
 * @returns Tool definitions in registration order.
 */
export declare function editTools(runtimeOf?: EditRuntimeFactory): readonly ToolDefinition[];

/**
 * Ladder preview: the rungs a chat answer proposes, written as a viewer document.
 *
 * A proposed rung is normally pasted into the reply as NeutralText, which the
 * reader has to assemble in their head. This tool writes the same rungs as a
 * minimal, schema-shaped L5X export in the workspace, so the project viewer draws
 * them as ladder logic. It validates every rung with the same parser `l5x_draft_rung`
 * uses and refuses to write a rung that does not parse; it never touches a real
 * project and never imports into Studio.
 *
 * @module dsh-engineering-l5x/tools/preview
 */
import type { ToolDefinition } from '../core/tool.ts';
import type { ProjectSession } from '../session.ts';
/**
 * Build the minimal L5X document the viewer draws.
 *
 * @param title - Document and controller name.
 * @param rungs - Validated rungs.
 * @returns L5X text.
 */
/**
 * The preview tool.
 *
 * @param session - Project handles and the workspace writer.
 * @returns One tool definition.
 */
export declare function previewTools(session: ProjectSession): readonly ToolDefinition[];

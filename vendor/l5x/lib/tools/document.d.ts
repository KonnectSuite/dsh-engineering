/**
 * The documentation and generation-reference tools.
 *
 * `l5x_list_instructions` is the catalog the composer validates against, exposed so a
 * caller can read operand order instead of guessing it. `l5x_document_project` builds
 * the handover bundle into a new folder: it writes documents, never the project.
 *
 * @module dsh-engineering-l5x/tools/document
 */
import type { ToolDefinition } from '../core/tool.ts';
import type { ProjectSession } from '../session.ts';
/**
 * The documentation tools.
 *
 * @param session - Project handles for the calling chat.
 * @returns Tool definitions in registration order.
 */
export declare function documentTools(session: ProjectSession): readonly ToolDefinition[];

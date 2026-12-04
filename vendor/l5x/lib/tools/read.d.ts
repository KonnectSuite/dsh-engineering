/**
 * The offline read surface: open, look, and read one component.
 *
 * Every tool answers with the same document — `summary`, `data`, optional
 * `coverage`, and concrete `next` calls — and every expected failure answers
 * with a code, a message and a fix. The tool descriptions name the one intent
 * each tool serves; parameters carry their own meaning and an example.
 *
 * @module dsh-engineering-l5x/tools/read
 */
import type { ToolDefinition } from '../core/tool.ts';
import type { ProjectSession } from '../session.ts';
/**
 * The offline tools, bound to one chat's project store.
 *
 * @param session - Project handles for the calling chat.
 * @returns Tool definitions in registration order.
 */
export declare function readTools(session: ProjectSession): readonly ToolDefinition[];

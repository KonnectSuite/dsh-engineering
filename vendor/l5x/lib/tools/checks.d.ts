/**
 * Checks and comparison: what is wrong with this export, and what changed
 * between two exports.
 *
 * Both tools report evidence and limits rather than verdicts. A check finding is
 * a candidate for engineering review, and a comparison covers parsed engineering
 * content only — never timestamps or XML formatting.
 *
 * @module dsh-engineering-l5x/tools/checks
 */
import type { ToolDefinition } from '../core/tool.ts';
import type { ProjectSession } from '../session.ts';
/**
 * The checks and comparison tools, bound to one chat's project store.
 *
 * @param session - Project handles for the calling chat.
 * @returns Tool definitions in registration order.
 */
export declare function checkTools(session: ProjectSession): readonly ToolDefinition[];

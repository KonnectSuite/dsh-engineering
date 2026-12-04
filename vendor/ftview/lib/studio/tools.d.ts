/**
 * The FTView Studio entry: discovery, preflight and the manual handoff plan.
 *
 * @module dsh-engineering-ftview/studio/tools
 */
import { type ToolDefinition } from '../core.ts';
import type { ViewSession } from '../session.ts';
/**
 * The Studio tools.
 *
 * @param session - View handles from the read entry.
 * @param roots - Install roots to search.
 * @returns Tool definitions in registration order.
 */
export declare function studioTools(session: ViewSession, roots: readonly string[]): readonly ToolDefinition[];

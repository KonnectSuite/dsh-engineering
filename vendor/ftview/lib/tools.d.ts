/**
 * The FTView read surface: six intents over one opened export folder.
 *
 * @module dsh-engineering-ftview/tools
 */
import { type ToolDefinition } from './core.ts';
import type { ViewSession } from './session.ts';
/**
 * The read tools, bound to one chat's view store.
 *
 * @param session - View handles for the calling chat.
 * @returns Tool definitions in registration order.
 */
export declare function ftviewTools(session: ViewSession, read?: (path: string) => Promise<string>): readonly ToolDefinition[];

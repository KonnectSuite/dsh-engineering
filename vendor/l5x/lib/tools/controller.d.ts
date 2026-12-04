/**
 * The supervised controller lifecycle: upload, connect, mode change, download.
 *
 * Only three actions change a machine - capture, mode change and download  -
 * and each one asks for per-call human approval of the exact controller, route
 * and target before it sends anything. Reading is unapproved and read-only.
 *
 * @module dsh-engineering-l5x/tools/controller
 */
import type { PluginContext, ToolDefinition } from '../core/tool.ts';
import type { ProjectSession } from '../session.ts';
import type { StudioState } from '../studio-state.ts';
/**
 * The controller tools.
 *
 * @param session - Project handles for the calling chat.
 * @param state - Verified builds and exports for the calling chat.
 * @param ctx - Plugin context that may provide the approval service.
 * @returns Tool definitions in registration order.
 */
export declare function controllerTools(session: ProjectSession, state: StudioState, ctx: PluginContext): readonly ToolDefinition[];

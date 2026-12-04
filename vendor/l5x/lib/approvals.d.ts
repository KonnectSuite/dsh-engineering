/**
 * Human approval for the controller actions that change a machine.
 *
 * Reading a controller needs no approval. Uploading a snapshot, changing mode
 * and downloading a project each ask the session's approval service for this
 * exact operation, and proceed only on `allowed-once`. A session whose policy
 * is not `ask` cannot request approval at all, and the tool refuses before it
 * touches the controller.
 *
 * @module dsh-engineering-l5x/approvals
 */
import type { ExecContext, PluginContext } from './core/tool.ts';
/** The approval service the composition may provide. */
export interface ApprovalService {
    request?(request: {
        readonly agent: unknown;
        readonly toolName: string;
        readonly callId: unknown;
        readonly reason: string;
        readonly signal?: AbortSignal;
    }): Promise<string>;
    overrideOf?(session: unknown): 'ask' | 'never' | undefined;
    readonly config?: {
        readonly policy?: 'ask' | 'never';
    };
}
/**
 * Report whether this session can request per-operation approval.
 *
 * @param ctx - Plugin context that may provide the approval service.
 * @param exec - Calling context carrying the agent.
 * @returns The status fields the tool shows the reader.
 */
export declare function approvalStatus(ctx: PluginContext, exec?: ExecContext): Record<string, unknown>;
/**
 * Refuse when approval cannot be requested at all.
 *
 * @param ctx - Plugin context.
 * @param exec - Calling context.
 */
export declare function ensureApprovalReady(ctx: PluginContext, exec?: ExecContext): void;
/**
 * Ask for approval of one exact operation and refuse unless it is granted once.
 *
 * @param ctx - Plugin context.
 * @param exec - Calling context.
 * @param toolName - Tool asking, recorded with the request.
 * @param reason - Exact operation the human is approving.
 */
export declare function requireHumanApproval(ctx: PluginContext, exec: ExecContext | undefined, toolName: string, reason: string): Promise<void>;

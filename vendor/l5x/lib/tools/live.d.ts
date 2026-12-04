/**
 * SDK-free EtherNet/IP surface: reads, identity, discovery and the two
 * approval-gated writes.
 *
 * Reads never change the controller and need no approval. Writes do: a write is
 * refused unless the row's config allows writes AND a human approves that exact
 * operation, and its result is the value read back over CIP, not an assumption.
 *
 * @module dsh-engineering-l5x/tools/live
 */
import type { PluginContext, ToolDefinition } from '../core/tool.ts';
import type { ProjectSession } from '../session.ts';
import { type DirectPolling } from '../engine/direct-polling.ts';
import { type CipTransactions } from '../engine/cip-transaction.ts';
/** Extra capabilities the live entry mounts beside polling. */
export interface LiveExtensions {
    readonly transactions: CipTransactions;
    /** Writes are refused unless the row config enables them. */
    readonly allowWrites: boolean;
    /** Largest accepted batch read. */
    readonly maxBatchTags: number;
}
/**
 * The live tools.
 *
 * @param session - Project handles for the calling chat.
 * @param polling - The polling engine and its configuration.
 * @param ctx - Plugin context that may provide the job and approval services.
 * @param extensions - One-shot transactions and the write switch.
 * @returns Tool definitions in registration order.
 */
export declare function liveTools(session: ProjectSession, polling: DirectPolling, ctx: PluginContext, extensions: LiveExtensions): readonly ToolDefinition[];

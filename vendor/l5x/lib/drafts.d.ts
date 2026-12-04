/**
 * Drafts: one accumulated edit list per project per chat.
 *
 * The model adds one operation at a time, sees the count grow, then validates
 * and applies. Nothing here writes a file; preparation and application belong
 * to the tools, so an abandoned draft leaves no residue.
 *
 * @module dsh-engineering-l5x/drafts
 */
import type { ExecContext } from './core/tool.ts';
/** One version-1 change-set operation, as the engine accepts it. */
export interface DraftOperation {
    readonly operation: string;
    readonly [field: string]: unknown;
}
/** One accumulated draft. */
export interface Draft {
    /** Stable handle returned to the caller. */
    readonly id: string;
    /** Project handle this draft applies to. */
    readonly projectId: string;
    /** Operations in the order they were added. */
    readonly operations: readonly DraftOperation[];
    /** ISO timestamp of the first operation. */
    readonly createdAt: string;
}
/** Drafts, scoped to the chat that created them. */
export declare class DraftStore {
    private readonly chats;
    private readonly detached;
    /**
     * The draft for one project in this chat, created on first use.
     *
     * @param exec - Calling context; its chat selects the draft set.
     * @param projectId - Project handle the draft edits.
     * @returns The accumulated draft.
     */
    forProject(exec: ExecContext | undefined, projectId: string): Draft;
    /**
     * The draft for one project when one already exists, without creating it.
     *
     * @param exec - Calling context; its chat selects the draft set.
     * @param projectId - Project handle the draft edits.
     * @returns The accumulated draft, or undefined when nothing is staged yet.
     */
    existing(exec: ExecContext | undefined, projectId: string): Draft | undefined;
    /**
     * Append one operation to a project's draft.
     *
     * @param exec - Calling context.
     * @param projectId - Project handle the draft edits.
     * @param operation - Operation to append.
     * @param maxOperations - Inclusive operation cap for one draft.
     * @returns The updated draft.
     */
    append(exec: ExecContext | undefined, projectId: string, operation: DraftOperation, maxOperations: number): Draft;
    /**
     * Resolve one draft by handle.
     *
     * @param exec - Calling context.
     * @param id - Draft handle; empty selects the chat's only draft.
     * @returns The draft.
     */
    get(exec: ExecContext | undefined, id: string | undefined): Draft;
    /**
     * Remove one operation from a draft, keeping the rest.
     *
     * A draft is append-only by design, so a wrong rung used to mean abandoning
     * every staged edit. Listing the operations first makes the index verifiable,
     * so this can drop exactly one of them.
     *
     * @param exec - Calling context.
     * @param id - Draft handle.
     * @param index - Zero-based position as `l5x_draft_list` reports it.
     * @returns The updated draft.
     */
    removeAt(exec: ExecContext | undefined, id: string, index: number): Draft;
    /**
     * Remove one draft that has been applied or abandoned.
     *
     * @param exec - Calling context.
     * @param id - Draft handle.
     * @returns True when a draft was removed.
     */
    discard(exec: ExecContext | undefined, id: string): boolean;
    /**
     * Remove one draft after it is applied.
     *
     * @param exec - Calling context.
     * @param id - Draft handle.
     */
    remove(exec: ExecContext | undefined, id: string): void;
    /** The draft map for one calling chat. */
    private chatsOf;
}

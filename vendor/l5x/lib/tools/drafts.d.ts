/**
 * The draft family: one operation per call, accumulated, validated, applied.
 *
 * Replaces a single tool that took a JSON string of every operation. Each tool
 * here is flat, names its own intent, and returns the growing operation count,
 * so a small model can see the draft take shape without holding a nested
 * document in its head.
 *
 * @module dsh-engineering-l5x/tools/drafts
 */
import type { ToolDefinition } from '../core/tool.ts';
import type { ProjectSession } from '../session.ts';
import type { DraftStore } from '../drafts.ts';
export declare function draftTools(session: ProjectSession, drafts: DraftStore, maxOperations: number, maxFileBytes: number): readonly ToolDefinition[];

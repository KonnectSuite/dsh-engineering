/**
 * The FTView editing tools: stage, validate, apply.
 *
 * One operation per call, accumulated per chat and export, validated against a
 * re-parsed copy, then written to a new export folder. The source is never
 * modified.
 *
 * @module dsh-engineering-ftview/edit/tools
 */
import { type FsService, type ToolDefinition, type SandboxPolicyResolver } from '../core.ts';
import type { ViewSession } from '../session.ts';
import type { EditDrafts } from './drafts.ts';
import type { EditOperation } from './operations.ts';
export declare function editTools(session: ViewSession, drafts: EditDrafts, fs: FsService, maxOperations: number, profileOf?: (id: string) => unknown, policy?: SandboxPolicyResolver): readonly ToolDefinition[];
/** A helper kept for callers that want the operation count type. */
export type { EditOperation };

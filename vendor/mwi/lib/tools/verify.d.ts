/**
 * The verify row: compile, diagnostics and saved-source verification.
 *
 * Every tool here requires the open project to be a proven stage; the runtime
 * refuses a workspace original.
 *
 * @module dsh-engineering-mwi/tools/verify
 */
import { MwiHostAdapter } from '../core/host.ts';
import { type ToolDefinition } from '../core/tool.ts';
import type { SessionRuntime } from '../session/service.ts';
/** How the tools reach a workspace runtime; injectable for tests. */
export type VerifyRuntimeFactory = (workspace: string) => SessionRuntime;
/**
 * The verify tools.
 *
 * @param runtimeOf - Workspace runtime factory; defaults to the PowerShell bridge.
 * @param adapter - Host capability adapter; defaults to the real installation probe.
 * @returns Tool definitions in registration order.
 */
export declare function verifyTools(runtimeOf?: VerifyRuntimeFactory, adapter?: MwiHostAdapter): readonly ToolDefinition[];

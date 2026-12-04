/**
 * The session row: find, stage, open and close the project; report IDE state.
 *
 * An IDE that is not running is a state, not a failure: the tools report it and
 * point at the start tool. Every mutation that touches the IDE names the consent
 * it needs in its parameters.
 *
 * @module dsh-engineering-mwi/tools/session
 */
import { type MwiProbe } from '../core/host.ts';
import { type ToolDefinition } from '../core/tool.ts';
import { type SessionRuntime } from '../session/service.ts';
/** How the tools reach a workspace runtime; injectable for tests. */
export type RuntimeFactory = (workspace: string) => SessionRuntime;
/**
 * The session tools.
 *
 * @param runtimeOf - Workspace runtime factory; defaults to the PowerShell bridge.
 * @param probeOf - Host probe factory; defaults to the real installation probe.
 * @returns Tool definitions in registration order.
 */
export declare function sessionTools(runtimeOf?: RuntimeFactory, probeOf?: () => MwiProbe): readonly ToolDefinition[];

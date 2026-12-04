/**
 * The ten read-only `slc500_` tools.
 *
 * Every tool is offline: it reads a file the operator points at (a text export,
 * a documentation export, or a redacted automation transcript) and never writes,
 * starts a vendor application, or reaches the network. The one boundary that
 * would need the vendor application — the automation server — is proved by a
 * transcript fixture, so a missing transcript reports `NOT_LICENSED` /
 * `SOURCE_NOT_INSTALLED` instead of a guessed answer.
 *
 * @module dsh-engineering-slc/tools
 */
import { type FsService, type PluginContext, type ToolDefinition } from '../core/tool.ts';
/** Build the tool definitions for the host registry. */
export declare function slc500Tools(fs: FsService, _sandboxPolicy?: unknown): ToolDefinition[];
/** Register the ten tools on a plugin context. */
export declare function registerSlc500Tools(ctx: PluginContext): void;

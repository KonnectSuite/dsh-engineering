/**
 * The six read-only tools for `.PC5` text exports.
 *
 * Every tool here reads one local text export, parses it with the engine in
 * `../engine/pc5-text.ts`, and returns a deterministic answer in the row's envelope
 * shape: a summary, a data object, suggested next tools, and a coverage block. They
 * never write and never need RSLogix 5 installed.
 *
 * The failure envelope mirrors the binary readers: `{ error: { code, message, fix,
 * candidates } }`, with fixes written to be actionable.
 *
 * @module dsh-engineering-plc5/tools/pc5-text
 */
import { type FsService, type SandboxPolicyResolver, type ToolDefinition } from '../core/tool.ts';
/**
 * Build the six text-export tools.
 *
 * @param fs - The host filesystem service; the tools only read.
 * @param _policy - Accepted for symmetry with the binary tools; no write is ever made.
 * @returns The six definitions, in review order.
 */
export declare function pc5TextTools(fs: FsService, _policy?: SandboxPolicyResolver): readonly ToolDefinition[];

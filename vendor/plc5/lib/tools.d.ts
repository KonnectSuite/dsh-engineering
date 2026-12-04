/**
 * The RSLogix 5 (PLC-5) tools: open a `.RSP` project headlessly, read its
 * ladder in neutral text, search it, census the I/O footprint it references,
 * list the configured chassis, read the data-file table, and name the
 * processor.
 *
 * They are deliberately thin readers. Every one of them opens the project
 * hidden through the RSLogix 5 automation server and quits with the
 * do-not-save flag; none writes a file, none contacts a controller, and the
 * container reader answers from the file itself when RSLogix 5 is not on the
 * machine.
 *
 * @module dsh-engineering-plc5/tools
 */
import { type FsService, type SandboxPolicyResolver, type ToolDefinition } from './core/tool.ts';
/**
 * The RSLogix 5 tool set.
 *
 * @param fs - the filesystem service from the composition.
 * @param _sandboxPolicy - accepted for interface parity; these tools write nothing.
 * @returns the eight tool definitions.
 */
export declare function plc5Tools(fs: FsService, _sandboxPolicy?: SandboxPolicyResolver): readonly ToolDefinition[];

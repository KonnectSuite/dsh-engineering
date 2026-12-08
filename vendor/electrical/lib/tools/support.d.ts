/**
 * Shared plumbing for the twenty-two tools: row configuration, the MCP
 * connection a call opens, host-state reads, and the text extraction that turns
 * an editor reply into something a parser can use.
 *
 * @module dsh-engineering-electrical/tools/support
 */
import { McpClient, type McpConfig } from '../mcp.ts';
/** The row configuration the entry hands over. */
export interface RowConfig {
    readonly exe?: string;
    readonly args?: readonly string[];
    readonly workFolder?: string;
    readonly managed?: boolean;
    readonly timeoutMs?: number;
    readonly allowLaunch?: boolean;
    readonly cad?: boolean;
}
/** The open document, as `ocs_read state` reports it. */
export interface HostState {
    readonly documentId?: number;
    readonly revision?: number;
    readonly geometryRevision?: number;
    readonly sessionId?: string;
    readonly documents: ReadonlyArray<{
        id?: number;
        title?: string;
        path?: string;
        dirty?: boolean;
    }>;
    readonly command?: {
        name?: string;
        accepts?: readonly string[];
        options?: readonly string[];
    };
    readonly raw: unknown;
}
/** One command result. */
export interface RunResult {
    readonly text: string;
    readonly blockedBy?: string;
    readonly unconsumed?: string;
    readonly raw: unknown;
}
/** Build the MCP configuration for one call, including managed mode. */
export declare function mcpFrom(config: RowConfig, args: Readonly<Record<string, unknown>>): {
    config: McpConfig;
    managed: boolean;
    workFolder?: string;
};
/** Run one MCP call against the editor and close the connection. */
export declare function withClient<T>(config: RowConfig, args: Readonly<Record<string, unknown>>, run: (client: McpClient, managed: boolean, workFolder?: string) => Promise<T>): Promise<T>;
/** Read the editor state once per call. */
export declare function readState(client: McpClient): Promise<HostState>;
/** Extract readable text from an editor value, whatever shape it arrived in. */
export declare function textOf(value: unknown): string;
/** The request body `ocs_execute` carries, with the id the editor requires. */
export declare function executeBody(op: string, fields: Readonly<Record<string, unknown>>, documentId?: number, revision?: number): Record<string, unknown>;
/** Run one `ocs_execute` operation. */
export declare function execute(client: McpClient, op: string, fields: Readonly<Record<string, unknown>>, documentId?: number, revision?: number): Promise<unknown>;
/** Run one typed command line. */
export declare function runCommand(client: McpClient, command: string, documentId?: number): Promise<RunResult>;
/** The plugin id the contract names. */
export declare const PLUGIN_ID = "com.ecad.electrical";
/** Call one plugin tool through `plugin_call`. */
export declare function pluginCall(client: McpClient, tool: string, args: Readonly<Record<string, unknown>>, documentId?: number): Promise<unknown>;
/** Read the plugin command manifest, if the host exposes it. */
export declare function readCommandIds(client: McpClient): Promise<string[]>;
/** Read the plugin list and find this plugin's entry. */
export declare function readPlugin(client: McpClient): Promise<Record<string, unknown> | undefined>;
/** Resolve the workspace directory a call may write into. */
export declare function artifactDir(config: RowConfig, workFolder: string | undefined, exec?: {
    cwd?: string;
}): string;
/** Refuse a path that leaves the managed work folder. */
export declare function insideWorkFolder(path: string, workFolder: string | undefined): string;
/** A stable, filesystem-safe file stem from a caller-supplied name. */
export declare function fileStem(name: string): string;
/** Join a directory and file name, keeping the platform separator. */
export declare function inDir(directory: string, name: string): string;
/** Normalise an array of numbers into a point pair. */
export declare function pair(value: unknown, name: string): [number, number];
/** Split a PATH-style list; used by discovery messages. */
export declare function pathList(value: string | undefined): string[];

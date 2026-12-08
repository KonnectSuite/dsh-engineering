/**
 * The OpenCAD Studio MCP client this row owns.
 *
 * `OpenCADStudio.exe --mcp` speaks JSON-RPC 2.0 over stdio: `initialize`, then
 * `tools/call` for one of the host's `ocs_*` tools. The row spawns one process
 * per call (or one per multi-step call), which keeps no stale session and no
 * orphan child. It never installs or bundles the editor; a missing executable is
 * a named refusal with the paths that were tried.
 *
 * The client deliberately does not use the harness's MCP registry: this row must
 * work identically whether or not the profile also mounts an `opencadstudio`
 * MCP entry, and it needs deterministic timeouts and error mapping.
 *
 * @module dsh-engineering-electrical/mcp
 */
/** How the editor is reached. */
export interface McpConfig {
    /** Absolute path to the editor executable. Empty means discover. */
    readonly exe?: string;
    /** Arguments; `--mcp` by default. */
    readonly args?: readonly string[];
    /** Extra environment variables (managed mode uses these). */
    readonly env?: Readonly<Record<string, string>>;
    /** Per-request timeout in milliseconds. */
    readonly timeoutMs?: number;
    /** Working directory for the child. */
    readonly cwd?: string;
    /** Values reported by `ecad_status` when discovery is inspected. */
    readonly allowLaunch?: boolean;
}
/** The result of one `tools/call`. */
export interface McpResult {
    /** The structured value when the tool returned one, else the parsed text. */
    readonly value: unknown;
    /** The text content blocks joined. */
    readonly text: string;
    /** True when the host reported `isError`. */
    readonly isError: boolean;
    /** The raw content blocks, so a capture can reach its image bytes. */
    readonly blocks: ReadonlyArray<{
        readonly type?: string;
        readonly text?: string;
        readonly data?: string;
        readonly mimeType?: string;
    }>;
}
/**
 * Find the editor executable.
 *
 * Order: explicit `exe`, `OCS_EXE`, the standard install folder, then PATH.
 * @param config - the row configuration.
 * @returns the path and the candidates that were tried.
 */
export declare function discoverEditor(config: McpConfig): {
    exe: string | undefined;
    tried: string[];
};
/** The JSON-RPC client. */
export declare class McpClient {
    private readonly child;
    private nextId;
    private readonly pending;
    private buffer;
    private closed;
    private readonly timeoutMs;
    private constructor();
    /**
     * Start the editor's MCP server and complete the handshake.
     * @param config - how to reach the editor.
     */
    static open(config?: McpConfig): Promise<McpClient>;
    /** Send one request and resolve with its result. */
    private request;
    /** Send one notification (no answer expected). */
    private notify;
    /** Write one JSON line, mapping a dead pipe to a named refusal. */
    private write;
    /** Consume stdout chunks and answer pending requests. */
    private receive;
    /** Handle one JSON-RPC line. */
    private handleLine;
    /** Reject every pending request. */
    private failAll;
    /**
     * Call one host tool and unwrap its result.
     *
     * `structuredContent` wins when present; otherwise the text blocks are joined
     * and parsed as JSON when they hold an object, so both `ocs_read` (JSON text)
     * and `ocs_capture` (image + text) answer sensibly.
     */
    call(name: string, args?: Readonly<Record<string, unknown>>): Promise<McpResult>;
    /** Call a tool and turn `isError` into a refusal. */
    callOk(name: string, args?: Readonly<Record<string, unknown>>): Promise<McpResult>;
    /** Close the child and release pending requests. */
    close(): Promise<void>;
}
/** Run one call against a fresh connection and always close it. */
export declare function withEditor<T>(config: McpConfig, run: (client: McpClient) => Promise<T>): Promise<T>;

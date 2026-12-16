/**
 * Shared result, error and parameter conventions for the engineering bundle.
 *
 * Every tool answers with `summary`, `data`, `next` and `coverage`, and every
 * parameter is described at the point of declaration. Failures carry a stable
 * code, a message in the reader's terms, and the fix that unblocks the caller.
 *
 * @module dsh-engineering-ftview/core
 */
/** How completely an answer covers the request. */
export interface Coverage {
    readonly complete: boolean;
    readonly unverified: readonly string[];
}
/** One suggested follow-up call. */
export interface NextStep {
    readonly tool: string;
    readonly args?: Readonly<Record<string, unknown>>;
    readonly why: string;
}
/** The success document every tool returns. */
export interface Success {
    readonly summary: string;
    readonly data: unknown;
    readonly next: readonly NextStep[];
    readonly coverage: Coverage;
}
/** A failure the caller can usually repair. */
export declare class EngineeringError extends Error {
    readonly code: string;
    readonly fix: string;
    readonly candidates: readonly string[];
    /**
     * @param code - Stable identifier for tests and logs.
     * @param message - What failed, in the reader's terms.
     * @param fix - The next call or check.
     * @param candidates - Known names the caller probably meant.
     */
    constructor(code: string, message: string, fix: string, candidates?: readonly string[]);
}
/**
 * Convert any thrown value into the error envelope.
 *
 * @param error - The thrown value.
 * @returns The envelope the tool registry reports.
 */
export declare function errorEnvelope(error: unknown): {
    error: {
        code: string;
        message: string;
        fix: string;
        candidates: readonly string[];
    };
};
/** Build one success document. */
export declare function success(summary: string, data: unknown, next: readonly NextStep[], coverage: Coverage): Success;
/** One JSON Schema property, always described. */
export interface ParameterSchema {
    readonly type: 'string' | 'integer' | 'number' | 'boolean' | 'array' | 'object';
    readonly description: string;
    readonly enum?: readonly string[];
    readonly items?: ParameterSchema;
    readonly default?: unknown;
    readonly minimum?: number;
    readonly maximum?: number;
    readonly minItems?: number;
    readonly maxItems?: number;
    readonly properties?: Readonly<Record<string, ParameterSchema>>;
    readonly required?: readonly string[];
    readonly additionalProperties?: boolean;
}
/** A described string parameter. */
export declare function string(description: string, extra?: Partial<ParameterSchema>): ParameterSchema;
/** A described integer parameter with an optional range. */
export declare function integer(description: string, extra?: Partial<ParameterSchema>): ParameterSchema;
/** A described enum parameter. */
export declare function choice(description: string, values: readonly string[], extra?: Partial<ParameterSchema>): ParameterSchema;
/** One object element of an array parameter. */
export declare function objectItem(description: string, properties: Readonly<Record<string, ParameterSchema>>, required?: readonly string[]): ParameterSchema;
/** An array of one parameter type. */
export declare function list(description: string, items: ParameterSchema, extra?: Partial<ParameterSchema>): ParameterSchema;
/** The `parameters` object of one tool. */
export interface Parameters {
    readonly type: 'object';
    readonly properties: Readonly<Record<string, ParameterSchema>>;
    readonly required: readonly string[];
    readonly additionalProperties: false;
}
/**
 * Build a parameter object.
 *
 * @param properties - Named parameters, each already described.
 * @param required - Names the caller must supply.
 * @returns The schema a tool definition declares.
 */
export declare function object(properties: Readonly<Record<string, ParameterSchema>>, required?: readonly string[]): Parameters;
/** One directory entry the filesystem provider reports. */
export interface DirEntry {
    readonly name: string;
    readonly type: string;
}
/** The filesystem operations this package uses. */
export interface FsService {
    resolve(path: string, options?: {
        readonly signal?: AbortSignal;
        readonly cwd?: string;
    }): Promise<string>;
    stat(path: string, signal?: AbortSignal): Promise<{
        readonly type: string;
    } | undefined>;
    readBytes(path: string, signal: AbortSignal | undefined, maxBytes?: number): Promise<Uint8Array>;
    listDir?(path: string, signal?: AbortSignal): Promise<readonly DirEntry[]>;
    writeText?(path: string, text: string, options?: {
        readonly kind?: 'createIfAbsent' | 'overwrite';
    }, signal?: AbortSignal, sandboxPolicy?: unknown): Promise<void>;
    writeBytes?(path: string, bytes: Uint8Array, options?: {
        readonly kind?: 'createIfAbsent' | 'overwrite';
    }, signal?: AbortSignal, sandboxPolicy?: unknown): Promise<void>;
}
/** A path resolved by the harness filesystem into its backend identity. */
export interface FsTarget {
    /** Opaque key for stale guards and target lookup. */
    readonly targetKey: unknown;
    /** Path for model- and UI-facing output. */
    readonly displayPath: string;
}
/**
 * The path string for a resolved target.
 *
 * The host may resolve to an {@link FsTarget} rather than a string. Interpolating
 * that object yields `[object Object]`, which then fails the sandbox and writes
 * nothing, so every composed child path goes through this function.
 *
 * @param target - A resolved target or a plain path.
 * @returns The path to address the target or its children by.
 */
export declare function targetPath(target: FsTarget | string): string;
/**
 * Resolve one writer path argument the way every ftview writer must.
 *
 * A relative path resolves against the call's working directory when the host
 * provides one; a bare `resolve()` would use the server process cwd, which is
 * not the session workspace, and the write would land beside the host instead
 * of beside the session. When no working directory is provided a relative path
 * cannot be placed at all, so it is refused rather than guessed.
 *
 * @param requested - The path the caller passed.
 * @param cwd - The call's working directory, when the host provides one.
 * @param what - The argument name, for the refusal message.
 * @returns The absolute path the writer must use.
 */
export declare function resolveForSession(requested: string, cwd: string | undefined, what: string): string;
/** The harness filesystem as it is actually provided: operations take resolved targets. */
export interface RawFsService {
    resolve(path: string, options?: {
        readonly signal?: AbortSignal;
        readonly cwd?: string;
    }): Promise<FsTarget | string>;
    stat(target: FsTarget | string, signal?: AbortSignal): Promise<{
        readonly type: string;
    } | undefined>;
    readBytes(target: FsTarget | string, signal: AbortSignal | undefined, maxBytes?: number): Promise<Uint8Array>;
    listDir?(target: FsTarget | string, signal?: AbortSignal): Promise<readonly DirEntry[]>;
    writeText?(target: FsTarget | string, text: string, options?: {
        readonly kind?: 'createIfAbsent' | 'overwrite';
    }, signal?: AbortSignal, sandboxPolicy?: unknown): Promise<void>;
    writeBytes?(target: FsTarget | string, bytes: Uint8Array, options?: {
        readonly kind?: 'createIfAbsent' | 'overwrite';
    }, signal?: AbortSignal, sandboxPolicy?: unknown): Promise<void>;
}
/**
 * Present the harness filesystem with string paths.
 *
 * The model, edits and discovery compose paths (`${root}/${file}`); the harness
 * service takes opaque targets. This adapter resolves each path before calling
 * the service and returns display strings, so path composition stays readable.
 * A provider that already returns strings, such as a test double, passes through.
 *
 * @param service - The harness filesystem service.
 * @returns The same operations addressed by path strings.
 */
export declare function stringFs(service: RawFsService): FsService;
/** The tool registry the plugin registers into. */
export interface ToolRegistry {
    register(definition: ToolDefinition): void;
}
/** The services a composition must provide before this plugin loads. */
export interface PluginContext {
    readonly tools: ToolRegistry;
    readonly fs: RawFsService;
    provide?(name: string, value: unknown): void;
    get?(name: string): unknown;
}
/** The context a tool body receives. */
export interface ExecContext {
    readonly signal?: AbortSignal;
    readonly cwd?: string;
    readonly chat?: object;
    /** The calling agent; its session carries the sandbox policy of this call. */
    readonly agent?: unknown;
}
/**
 * The host's per-session sandbox policy service.
 *
 * A confining provider decides whether a mutation is allowed from the policy
 * stamped on THAT call. Omitted, it falls back to the deployment default
 * (workspace-write), which refuses a write in a session whose mode is wider.
 */
export interface SandboxPolicyResolver {
    resolve(options: {
        readonly session?: unknown;
    }): unknown;
}
/** One text block the transcript renders. */
export interface TextBlock {
    readonly type: 'text';
    readonly text: string;
}
/** The output declaration every registered tool carries. */
export interface ToolOutput {
    readonly schema: {
        readonly type: 'object';
        readonly additionalProperties: boolean;
    };
    render(args: unknown, value: unknown): readonly TextBlock[];
}
/** One registered tool. */
export interface ToolDefinition {
    readonly name: string;
    readonly description: string;
    readonly parameters: Parameters;
    readonly output: ToolOutput;
    execute(args: Readonly<Record<string, unknown>>, exec: ExecContext): Promise<unknown>;
}
/** One tool body before the shared envelope and error handling are attached. */
export interface ToolSpec {
    readonly name: string;
    readonly description: string;
    readonly parameters: Parameters;
    run(args: Readonly<Record<string, unknown>>, exec: ExecContext): Promise<unknown>;
}
/**
 * Wrap one tool body in the shared envelope and error handling.
 *
 * @param spec - Tool identity and body.
 * @returns The definition the registry accepts.
 */
export declare function tool(spec: ToolSpec): ToolDefinition;
/** A required string argument. */
export declare function requiredString(args: Readonly<Record<string, unknown>>, name: string): string;
/** An optional string argument. */
export declare function optionalString(args: Readonly<Record<string, unknown>>, name: string): string | undefined;
/** An optional integer argument. */
export declare function optionalInteger(args: Readonly<Record<string, unknown>>, name: string): number | undefined;

/**
 * The tool and filesystem convention the ECAD row registers against.
 *
 * Declared locally, and structurally, so this package compiles without the host
 * packages at build time while matching what the Cordis tool registry and the
 * filesystem provider expose at runtime. Every tool answers with `summary`,
 * `data`, `next` and `coverage`; a failure carries `{ code, message, fix }` and
 * never escapes as a thrown value.
 *
 * @module dsh-engineering-ecad/core
 */
/** How completely an answer covers the request. */
export interface Coverage {
    /** False when the answer was capped, truncated or approximated. */
    readonly complete: boolean;
    /** What the answer could not establish. */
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
    /** Stable identifier for tests and logs. */
    readonly code: string;
    /** The next call or check that unblocks the caller. */
    readonly fix: string;
    /** Known names the caller probably meant. */
    readonly candidates: readonly string[];
    /**
     * @param code - stable failure class.
     * @param message - what failed, in the reader's terms.
     * @param fix - the next call or check.
     * @param candidates - names the caller probably meant.
     */
    constructor(code: string, message: string, fix: string, candidates?: readonly string[]);
}
/** The failure document a tool returns. */
export interface ErrorEnvelope {
    readonly error: {
        readonly code: string;
        readonly message: string;
        readonly fix: string;
        readonly candidates: readonly string[];
    };
}
/**
 * Convert any thrown value into the error envelope.
 *
 * The engine throws its own `EcadError`, which already carries `code`, `message`
 * and `fix`; it is recognised structurally so the two packages do not need to
 * share a class.
 *
 * @param error - the thrown value.
 * @returns the envelope the tool returns.
 */
export declare function errorEnvelope(error: unknown): ErrorEnvelope;
/** Build one success document. */
export declare function success(summary: string, data: unknown, next?: readonly NextStep[], coverage?: Coverage): Success;
/**
 * Drop the one value the host will not carry.
 *
 * Tool answers cross the host as lossless JSON, which refuses a document that
 * holds `undefined` anywhere — the whole call fails, not just the field. An
 * optional member that has nothing to say is therefore removed rather than
 * present and empty.
 *
 * @param value - the document about to be returned.
 * @returns the same document, with `undefined` members removed and array holes replaced by `null`.
 */
export declare function lossless<T>(value: T): T;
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
/** A described number parameter. */
export declare function number(description: string, extra?: Partial<ParameterSchema>): ParameterSchema;
/** A described boolean parameter. */
export declare function boolean(description: string, extra?: Partial<ParameterSchema>): ParameterSchema;
/** A described enum parameter. */
export declare function choice(description: string, values: readonly string[], extra?: Partial<ParameterSchema>): ParameterSchema;
/** An array of one parameter type. */
export declare function list(description: string, items: ParameterSchema, extra?: Partial<ParameterSchema>): ParameterSchema;
/** One object element of an array parameter. */
export declare function objectItem(description: string, properties: Readonly<Record<string, ParameterSchema>>, required?: readonly string[], open?: boolean): ParameterSchema;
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
 * @param properties - named parameters, each already described.
 * @param required - names the caller must supply.
 * @returns the schema a tool definition declares.
 */
export declare function object(properties: Readonly<Record<string, ParameterSchema>>, required?: readonly string[]): Parameters;
/** One direct child of a directory. */
export interface DirEntry {
    readonly name: string;
    readonly type: string;
    /** Resolved child target when the provider reports it. */
    readonly target?: FsTarget;
    readonly size?: number;
}
/** A path resolved by the harness filesystem into its backend identity. */
export interface FsTarget {
    /** Opaque key for stale guards and target lookup. */
    readonly targetKey: unknown;
    /** Path for model- and UI-facing output. */
    readonly displayPath: string;
}
/** Where a write is allowed to run: the per-call mode and workspace root. */
export type SandboxPolicy = unknown;
/** A write guard: create a missing file, or replace a file at a known version. */
export type FsWriteIntent = {
    readonly kind: 'createIfAbsent';
} | {
    readonly kind: 'replaceIfVersion';
    readonly version: unknown;
};
/** Metadata about one target. */
export interface FsInfo {
    readonly type: string;
    readonly size?: number;
}
/** The filesystem operations this package uses, addressed by resolved targets. */
export interface FsService {
    resolve(path: string, options?: {
        readonly cwd?: string;
        readonly signal?: AbortSignal;
    }): Promise<FsTarget>;
    stat(target: FsTarget, signal?: AbortSignal): Promise<FsInfo | undefined>;
    readBytes(target: FsTarget, signal: AbortSignal | undefined, maxBytes: number): Promise<Uint8Array>;
    listDir?(target: FsTarget, signal?: AbortSignal): Promise<readonly DirEntry[]>;
    writeText?(target: FsTarget, text: string, expected?: FsWriteIntent, signal?: AbortSignal, sandboxPolicy?: SandboxPolicy): Promise<unknown>;
    writeBytes?(target: FsTarget, bytes: Uint8Array, expected?: FsWriteIntent, signal?: AbortSignal, sandboxPolicy?: SandboxPolicy): Promise<unknown>;
    deleteFile?(target: FsTarget, expected?: {
        readonly version: unknown;
    }, signal?: AbortSignal, sandboxPolicy?: SandboxPolicy): Promise<unknown>;
}
/** The filesystem as the harness may provide it: some hosts and test doubles resolve to a string. */
export interface RawFsService {
    resolve(path: string, options?: {
        readonly cwd?: string;
        readonly signal?: AbortSignal;
    }): Promise<FsTarget | string>;
    stat(target: FsTarget | string, signal?: AbortSignal): Promise<FsInfo | undefined>;
    readBytes(target: FsTarget | string, signal: AbortSignal | undefined, maxBytes: number): Promise<Uint8Array>;
    listDir?(target: FsTarget | string, signal?: AbortSignal): Promise<readonly DirEntry[]>;
    writeText?(target: FsTarget | string, text: string, expected?: FsWriteIntent, signal?: AbortSignal, sandboxPolicy?: SandboxPolicy): Promise<unknown>;
    writeBytes?(target: FsTarget | string, bytes: Uint8Array, expected?: FsWriteIntent, signal?: AbortSignal, sandboxPolicy?: SandboxPolicy): Promise<unknown>;
    deleteFile?(target: FsTarget | string, expected?: {
        readonly version: unknown;
    }, signal?: AbortSignal, sandboxPolicy?: SandboxPolicy): Promise<unknown>;
}
/**
 * Normalise a filesystem that may resolve to a string into one that always
 * resolves to a target, so path composition and cache keys are the same shape in
 * a host and in a test.
 *
 * @param service - the filesystem the composition provides.
 * @returns the same operations addressed by {@link FsTarget}.
 */
export declare function asFsService(service: RawFsService): FsService;
/**
 * Resolve one path through a filesystem without reading it.
 *
 * @param fs - the filesystem.
 * @param path - caller-supplied path.
 * @param cwd - workspace root.
 * @param signal - cancellation.
 * @returns the resolved target.
 */
export declare function resolveTarget(fs: FsService, path: string, cwd: string | undefined, signal: AbortSignal | undefined): Promise<FsTarget>;
/** The tool registry the plugin registers into. */
export interface ToolRegistry {
    register(definition: ToolDefinition): unknown;
    /**
     * Optional read face of the host registry. `ecad_capabilities` uses it to report
     * which AryaCAD bridge tools are live in this composition; the host declares
     * `definitions(scope?, toolSet?)` and both arguments are optional.
     */
    definitions?(scope?: unknown, toolSet?: unknown): readonly {
        readonly name: string;
    }[];
}
/** The host's per-session sandbox policy service. */
export interface SandboxPolicyResolver {
    resolve(options: {
        readonly session?: unknown;
    }): unknown;
}
/** One content block the transcript renders. */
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
/** The execution context a tool body receives. */
export interface ExecContext {
    /** Cancellation for this call. */
    readonly signal?: AbortSignal;
    /** Workspace root of the calling session. */
    readonly cwd?: string;
    /** The calling chat; handles belong to it. */
    readonly chat?: object;
    /** The calling agent; its session carries the sandbox policy of this call. */
    readonly agent?: unknown;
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
 * @param spec - tool identity and body.
 * @returns the definition the registry accepts.
 */
export declare function tool(spec: ToolSpec): ToolDefinition;
/** A required string argument. */
export declare function requiredString(args: Readonly<Record<string, unknown>>, name: string): string;
/** An optional string argument. */
export declare function optionalString(args: Readonly<Record<string, unknown>>, name: string): string | undefined;
/** An optional integer argument. */
export declare function optionalInteger(args: Readonly<Record<string, unknown>>, name: string): number | undefined;
/** An optional finite number argument. */
export declare function optionalNumber(args: Readonly<Record<string, unknown>>, name: string): number | undefined;
/** An optional boolean argument. */
export declare function optionalBoolean(args: Readonly<Record<string, unknown>>, name: string, fallback?: boolean): boolean;
/** An optional array of non-empty strings. */
export declare function optionalStringList(args: Readonly<Record<string, unknown>>, name: string): string[] | undefined;
/** An optional array of objects, for staged operations. */
export declare function optionalObjectList(args: Readonly<Record<string, unknown>>, name: string): Array<Record<string, unknown>> | undefined;
/** The plugin context this package registers against. */
export interface PluginContext {
    readonly tools: ToolRegistry;
    readonly fs: RawFsService;
    /** Read a service another entry in the same composition provided. */
    get?(name: string): unknown;
    /** Provide a service other entries can consume. */
    provide?(name: string, value: unknown): void;
    /** Register a disposer that runs when this plugin is unmounted. */
    effect?(callback: () => unknown, label?: string): unknown;
    /** Optional logger for conditions that must not stop a mount. */
    logger?: {
        warn?(message: string): void;
    };
    /** Mount a sub-plugin. */
    plugin?(plugin: unknown): unknown;
}

/**
 * The tool contract shared by the Electrical Designer row.
 *
 * The shape mirrors the host's registry: a name, a description, a JSON-schema
 * parameter object, a declared output renderer and one `execute`. Every failure
 * is returned as the model-facing document (`{ error: { code, message, fix } }`)
 * so an expected refusal never looks like a plugin crash.
 *
 * @module dsh-engineering-electrical/core/tool
 */
/** One content block the registry renders for the model. */
export interface TextBlock {
    readonly type: 'text';
    readonly text: string;
}
/** The JSON-schema shape the registry accepts for tool parameters. */
export interface Parameters {
    readonly type: 'object';
    readonly properties: Readonly<Record<string, unknown>>;
    readonly required?: readonly string[];
    readonly additionalProperties?: boolean;
}
/** The canonical output declaration every tool must carry. */
export interface ToolOutput {
    readonly schema: {
        readonly type: 'object';
        readonly additionalProperties: boolean;
    };
    render(args: unknown, value: unknown): readonly TextBlock[];
}
/** The execution context a tool receives from the registry. */
export interface ToolExec {
    readonly signal?: AbortSignal;
    readonly cwd?: string;
    readonly chat?: object;
    readonly sessionId?: string;
    readonly agent?: unknown;
}
/** A registered tool. */
export interface ToolDefinition {
    readonly name: string;
    readonly description: string;
    readonly parameters: Parameters;
    readonly output: ToolOutput;
    execute(args: Readonly<Record<string, unknown>>, exec?: ToolExec): Promise<unknown>;
}
/** The registry service this row registers on. */
export interface ToolRegistry {
    register(definition: ToolDefinition, options?: {
        when?: (context: unknown) => boolean | Promise<boolean>;
    }): unknown;
}
/** The services a composition must provide before the row loads. */
export interface PluginContext {
    readonly tools: ToolRegistry;
    readonly logger?: {
        info?(message: string): void;
        warn?(message: string): void;
    };
    provide?(name: string, value: unknown): void;
    get?(name: string): unknown;
    on?(event: string, listener: (...args: unknown[]) => void): (() => void) | void;
    plugin?(part: unknown, config?: unknown): unknown;
}
/** Render one tool answer as pretty JSON. */
export declare function jsonText(_args: unknown, value: unknown): readonly TextBlock[];
/** Attach the output declaration; nothing else is shared because each tool's
 * failures are mapped by its own module. */
export declare function defineTool(spec: Omit<ToolDefinition, 'output'> & {
    output?: ToolOutput;
}): ToolDefinition;
/** Read one required non-empty string argument. */
export declare function requiredString(args: Readonly<Record<string, unknown>>, name: string): string;
/** Read one optional non-empty string argument. */
export declare function optionalString(args: Readonly<Record<string, unknown>>, name: string): string | undefined;
/** Read one finite number argument, with a fallback. */
export declare function numberArg(args: Readonly<Record<string, unknown>>, name: string, fallback: number): number;
/** Read one boolean argument, with a fallback. */
export declare function booleanArg(args: Readonly<Record<string, unknown>>, name: string, fallback: boolean): boolean;
/** Read one finite point pair. */
export declare function pointArg(args: Readonly<Record<string, unknown>>, name: string): {
    x: number;
    y: number;
};
/** A malformed argument, recoverable by the caller. */
export declare class ArgumentError extends Error {
    readonly argument: string;
    readonly code = "INVALID_ARGUMENT";
    readonly fix: string;
    constructor(argument: string, message: string);
}

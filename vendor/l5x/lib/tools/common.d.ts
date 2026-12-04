/**
 * Shared tool scaffolding: the envelope, the failure translation, and the
 * argument readers every tool uses.
 *
 * @module dsh-engineering-l5x/tools/common
 */
import { type Parameters } from '../core/params.ts';
import { type ExecContext, type ToolDefinition } from '../core/tool.ts';
/** What this surface cannot establish, stated once. */
export declare const COVERAGE: {
    readonly complete: false;
    readonly unverified: readonly ["FBD and SFC execution semantics", "dynamic indices", "runtime behavior", "external HMI, produced/consumed and driver consumers are not visible", "whether online logic matches the export"];
};
/** The handle every read can omit when one project is open. */
export declare const PROJECT_ID: import("../core/params.ts").ParameterSchema;
/** One tool body, before the shared envelope and error handling are attached. */
export interface ToolSpec {
    readonly name: string;
    readonly description: string;
    readonly parameters: Parameters;
    run(args: Readonly<Record<string, unknown>>, exec: ExecContext): Promise<unknown>;
}
/**
 * Attach the canonical output declaration and the failure envelope.
 *
 * @param spec - Tool name, description, parameters and body.
 * @returns A registerable tool definition.
 */
export declare function tool(spec: ToolSpec): ToolDefinition;
/** Whole-number argument with a default. */
export declare function integerArg(args: Readonly<Record<string, unknown>>, name: string, fallback: number): number;
/** A required string argument. */
export declare function requiredString(args: Readonly<Record<string, unknown>>, name: string): string;
/** A string argument, or undefined when absent or empty. */
export declare function optionalString(args: Readonly<Record<string, unknown>>, name: string): string | undefined;
/** An integer argument, or undefined when absent or not an integer. */
export declare function optionalInteger(args: Readonly<Record<string, unknown>>, name: string): number | undefined;
/** A number argument, or undefined when absent or not a finite number. */
export declare function optionalNumber(args: Readonly<Record<string, unknown>>, name: string): number | undefined;
/** The parameters object for a tool that takes no arguments but the project handle. */
export declare function projectOnly(): Parameters;

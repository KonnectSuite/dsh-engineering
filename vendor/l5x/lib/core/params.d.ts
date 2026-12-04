/**
 * Parameter schemas that always describe themselves.
 *
 * The port's first measured failure was 132 parameters with no description.
 * These helpers make an undescribed parameter impossible to write: the
 * description is a required argument, not an optional field.
 *
 * @module dsh-engineering-l5x/core/params
 */
/** One JSON Schema property, with the description that is mandatory here. */
export interface ParameterSchema {
    readonly type: 'string' | 'integer' | 'number' | 'boolean' | 'array' | 'object' | readonly ('string' | 'integer' | 'number' | 'boolean')[];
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
/** A string parameter. */
export declare function string(description: string, extra?: Partial<ParameterSchema>): ParameterSchema;
/** An integer parameter with an optional range. */
export declare function integer(description: string, extra?: Partial<ParameterSchema>): ParameterSchema;
/** A string parameter restricted to a known set. */
export declare function choice(description: string, values: readonly string[], extra?: Partial<ParameterSchema>): ParameterSchema;
/** A boolean-or-number parameter, for a value whose real type comes from the project. */
export declare function scalar(description: string, extra?: Partial<ParameterSchema>): ParameterSchema;
/** An array of one parameter type. */
export declare function list(description: string, items: ParameterSchema, extra?: Partial<ParameterSchema>): ParameterSchema;
/** One object element of an array parameter. */
export declare function objectItem(description: string, properties: Readonly<Record<string, ParameterSchema>>, required?: readonly string[]): ParameterSchema;
/** The `parameters` object of one tool. */
export interface Parameters {
    readonly type: 'object';
    readonly properties: Readonly<Record<string, ParameterSchema>>;
    readonly required: readonly string[];
    readonly additionalProperties: false;
}
/**
 * Build a tool's parameter object.
 *
 * @param properties - Named parameters, every one already described.
 * @param required - Names the caller must supply.
 * @returns The schema object a tool definition declares.
 */
export declare function object(properties: Readonly<Record<string, ParameterSchema>>, required?: readonly string[]): Parameters;

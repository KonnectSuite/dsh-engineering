/**
 * Parameter schemas that always describe themselves.
 *
 * MWI's legacy surface had inconsistent parameter descriptions; these helpers
 * make an undescribed parameter impossible to write, as in the other products.
 *
 * @module dsh-engineering-mwi/core/params
 */
/** One JSON Schema property, with the description that is mandatory here. */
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
/** A string parameter. */
export declare function string(description: string, extra?: Partial<ParameterSchema>): ParameterSchema;
/** An integer parameter with an optional range. */
export declare function integer(description: string, extra?: Partial<ParameterSchema>): ParameterSchema;
/** A boolean parameter. */
export declare function boolean(description: string, extra?: Partial<ParameterSchema>): ParameterSchema;
/** A string parameter restricted to a known set. */
export declare function choice(description: string, values: readonly string[], extra?: Partial<ParameterSchema>): ParameterSchema;
/** An array of one parameter type. */
export declare function list(description: string, items: ParameterSchema, extra?: Partial<ParameterSchema>): ParameterSchema;
/** A fixed-property object parameter. */
export declare function record(description: string, properties: Readonly<Record<string, ParameterSchema>>, required?: readonly string[]): ParameterSchema;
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
 * @param properties - Named parameters, each carrying its description.
 * @param required - Names the caller must pass.
 * @returns The open-object parameter schema.
 */
export declare function object(properties: Readonly<Record<string, ParameterSchema>>, required?: readonly string[]): Parameters;

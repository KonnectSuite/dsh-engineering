/**
 * Parameter schemas that always describe themselves.
 *
 * The port's first measured failure was 132 parameters with no description.
 * These helpers make an undescribed parameter impossible to write: the
 * description is a required argument, not an optional field.
 *
 * @module dsh-engineering-l5x/core/params
 */
/** A string parameter. */
export function string(description, extra = {}) {
    return { type: 'string', description, ...extra };
}
/** An integer parameter with an optional range. */
export function integer(description, extra = {}) {
    return { type: 'integer', description, ...extra };
}
/** A string parameter restricted to a known set. */
export function choice(description, values, extra = {}) {
    return { type: 'string', description, enum: values, ...extra };
}
/** A boolean-or-number parameter, for a value whose real type comes from the project. */
export function scalar(description, extra = {}) {
    return { type: ['boolean', 'number'], description, ...extra };
}
/** An array of one parameter type. */
export function list(description, items, extra = {}) {
    return { type: 'array', description, items, ...extra };
}
/** One object element of an array parameter. */
export function objectItem(description, properties, required = []) {
    return { type: 'object', description, properties, required, additionalProperties: false };
}
/**
 * Build a tool's parameter object.
 *
 * @param properties - Named parameters, every one already described.
 * @param required - Names the caller must supply.
 * @returns The schema object a tool definition declares.
 */
export function object(properties, required = []) {
    return { type: 'object', properties, required, additionalProperties: false };
}

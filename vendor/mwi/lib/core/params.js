/**
 * Parameter schemas that always describe themselves.
 *
 * MWI's legacy surface had inconsistent parameter descriptions; these helpers
 * make an undescribed parameter impossible to write, as in the other products.
 *
 * @module dsh-engineering-mwi/core/params
 */
/** A string parameter. */
export function string(description, extra = {}) {
    return { type: 'string', description, ...extra };
}
/** An integer parameter with an optional range. */
export function integer(description, extra = {}) {
    return { type: 'integer', description, ...extra };
}
/** A boolean parameter. */
export function boolean(description, extra = {}) {
    return { type: 'boolean', description, ...extra };
}
/** A string parameter restricted to a known set. */
export function choice(description, values, extra = {}) {
    return { type: 'string', description, enum: values, ...extra };
}
/** An array of one parameter type. */
export function list(description, items, extra = {}) {
    return { type: 'array', description, items, ...extra };
}
/** A fixed-property object parameter. */
export function record(description, properties, required = []) {
    return { type: 'object', description, properties, required, additionalProperties: false };
}
/** One object element of an array parameter. */
export function objectItem(description, properties, required = []) {
    return { type: 'object', description, properties, required, additionalProperties: false };
}
/**
 * Build a tool's parameter object.
 *
 * @param properties - Named parameters, each carrying its description.
 * @param required - Names the caller must pass.
 * @returns The open-object parameter schema.
 */
export function object(properties, required = []) {
    return { type: 'object', properties, required, additionalProperties: false };
}

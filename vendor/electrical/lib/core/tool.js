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
/** Render one tool answer as pretty JSON. */
export function jsonText(_args, value) {
    return [{ type: 'text', text: JSON.stringify(value, undefined, 2) }];
}
/** Attach the output declaration; nothing else is shared because each tool's
 * failures are mapped by its own module. */
export function defineTool(spec) {
    return {
        ...spec,
        output: spec.output ?? { schema: { type: 'object', additionalProperties: true }, render: jsonText },
    };
}
/** Read one required non-empty string argument. */
export function requiredString(args, name) {
    const value = args[name];
    if (typeof value !== 'string' || value.trim() === '') {
        throw new ArgumentError(name, `The "${name}" argument is required and must be a non-empty string.`);
    }
    return value.trim();
}
/** Read one optional non-empty string argument. */
export function optionalString(args, name) {
    const value = args[name];
    return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}
/** Read one finite number argument, with a fallback. */
export function numberArg(args, name, fallback) {
    const value = args[name];
    if (typeof value === 'number' && Number.isFinite(value))
        return value;
    if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value)))
        return Number(value);
    return fallback;
}
/** Read one boolean argument, with a fallback. */
export function booleanArg(args, name, fallback) {
    const value = args[name];
    return typeof value === 'boolean' ? value : fallback;
}
/** Read one finite point pair. */
export function pointArg(args, name) {
    const value = args[name];
    const pair = Array.isArray(value) ? value : undefined;
    if (pair === undefined || pair.length < 2 || !Number.isFinite(Number(pair[0])) || !Number.isFinite(Number(pair[1]))) {
        throw new ArgumentError(name, `The "${name}" argument must be a point [x, y].`);
    }
    return { x: Number(pair[0]), y: Number(pair[1]) };
}
/** A malformed argument, recoverable by the caller. */
export class ArgumentError extends Error {
    argument;
    code = 'INVALID_ARGUMENT';
    fix;
    constructor(argument, message) {
        super(message);
        this.argument = argument;
        this.fix = `Pass "${argument}" in the shape the tool description states and retry.`;
    }
}

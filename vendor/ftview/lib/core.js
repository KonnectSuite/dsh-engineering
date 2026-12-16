/**
 * Shared result, error and parameter conventions for the engineering bundle.
 *
 * Every tool answers with `summary`, `data`, `next` and `coverage`, and every
 * parameter is described at the point of declaration. Failures carry a stable
 * code, a message in the reader's terms, and the fix that unblocks the caller.
 *
 * @module dsh-engineering-ftview/core
 */
import { resolve as nodeResolve } from 'node:path';
/** A failure the caller can usually repair. */
export class EngineeringError extends Error {
    code;
    fix;
    candidates;
    /**
     * @param code - Stable identifier for tests and logs.
     * @param message - What failed, in the reader's terms.
     * @param fix - The next call or check.
     * @param candidates - Known names the caller probably meant.
     */
    constructor(code, message, fix, candidates = []) {
        super(message);
        this.name = 'EngineeringError';
        this.code = code;
        this.fix = fix;
        this.candidates = candidates;
    }
}
/**
 * Convert any thrown value into the error envelope.
 *
 * @param error - The thrown value.
 * @returns The envelope the tool registry reports.
 */
export function errorEnvelope(error) {
    if (error instanceof EngineeringError) {
        return { error: { code: error.code, message: error.message, fix: error.fix, candidates: error.candidates } };
    }
    return {
        error: {
            code: 'INTERNAL',
            message: error instanceof Error ? error.message : String(error),
            fix: 'Retry the call; if it fails the same way, report the message and the arguments used.',
            candidates: [],
        },
    };
}
/** Build one success document. */
export function success(summary, data, next, coverage) {
    return lossless({ summary, data, next, coverage });
}
/**
 * Drop the one value the host will not carry.
 *
 * Tool answers cross the host as lossless JSON, which refuses a document that
 * holds `undefined` anywhere — the whole call fails, not just the field. An
 * optional member that has nothing to say must therefore be absent rather than
 * present and empty; a suggested call that omits the view handle used to fail
 * `ftview_list` outright. The guarantee is applied once, here, instead of at
 * every return.
 *
 * @param value - The document about to be returned.
 * @returns The same document, with members that hold `undefined` removed and array holes replaced by `null`.
 */
function lossless(value) {
    if (Array.isArray(value))
        return value.map(entry => lossless(entry ?? null));
    if (value !== null && typeof value === 'object') {
        const prototype = Object.getPrototypeOf(value);
        if (prototype === Object.prototype || prototype === null) {
            const copy = {};
            for (const [key, entry] of Object.entries(value))
                if (entry !== undefined)
                    copy[key] = lossless(entry);
            return copy;
        }
    }
    return value;
}
/** A described string parameter. */
export function string(description, extra = {}) {
    return { type: 'string', description, ...extra };
}
/** A described integer parameter with an optional range. */
export function integer(description, extra = {}) {
    return { type: 'integer', description, ...extra };
}
/** A described enum parameter. */
export function choice(description, values, extra = {}) {
    return { type: 'string', description, enum: values, ...extra };
}
/** One object element of an array parameter. */
export function objectItem(description, properties, required = []) {
    return { type: 'object', description, properties, required, additionalProperties: false };
}
/** An array of one parameter type. */
export function list(description, items, extra = {}) {
    return { type: 'array', description, items, ...extra };
}
/**
 * Build a parameter object.
 *
 * @param properties - Named parameters, each already described.
 * @param required - Names the caller must supply.
 * @returns The schema a tool definition declares.
 */
export function object(properties, required = []) {
    return { type: 'object', properties, required, additionalProperties: false };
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
export function targetPath(target) {
    return typeof target === 'string' ? target : target.displayPath;
}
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
export function resolveForSession(requested, cwd, what) {
    if (/^[a-zA-Z]:[\\/]/u.test(requested) || requested.startsWith('/') || requested.startsWith('\\'))
        return nodeResolve(requested);
    if (cwd === undefined || cwd === '') {
        throw new EngineeringError('OUTPUT_UNRESOLVABLE', `${what} ${JSON.stringify(requested)} is a relative path and this call provides no working directory to resolve it against.`, 'Pass an absolute path.');
    }
    return nodeResolve(cwd, requested);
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
export function stringFs(service) {
    const targetOf = async (path, signal) => await service.resolve(path, signal === undefined ? {} : { signal });
    const fs = {
        async resolve(path, options) {
            const value = await service.resolve(path, options);
            return typeof value === 'string' ? value : value.displayPath;
        },
        async stat(path, signal) {
            return await service.stat(await targetOf(path, signal), signal);
        },
        async readBytes(path, signal, maxBytes) {
            return await service.readBytes(await targetOf(path, signal), signal, maxBytes);
        },
    };
    if (service.listDir !== undefined) {
        fs.listDir = async (path, signal) => await service.listDir(await targetOf(path, signal), signal);
    }
    if (service.writeText !== undefined) {
        fs.writeText = async (path, text, options, signal, sandboxPolicy) => {
            await service.writeText(await targetOf(path, signal), text, options, signal, sandboxPolicy);
        };
    }
    if (service.writeBytes !== undefined) {
        fs.writeBytes = async (path, bytes, options, signal, sandboxPolicy) => {
            await service.writeBytes(await targetOf(path, signal), bytes, options, signal, sandboxPolicy);
        };
    }
    return fs;
}
/** Render one tool answer as JSON text for the transcript. */
function jsonText(_args, value) {
    return [{ type: 'text', text: JSON.stringify(value, null, 2) }];
}
/**
 * Wrap one tool body in the shared envelope and error handling.
 *
 * @param spec - Tool identity and body.
 * @returns The definition the registry accepts.
 */
export function tool(spec) {
    return {
        name: spec.name,
        description: spec.description,
        parameters: spec.parameters,
        output: { schema: { type: 'object', additionalProperties: true }, render: jsonText },
        async execute(args, exec) {
            try {
                return await spec.run(args, exec);
            }
            catch (error) {
                return errorEnvelope(error);
            }
        },
    };
}
/** A required string argument. */
export function requiredString(args, name) {
    const value = args[name];
    if (typeof value !== 'string' || value === '') {
        throw new EngineeringError('INVALID_ARGUMENT', `${name} is required and must be a non-empty string.`, `Pass ${name}, for example "${name}".`);
    }
    return value;
}
/** An optional string argument. */
export function optionalString(args, name) {
    const value = args[name];
    return typeof value === 'string' && value !== '' ? value : undefined;
}
/** An optional integer argument. */
export function optionalInteger(args, name) {
    const value = args[name];
    return typeof value === 'number' && Number.isInteger(value) ? value : undefined;
}

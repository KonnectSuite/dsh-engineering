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
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
/** A failure the caller can usually repair. */
export class EngineeringError extends Error {
    /** Stable identifier for tests and logs. */
    code;
    /** The next call or check that unblocks the caller. */
    fix;
    /** Known names the caller probably meant. */
    candidates;
    /**
     * @param code - stable failure class.
     * @param message - what failed, in the reader's terms.
     * @param fix - the next call or check.
     * @param candidates - names the caller probably meant.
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
 * The engine throws its own `EcadError`, which already carries `code`, `message`
 * and `fix`; it is recognised structurally so the two packages do not need to
 * share a class.
 *
 * @param error - the thrown value.
 * @returns the envelope the tool returns.
 */
export function errorEnvelope(error) {
    if (error instanceof EngineeringError) {
        return { error: { code: error.code, message: error.message, fix: error.fix, candidates: error.candidates } };
    }
    if (error !== null && typeof error === 'object') {
        const typed = error;
        if (typeof typed.code === 'string' && typeof typed.message === 'string') {
            return {
                error: {
                    code: typed.code,
                    message: typed.message,
                    fix: typeof typed.fix === 'string' ? typed.fix : 'Re-run the call; if it fails the same way, report the drawing and the arguments used.',
                    candidates: []
                }
            };
        }
    }
    return {
        error: {
            code: 'ECAD_INTERNAL',
            message: error instanceof Error ? error.message : String(error),
            fix: 'Retry the call; if it fails the same way, report the drawing name and the arguments used.',
            candidates: []
        }
    };
}
/** Build one success document. */
export function success(summary, data, next = [], coverage = { complete: true, unverified: [] }) {
    return lossless({ summary, data, next, coverage });
}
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
export function lossless(value) {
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
/** A described number parameter. */
export function number(description, extra = {}) {
    return { type: 'number', description, ...extra };
}
/** A described boolean parameter. */
export function boolean(description, extra = {}) {
    return { type: 'boolean', description, ...extra };
}
/** A described enum parameter. */
export function choice(description, values, extra = {}) {
    return { type: 'string', description, enum: values, ...extra };
}
/** An array of one parameter type. */
export function list(description, items, extra = {}) {
    return { type: 'array', description, items, ...extra };
}
/** One object element of an array parameter. */
export function objectItem(description, properties, required = [], open = false) {
    return { type: 'object', description, properties, required, additionalProperties: open };
}
/**
 * Build a parameter object.
 *
 * @param properties - named parameters, each already described.
 * @param required - names the caller must supply.
 * @returns the schema a tool definition declares.
 */
export function object(properties, required = []) {
    return { type: 'object', properties, required, additionalProperties: false };
}
/**
 * Refuse a binary write the host policy does not allow.
 *
 * The shipped host filesystem service exposes no byte writer, so a drawing is
 * published with the local writer. That must not weaken the promises the text
 * path keeps: a read-only session refuses, and the destination has to sit inside
 * the writable workspace the policy names.
 *
 * @param displayPath - destination the write would use.
 * @param sandboxPolicy - the session policy, when the host supplies one.
 */
function assertBinaryWriteAllowed(displayPath, sandboxPolicy) {
    if (sandboxPolicy === null || typeof sandboxPolicy !== 'object')
        return;
    const policy = sandboxPolicy;
    if (policy.mode === 'read-only') {
        throw new EngineeringError('ECAD_WRITE_REFUSED', `The session is read-only, so ${displayPath} was not written.`, 'Switch the session to Workspace Write (or use a row that enables writes) and retry; nothing was written.');
    }
    const roots = [];
    if (typeof policy.workspaceRoot === 'string')
        roots.push(policy.workspaceRoot);
    if (Array.isArray(policy.additionalWritableRoots)) {
        for (const root of policy.additionalWritableRoots)
            if (typeof root === 'string')
                roots.push(root);
    }
    if (roots.length === 0)
        return;
    const target = resolve(displayPath);
    const inside = roots.some((root) => {
        const rel = relative(resolve(root), target);
        return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
    });
    if (!inside) {
        throw new EngineeringError('ECAD_WRITE_REFUSED', `${displayPath} is outside the writable workspace, so it was not written.`, 'Choose a destination inside the session workspace, then retry; nothing was written.');
    }
}
/**
 * Normalise a filesystem that may resolve to a string into one that always
 * resolves to a target, so path composition and cache keys are the same shape in
 * a host and in a test.
 *
 * @param service - the filesystem the composition provides.
 * @returns the same operations addressed by {@link FsTarget}.
 */
export function asFsService(service) {
    const targetOf = async (value) => typeof value === 'string' ? { targetKey: value, displayPath: value } : { targetKey: value.targetKey, displayPath: value.displayPath };
    const fs = {
        async resolve(path, options) {
            return await targetOf(await service.resolve(path, options));
        },
        async stat(target, signal) {
            return await service.stat(target, signal);
        },
        async readBytes(target, signal, maxBytes) {
            return await service.readBytes(target, signal, maxBytes);
        }
    };
    if (service.listDir !== undefined) {
        fs.listDir = async (target, signal) => {
            const entries = await service.listDir(target, signal);
            return entries.map(entry => (entry.target === undefined ? entry : { ...entry, target: { targetKey: entry.target.targetKey, displayPath: entry.target.displayPath } }));
        };
    }
    if (service.writeText !== undefined) {
        fs.writeText = async (target, text, expected, signal, sandboxPolicy) => await service.writeText(target, text, expected, signal, sandboxPolicy);
    }
    if (service.writeBytes !== undefined) {
        fs.writeBytes = async (target, bytes, expected, signal, sandboxPolicy) => await service.writeBytes(target, bytes, expected, signal, sandboxPolicy);
    }
    else {
        // The shipped host filesystem service writes UTF-8 text only. A drawing is
        // bytes, so the local writer publishes it after the same promises are kept:
        // a read-only session refuses, and the destination must sit inside the
        // session workspace (or an additional writable root the policy names).
        fs.writeBytes = async (target, bytes, expected, signal, sandboxPolicy) => {
            signal?.throwIfAborted();
            assertBinaryWriteAllowed(target.displayPath, sandboxPolicy);
            await mkdir(dirname(target.displayPath), { recursive: true });
            await writeFile(target.displayPath, bytes, expected?.kind === 'createIfAbsent' ? { flag: 'wx' } : undefined);
        };
    }
    if (service.deleteFile !== undefined) {
        fs.deleteFile = async (target, expected, signal, sandboxPolicy) => await service.deleteFile(target, expected, signal, sandboxPolicy);
    }
    return fs;
}
/**
 * Resolve one path through a filesystem without reading it.
 *
 * @param fs - the filesystem.
 * @param path - caller-supplied path.
 * @param cwd - workspace root.
 * @param signal - cancellation.
 * @returns the resolved target.
 */
export async function resolveTarget(fs, path, cwd, signal) {
    return await fs.resolve(path, { ...(cwd === undefined ? {} : { cwd }), ...(signal === undefined ? {} : { signal }) });
}
/** Render one tool answer as pretty JSON. */
function jsonText(_args, value) {
    return [{ type: 'text', text: JSON.stringify(value, undefined, 2) }];
}
/**
 * Wrap one tool body in the shared envelope and error handling.
 *
 * @param spec - tool identity and body.
 * @returns the definition the registry accepts.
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
        }
    };
}
/** A required string argument. */
export function requiredString(args, name) {
    const value = args[name];
    if (typeof value !== 'string' || value.trim() === '') {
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
/** An optional finite number argument. */
export function optionalNumber(args, name) {
    const value = args[name];
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}
/** An optional boolean argument. */
export function optionalBoolean(args, name, fallback = false) {
    const value = args[name];
    return typeof value === 'boolean' ? value : fallback;
}
/** An optional array of non-empty strings. */
export function optionalStringList(args, name) {
    const value = args[name];
    if (!Array.isArray(value))
        return undefined;
    const strings = value.filter((entry) => typeof entry === 'string' && entry.trim() !== '');
    return strings.length > 0 ? strings : undefined;
}
/** An optional array of objects, for staged operations. */
export function optionalObjectList(args, name) {
    const value = args[name];
    if (!Array.isArray(value))
        return undefined;
    const objects = value.filter((entry) => entry !== null && typeof entry === 'object' && !Array.isArray(entry));
    return objects;
}

/**
 * The host surfaces these tools compile against, declared locally so the
 * package builds without the host packages.
 *
 * A component is mounted by an entry, and the entry passes the host's `fs`,
 * `tools` and `skills` services in. The method shapes below mirror what the
 * host returns: `fs.resolve` yields an `FsTarget`, not a string.
 *
 * @module dsh-engineering-slc/core/tool
 */
/** Render a JSON value as the single text block of an answer. */
export function jsonText(_args, value) {
    return [{ type: 'text', text: JSON.stringify(value, undefined, 2) }];
}

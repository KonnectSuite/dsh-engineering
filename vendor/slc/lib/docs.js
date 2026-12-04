/**
 * The `slc500_docs` adapter.
 *
 * The retrieval engine is not a package in this repository: `packages/knowledge`
 * is a source library, and `scripts/sync-knowledge-lib.mjs` copies its built
 * `core.ts` into `src/knowledge/core.ts` for every consumer. The import below
 * stays dynamic so this package compiles and mounts before that generated copy
 * exists; until it does every call answers a typed `TOOL_UNAVAILABLE` rather
 * than a fabricated page.
 *
 * @module dsh-engineering-slc/docs
 */
var __rewriteRelativeImportExtension = (this && this.__rewriteRelativeImportExtension) || function (path, preserveJsx) {
    if (typeof path === "string" && /^\.\.?\//.test(path)) {
        return path.replace(/\.(tsx)$|((?:\.d)?)((?:\.[^./]+?)?)\.([cm]?)ts$/i, function (m, tsx, d, ext, cm) {
            return tsx ? preserveJsx ? ".jsx" : ".js" : d && (!ext || !cm) ? m : (d + ext + "." + cm.toLowerCase() + "js");
        });
    }
    return path;
};
import { jsonText } from "./core/tool.js";
/** The authored collection this row ships. */
export const COLLECTION = 'rslogix-500';
/** The one action union the docs tool exposes. */
export const DOCS_DESCRIPTION = 'Look up authored RSLogix 500 knowledge: instruction behaviour, data-file and addressing rules, I/O slot conventions, processor status words, documentation-export grammar, and legacy file formats. Actions: contents, search, read, status, lookup. Authored pages ship with this bundle; installed-help text is never shipped.';
let cached;
/** Load the generated core module once, if this build carries it. */
async function loadCore() {
    if (cached !== undefined)
        return cached;
    const specifier = './knowledge/core.js';
    const module = (await import(__rewriteRelativeImportExtension(specifier)));
    if (typeof module.createDocsTool !== 'function') {
        throw new Error('the generated knowledge core did not export createDocsTool');
    }
    cached = module;
    return cached;
}
function unavailable() {
    return {
        summary: 'The authored RSLogix 500 knowledge collection is not built into this copy of the bundle, so no page can be read.',
        data: { collection: COLLECTION, source: 'authored' },
        next: [],
        coverage: { complete: false, unverified: ['the knowledge engine and authored corpus were not built into this package'] },
        error: {
            code: 'TOOL_UNAVAILABLE',
            message: `The authored collection "${COLLECTION}" is not available in this build.`,
            fix: 'Run the knowledge sync step for this package (scripts/sync-knowledge-lib.mjs) and rebuild; the row ships authored pages, not vendor text.',
        },
    };
}
/** The `slc500_docs` tool, backed by the generated collection. */
export function slc500DocsTool(_ctx) {
    return {
        name: 'slc500_docs',
        description: DOCS_DESCRIPTION,
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['contents', 'search', 'read', 'status', 'lookup'], description: 'Which docs action to run: contents lists collections or one collection section table of contents; search ranks pages for a query; read returns one page; status reports which corpus is readable; lookup resolves an exact identifier.' },
                query: { type: 'string', description: 'Search words for search, or an exact identifier, address or mnemonic for lookup.' },
                id: { type: 'string', description: 'Page id for read.' },
                collection: { type: 'string', description: `Collection id, default ${COLLECTION}.` },
                revision: { type: 'string', description: 'Optional program revision or publication revision, e.g. 12.00.00.' },
                limit: { type: 'number', description: 'Maximum hits or contents rows (1-8, default 5).' },
            },
            required: ['action'],
            additionalProperties: false,
        },
        output: { schema: { type: 'object', additionalProperties: true }, render: jsonText },
        async execute(args, exec) {
            try {
                const core = await loadCore();
                const tool = core.createDocsTool({
                    name: 'slc500_docs',
                    description: DOCS_DESCRIPTION,
                    collections: [{ id: COLLECTION }],
                    logger: { warn: (_message) => undefined },
                });
                return await tool.execute(args, exec);
            }
            catch (error) {
                if (error instanceof Error &&
                    /not built|did not export|Cannot find module|ERR_MODULE_NOT_FOUND|does not provide an export|Unexpected token/u.test(error.message)) {
                    return unavailable();
                }
                return {
                    summary: 'The docs lookup failed.',
                    data: { collection: COLLECTION },
                    next: [],
                    coverage: { complete: false, unverified: [] },
                    error: {
                        code: 'TOOL_UNAVAILABLE',
                        message: error instanceof Error ? error.message : String(error),
                        fix: 'Rebuild the package after the knowledge sync step and retry; the corpus is offline and read-only.',
                    },
                };
            }
        },
    };
}
/** The factory shape the row entry expects: exactly one tool. */
export function docsTools(ctx) {
    return [slc500DocsTool(ctx)];
}

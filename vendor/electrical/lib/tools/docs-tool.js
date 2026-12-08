/**
 * `ecad_docs`: the authored electrical and CAD corpus.
 *
 * @module dsh-engineering-electrical/tools/docs-tool
 */
import { defineTool, numberArg, optionalString, requiredString } from "../core/tool.js";
import { failure } from "../core/errors.js";
import { pages, readPage, search } from "../docs.js";
import { SNAPSHOT } from "../contract.js";
/** Build the docs tool. */
export function docsTool(_config) {
    return defineTool({
        name: 'ecad_docs',
        description: 'Search or read the bundle\'s authored Electrical and CAD corpus: the drafting loop, the XDATA record model, projects and circuits, symbol manifests and harvest, plotting and sheet conventions, and the MCP bridge. Each page is pinned to the plugin commit it was written against, with a drift banner when the live plugin is newer. This is the bundle\'s own words, not the GPL plugin\'s text.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['list', 'search', 'read'], description: 'What to do; defaults to list.' },
                query: { type: 'string', description: 'Search terms for action search.' },
                name: { type: 'string', description: 'Page name for action read.' },
                limit: { type: 'number', description: 'Maximum search hits (1-10, default 5).' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const action = optionalString(args, 'action') ?? 'list';
                if (action === 'list') {
                    return {
                        ok: true,
                        summary: `${String(pages().length)} corpus page(s), pinned to plugin ${SNAPSHOT.plugin} (${SNAPSHOT.captured}).`,
                        data: {
                            pin: SNAPSHOT,
                            pages: pages().map(page => ({ name: page.name, title: page.title, summary: page.summary, tags: page.tags })),
                        },
                        coverage: { complete: true, unverified: [] },
                    };
                }
                if (action === 'search') {
                    const query = requiredString(args, 'query');
                    const hits = search(query, Math.max(1, Math.min(10, numberArg(args, 'limit', 5))));
                    return {
                        ok: true,
                        summary: hits.length === 0 ? `No page matches "${query}".` : `${String(hits.length)} page(s) match "${query}".`,
                        data: { query, hits, pin: SNAPSHOT },
                        next: hits[0] === undefined ? [] : [{ tool: 'ecad_docs', args: { action: 'read', name: hits[0].name }, why: 'read the page the search ranked first.' }],
                        coverage: { complete: true, unverified: [] },
                    };
                }
                if (action === 'read') {
                    const name = requiredString(args, 'name');
                    const page = readPage(name);
                    return {
                        ok: true,
                        summary: `${page.meta.title} (${String(page.body.length)} characters).`,
                        data: { name: page.meta.name, title: page.meta.title, summary: page.meta.summary, tags: page.meta.tags, body: page.body, pin: SNAPSHOT },
                        coverage: {
                            complete: true,
                            unverified: [`The page is pinned to plugin ${SNAPSHOT.plugin}; confirm a changed command with ecad_status before relying on the wording.`],
                        },
                    };
                }
                throw new Error(`Unknown action "${action}".`);
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}

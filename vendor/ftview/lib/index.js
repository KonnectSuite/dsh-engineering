/**
 * The rebuilt FactoryTalk View ME read surface.
 *
 * Six intents over one opened export folder: open, list, get, find, check and
 * compare. No Python engine, no Studio automation, no MER decoding.
 *
 * The same plugin registers `ftview_docs`, the read-only knowledge tool over
 * the authored ME corpus and the committed structural indexes of the installed
 * ME and SE help.
 *
 * @module dsh-engineering-ftview
 */
import { stringFs } from "./core.js";
import { decodeText } from "./model.js";
import { ViewSession } from "./session.js";
import { docsTools } from "./docs.js";
import { ftviewTools } from "./tools.js";
import { vendorTools } from "./vendor-tools.js";
import { displayRoute, globalsRoute, imageRoute, liveRoute } from "./live-route.js";
/** Plugin name in a composition. */
export const name = 'ftview-read';
/** Services this plugin cannot register without. */
export const inject = ['tools', 'fs'];
/** Service name the editing entry consumes. */
export const VIEWS_SERVICE = 'ftviewViews';
/**
 * Register the ME read surface.
 *
 * @param ctx - Plugin context with the tool registry and filesystem provider.
 * @param config - Deployment limits.
 */
export function apply(ctx, config = {}) {
    const maxFiles = config.maxFiles ?? 2000;
    if (!Number.isInteger(maxFiles) || maxFiles <= 0) {
        throw new Error('ftview-read: maxFiles must be a positive integer');
    }
    const files = stringFs(ctx.fs);
    const session = new ViewSession(files, maxFiles);
    ctx.provide?.(VIEWS_SERVICE, session);
    const readText = async (path) => decodeText(await files.readBytes(path, undefined));
    for (const definition of [...ftviewTools(session, readText), ...vendorTools(files, session)])
        ctx.tools.register(definition);
    if (config.docs !== false) {
        for (const definition of docsTools(ctx))
            ctx.tools.register(definition);
    }
    if (config.live !== false) {
        // The route is mounted only when the host offers a web server; a CLI host
        // without one keeps the tool surface and simply has no live preview.
        const host = ctx;
        host.inject?.(['webServer'], scope => {
            const register = () => {
                scope.webServer?.register({
                    kind: 'exact',
                    path: '/engineering/ftview/live',
                    handler: async (request, response) => {
                        if (request.method !== 'GET') {
                            response.writeHead(405, { 'content-type': 'application/json', allow: 'GET' });
                            response.end(JSON.stringify({ error: 'GET only' }));
                            return;
                        }
                        const answer = await liveRoute(new URL(request.url ?? '/', 'http://localhost'), { allowedAddresses: config.allowedAddresses });
                        response.writeHead(answer.status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
                        response.end(JSON.stringify(answer.body));
                    },
                });
                scope.webServer?.register({
                    kind: 'exact',
                    path: '/engineering/ftview/display',
                    handler: (request, response) => {
                        if (request.method !== 'GET') {
                            response.writeHead(405, { 'content-type': 'application/json', allow: 'GET' });
                            response.end(JSON.stringify({ error: 'GET only' }));
                            return;
                        }
                        const answer = displayRoute(new URL(request.url ?? '/', 'http://localhost'));
                        response.writeHead(answer.status, { 'content-type': answer.contentType, 'cache-control': 'no-store' });
                        response.end(answer.body);
                    },
                });
                scope.webServer?.register({
                    kind: 'exact',
                    path: '/engineering/ftview/globals',
                    handler: (request, response) => {
                        if (request.method !== 'GET') {
                            response.writeHead(405, { 'content-type': 'application/json', allow: 'GET' });
                            response.end(JSON.stringify({ error: 'GET only' }));
                            return;
                        }
                        const answer = globalsRoute(new URL(request.url ?? '/', 'http://localhost'));
                        response.writeHead(answer.status, { 'content-type': answer.contentType, 'cache-control': 'no-store' });
                        response.end(answer.body);
                    },
                });
                scope.webServer?.register({
                    kind: 'exact',
                    path: '/engineering/ftview/image',
                    handler: (request, response) => {
                        if (request.method !== 'GET') {
                            response.writeHead(405, { 'content-type': 'application/json', allow: 'GET' });
                            response.end(JSON.stringify({ error: 'GET only' }));
                            return;
                        }
                        const answer = imageRoute(new URL(request.url ?? '/', 'http://localhost'));
                        response.writeHead(answer.status, { 'content-type': answer.contentType, 'cache-control': 'no-store' });
                        response.end(answer.body);
                    },
                });
            };
            return scope.effect?.(register, 'ftview-live: routes') ?? register();
        });
    }
}
export { ViewSession } from "./session.js";
export { docsTools } from "./docs.js";
export { ftviewTools } from "./tools.js";
export { vendorTools } from "./vendor-tools.js";
export { EngineeringError } from "./core.js";

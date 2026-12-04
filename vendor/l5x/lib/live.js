/**
 * The L5X live entry: SDK-free EtherNet/IP reads and trends.
 *
 * Reads use the package's polling worker and its own TCP connection, so no
 * Studio 5000, FactoryTalk Linx service or SDK is required. The entry is off by
 * default; enabling the row is the switch that permits controller traffic.
 *
 * @module dsh-engineering-l5x/live
 */
import { fileURLToPath } from 'node:url';
import { DirectPolling } from "./engine/direct-polling.js";
import { CipTransactions } from "./engine/cip-transaction.js";
import { liveTools } from "./tools/live.js";
import { PROJECTS_SERVICE } from "./index.js";
/** Plugin name in a composition. */
export const name = 'l5x-live';
/** The read entry's project service must already be mounted. */
export const inject = ['tools', PROJECTS_SERVICE];
/**
 * Register the live tools.
 *
 * @param ctx - Plugin context carrying the read entry's project service.
 * @param config - Deployment limits.
 */
export function apply(ctx, config = {}) {
    const session = ctx.get?.(PROJECTS_SERVICE);
    if (session === undefined) {
        throw new Error('l5x-live: the l5xProjects service is unavailable; mount the L5X read entry before this one');
    }
    const polling = new DirectPolling(fileURLToPath(new URL('../poll-worker.mjs', import.meta.url)), {
        enabled: config.enabled ?? true,
        minIntervalMs: config.minIntervalMs ?? 50,
        defaultIntervalMs: config.defaultIntervalMs ?? 200,
        maxTags: config.maxTags ?? 16,
        maxSamples: config.maxSamples ?? 1200,
        maxDurationMs: config.maxDurationMs ?? 60_000,
        requestTimeoutMs: config.requestTimeoutMs ?? 3000,
        maxConcurrent: config.maxConcurrent ?? 2,
        allowedAddresses: config.allowedAddresses ?? [],
        displayRefreshMs: config.displayRefreshMs ?? 250,
        displayMaxSamples: config.displayMaxSamples ?? 1200,
    });
    const transactions = new CipTransactions(fileURLToPath(new URL('../cip-worker.mjs', import.meta.url)), {
        timeout: config.requestTimeoutMs ?? 3000,
        maxConcurrent: config.maxConcurrent ?? 2,
    });
    const effect = ctx.effect;
    effect?.(() => () => { void polling.dispose(); void transactions.dispose(); });
    const extensions = {
        transactions,
        allowWrites: config.allowWrites === true,
        maxBatchTags: config.maxBatchTags ?? 64,
    };
    for (const definition of liveTools(session, polling, ctx, extensions))
        ctx.tools.register(definition);
}
export { DirectPolling } from "./engine/direct-polling.js";
export { CipTransactions } from "./engine/cip-transaction.js";
export { liveTools } from "./tools/live.js";

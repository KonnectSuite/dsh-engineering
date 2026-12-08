/**
 * `ecad_symbols`: the live library, reconciling the plugin's loader with the
 * manifest files on disk.
 *
 * @module dsh-engineering-electrical/tools/symbols
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { defineTool, optionalString } from "../core/tool.js";
import { failure } from "../core/errors.js";
import { parseSymbols } from "../oce.js";
import { readState, runCommand, withClient } from "./support.js";
/** Read every JSON manifest under a folder, tolerating one bad file. */
async function readManifests(folder, limit) {
    let entries;
    try {
        const info = await stat(folder);
        if (!info.isDirectory())
            return [{ file: folder, error: 'not a folder' }];
        entries = (await readdir(folder)).filter(name => name.toLowerCase().endsWith('.json')).sort().slice(0, limit);
    }
    catch (error) {
        return [{ file: folder, error: error instanceof Error ? error.message : String(error) }];
    }
    const rows = [];
    for (const name of entries) {
        const file = join(folder, name);
        try {
            const parsed = JSON.parse(await readFile(file, 'utf8'));
            rows.push({
                file: name,
                family: typeof parsed['family'] === 'string' ? parsed['family'] : undefined,
                name: typeof parsed['name'] === 'string' ? parsed['name'] : undefined,
                description: typeof parsed['description'] === 'string' ? parsed['description'] : undefined,
                terminals: Array.isArray(parsed['terminals']) ? parsed['terminals'].length : undefined,
                ratings: Array.isArray(parsed['ratings'])
                    ? parsed['ratings'].map(rating => `${String(rating['key'] ?? '?')}:${String(rating['type'] ?? 'value')}`)
                    : undefined,
            });
        }
        catch (error) {
            rows.push({ file: name, error: error instanceof Error ? error.message : String(error) });
        }
    }
    return rows;
}
/** Build the symbols tool. */
export function symbolsTool(config) {
    return defineTool({
        name: 'ecad_symbols',
        description: 'Read the live symbol library: what the plugin loaded (built-in plus manifests), and, when a manifest folder is named, each symbol\'s family, name, description, terminal count and declared ratings. Search by family, tag prefix or description before choosing what to place. Read-only.',
        parameters: {
            type: 'object',
            properties: {
                query: { type: 'string', description: 'Optional case-insensitive filter over family, name and description.' },
                family: { type: 'string', description: 'Optional exact family filter.' },
                manifestFolder: { type: 'string', description: 'Folder holding the symbol JSON manifests (the plugin\'s content/symbols folder, or a project copy).' },
                limit: { type: 'number', description: 'Maximum manifests to read (1-200, default 100).' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const query = optionalString(args, 'query')?.toLowerCase();
                const family = optionalString(args, 'family')?.toLowerCase();
                const manifestFolder = optionalString(args, 'manifestFolder');
                const limit = Math.max(1, Math.min(200, Number(args['limit'] ?? 100)));
                const result = await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const ran = await runCommand(client, 'ECAD_SYMS', state.documentId);
                    return { state, ran };
                });
                const summary = parseSymbols(result.ran.text);
                const manifests = manifestFolder === undefined ? [] : await readManifests(manifestFolder, limit);
                const filtered = manifests.filter(row => {
                    if (family !== undefined && (row.family ?? '').toLowerCase() !== family)
                        return false;
                    if (query === undefined)
                        return true;
                    return `${row.family ?? ''} ${row.name ?? ''} ${row.description ?? ''}`.toLowerCase().includes(query);
                });
                const families = [...new Set(manifests.map(row => row.family).filter((value) => value !== undefined))].sort();
                const familyCounts = new Map();
                for (const row of manifests)
                    if (row.family !== undefined)
                        familyCounts.set(row.family, (familyCounts.get(row.family) ?? 0) + 1);
                return {
                    ok: true,
                    summary: summary.loaded === 0
                        ? 'The plugin reported no loaded symbols.'
                        : `${String(summary.loaded)} symbols loaded (${String(summary.builtin)} built-in + ${String(summary.manifests)} from manifests), ${String(summary.errors)} manifest error(s)${manifestFolder === undefined ? '; name a manifestFolder to read per-symbol detail.' : `; ${String(filtered.length)} manifest(s) matched.`}`,
                    data: {
                        loaded: summary.loaded,
                        builtin: summary.builtin,
                        manifests: summary.manifests,
                        errors: summary.errors,
                        lines: summary.lines.slice(0, 40),
                        families: [...familyCounts.entries()].map(([name, count]) => ({ family: name, symbols: count })).sort((left, right) => left.family.localeCompare(right.family)),
                        manifestRows: filtered,
                        ...(manifestFolder === undefined ? { hint: 'Pass manifestFolder (the plugin content/symbols folder) to read each symbol\'s terminals and ratings.' } : {}),
                    },
                    next: [
                        { tool: 'ecad_place', args: { family: '<family>', symbol: '<symbol>', tag: '<tag>', x: 0, y: 0 }, why: 'place the chosen symbol at a point.' },
                        { tool: 'ecad_docs', args: { action: 'read', name: 'symbols' }, why: 'read the manifest schema and the harvest rules before authoring a new symbol.' },
                    ],
                    coverage: {
                        complete: summary.loaded > 0 && summary.errors === 0,
                        unverified: summary.errors === 0 ? [] : [`${String(summary.errors)} manifest(s) failed to load; the loader's reasons are in the lines.`],
                    },
                };
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}

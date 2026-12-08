/**
 * `ecad_module`: the module builder surface added in plugin 0.11.0.
 *
 * A module is one device record over a run of positions. The plugin owns the
 * class data and the one-tag/one-undo rules; this tool only composes the
 * command, proves the feature against the live manifest, and reads the
 * placement sentence back instead of assuming the write landed.
 *
 * @module dsh-engineering-electrical/tools/modules
 */
import { defineTool, optionalString, pointArg, requiredString } from "../core/tool.js";
import { EcadError, failure } from "../core/errors.js";
import { featureState, MODULE_CLASSES } from "../contract.js";
import { PLUGIN_ID, readCommandIds, readPlugin, readState, runCommand, textOf, withClient } from "./support.js";
const DIRECTIONS = ['up', 'down', 'left', 'right'];
/** Parse the library listing. */
export function parseModuleClasses(text) {
    const classes = [];
    let count;
    for (const line of text.split(/\r?\n/u)) {
        const counted = /^MODULE LIBRARY count=(\d+)\s*$/u.exec(line.trim());
        if (counted !== null) {
            count = Number(counted[1]);
            continue;
        }
        const match = /^MODULE LIBRARY\s+(\S+)\s*(.*)$/u.exec(line.trim());
        if (match !== null && match[1] !== 'count=') {
            classes.push({ id: match[1] ?? '', detail: (match[2] ?? '').trim() });
        }
    }
    return { classes, ...(count === undefined ? {} : { count }) };
}
/** Parse `MODULE place …` and its allocation line. */
export function parsePlacement(text) {
    const line = text.split(/\r?\n/u).find(entry => entry.includes('MODULE place')) ?? '';
    const match = /MODULE place id=(\S+) at=([^ ]+) sheet=(\S+) positions=(\S+) tag=(\S+) elements=(\d+) undo=(\d+)/u.exec(line);
    const allocated = /alloc record=\S+ old=\S+ new=(\S+)/u.exec(text);
    return {
        ...(match === null ? {} : {
            id: match[1],
            at: match[2],
            sheet: match[3],
            positions: match[4],
            tag: match[5],
            elements: Number(match[6]),
            undo: Number(match[7]),
        }),
        ...(allocated === null ? {} : { allocatedTo: allocated[1] }),
    };
}
/** Read recent history lines that describe a module placement. */
async function moduleHistory(client, documentId) {
    try {
        const result = await client.callOk('ocs_read', { op: 'history', ...(documentId === undefined ? {} : { document_id: documentId }) });
        return textOf(result.value)
            .split(/\r?\n/u)
            .filter(line => line.includes('MODULE place') || line.includes('alloc record='))
            .slice(-6);
    }
    catch {
        return [];
    }
}
/** Build the module tool. */
export function moduleTool(config) {
    return defineTool({
        name: 'ecad_module',
        description: 'List or place an OpenCadElectrical module: one device record over a run of positions, placed with one tag and one undo group. `list` reads the class library (id, positions, shape); `place` composes ECAD_MODULE:<id>|<x>|<y>[|<tag>][|<dir>] and returns the plugin\'s placement sentence, including any tag bump. Requires plugin 0.11.0 or newer and the ECAD_MODULE command; older plugins are refused with the version that would unlock it, never guessed around.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['list', 'place'], description: 'list the class library, or place one class.' },
                id: { type: 'string', description: 'Module class id for place, such as PLC_DI16 or VFD_6P.' },
                point: { type: 'array', items: { type: 'number' }, minItems: 2, maxItems: 2, description: 'Insertion point [x, y] in drawing units (place only).' },
                tag: { type: 'string', description: 'Optional designator, such as -K1. Omit to let the plugin allocate; a used tag bumps once for the whole module.' },
                direction: { type: 'string', enum: [...DIRECTIONS], description: 'Optional run direction, overriding the class default.' },
                documentId: { type: 'number', description: 'Open document id to act on (default: the editor\'s active document).' },
                workFolder: { type: 'string', description: 'Project folder; when set the call runs in managed mode and writes stay inside it.' },
                managed: { type: 'boolean', description: 'Force managed mode on/off (default: on when a work folder is set).' },
            },
            required: ['action'],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const action = requiredString(args, 'action');
                if (action !== 'list' && action !== 'place') {
                    throw new EcadError('INVALID_ARGUMENT', `Unknown action "${action}".`, 'Pass action "list" or "place".');
                }
                return await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const plugin = await readPlugin(client);
                    const pluginVersion = plugin !== undefined && typeof plugin['version'] === 'string' ? plugin['version'] : undefined;
                    const commands = await readCommandIds(client);
                    const live = {
                        ...(plugin === undefined ? {} : { pluginId: PLUGIN_ID }),
                        ...(pluginVersion === undefined ? {} : { pluginVersion }),
                        ...(commands.length === 0 ? {} : { commands }),
                    };
                    const support = featureState('modules', live);
                    if (!support.available) {
                        throw new EcadError('FEATURE_UNAVAILABLE', support.reason, 'Update OpenCadElectrical to a build that lists ECAD_MODULE, then run ecad_status again. The other placement tools still work on the older plugin.', [...MODULE_CLASSES.map(entry => entry.id)]);
                    }
                    const documentId = typeof args['documentId'] === 'number' ? args['documentId'] : state.documentId;
                    if (documentId === undefined) {
                        throw new EcadError('NO_DOCUMENT', 'No drawing is open, so there is nothing to read or place a module in.', 'Open or create a drawing in OpenCAD Studio, then retry.');
                    }
                    if (action === 'list') {
                        const result = await runCommand(client, 'ECAD_MODULE', documentId);
                        const listing = parseModuleClasses(result.text);
                        return {
                            ok: true,
                            summary: `Module library: ${String(listing.classes.length)} class(es)${listing.count === undefined ? '' : `, plugin count=${String(listing.count)}`}.`,
                            data: { action, documentId, classes: listing.classes, count: listing.count ?? null, raw: result.text },
                            next: [{ tool: 'ecad_module', args: { action: 'place', id: listing.classes[0]?.id ?? '<id>', point: [0, 0] }, why: 'place a class at a known origin; read the placement sentence back.' }],
                            coverage: { complete: listing.classes.length > 0, unverified: listing.classes.length === 0 ? ['The plugin listed no module classes; check the installed content/modules folder.'] : [] },
                        };
                    }
                    const id = requiredString(args, 'id');
                    if (!/^[A-Za-z0-9_.-]+$/u.test(id)) {
                        throw new EcadError('INVALID_ARGUMENT', `The module id "${id}" is not a class id.`, 'Use an id from ecad_module action "list".');
                    }
                    const point = pointArg(args, 'point');
                    const tag = optionalString(args, 'tag');
                    const direction = optionalString(args, 'direction');
                    if (direction !== undefined && !DIRECTIONS.includes(direction)) {
                        throw new EcadError('INVALID_ARGUMENT', `Direction "${direction}" is not up, down, left or right.`, 'Pass one of up, down, left, right, or omit it.');
                    }
                    const command = `ECAD_MODULE:${id}|${String(point.x)}|${String(point.y)}${tag === undefined ? '' : `|${tag}`}${direction === undefined ? '' : `|${direction}`}`;
                    const result = await runCommand(client, command, documentId);
                    const placement = parsePlacement(result.text);
                    const history = await moduleHistory(client, documentId);
                    const bumped = placement.allocatedTo !== undefined && placement.allocatedTo !== placement.tag;
                    return {
                        ok: true,
                        summary: placement.tag === undefined
                            ? `Placed module ${id} at ${String(point.x)},${String(point.y)}.`
                            : `Placed module ${id} at ${String(point.x)},${String(point.y)} as ${placement.tag}${bumped ? ` (requested ${tag ?? 'auto'}, plugin allocated ${placement.allocatedTo})` : ''}; ${placement.positions ?? '?'} positions, one undo group.`,
                        data: { action, documentId, command, requestedTag: tag ?? null, placement, history, raw: result.text },
                        next: [{ tool: 'ecad_verify', args: { documentId }, why: 'confirm the device/terminal counts the module added; per-position XDATA cannot be printed back.' }],
                        coverage: {
                            complete: placement.tag !== undefined,
                            unverified: [
                                ...(placement.tag === undefined ? ['The plugin did not return a MODULE place sentence; read the history channel before claiming the placement.'] : []),
                                'Per-position MODULE/POS/TERM/PPOS XDATA cannot be dumped through the host; verify counts and the history line, not the XDATA.',
                                ...(bumped ? [`The tag was bumped to ${placement.allocatedTo ?? 'a new value'}; quote the plugin's tag, not the requested one.`] : []),
                            ],
                        },
                    };
                });
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}

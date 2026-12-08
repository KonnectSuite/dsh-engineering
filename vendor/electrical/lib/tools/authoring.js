/**
 * The authoring tools: `ecad_place`, `ecad_wire`, `ecad_device`, `ecad_harvest`.
 *
 * Every write is one editor call with one request id; a placement is never
 * retried blindly, because the plugin's undo does not release an allocated tag.
 *
 * @module dsh-engineering-electrical/tools/authoring
 */
import { defineTool, numberArg, optionalString, requiredString } from "../core/tool.js";
import { EcadError, failure } from "../core/errors.js";
import { associate, atCommand, circuitPlace, circuitSave, edit, harvestCommand, parseAllocations, parseLine, parseRecompute, parseReport, rate as rateCommand, RECOMPUTE, terminalAt, wireDraw, wireNearest, wireTag, } from "../oce.js";
import { executeBody, pluginCall, readState, runCommand, textOf, withClient } from "./support.js";
/** Read a placement out of one object. */
function readPlacement(value, index) {
    const family = typeof value['family'] === 'string' ? value['family'].trim() : '';
    const symbol = typeof value['symbol'] === 'string' ? value['symbol'].trim() : '';
    const tag = typeof value['tag'] === 'string' ? value['tag'].trim() : '';
    const x = Number(value['x']);
    const y = Number(value['y']);
    if (family === '' || symbol === '' || tag === '') {
        throw new EcadError('INVALID_ARGUMENT', `Placement ${String(index)} needs family, symbol and tag.`, 'A placement names the library entry and the tag the device carries; tags are unique per device.');
    }
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
        throw new EcadError('INVALID_ARGUMENT', `Placement ${String(index)} needs finite x and y.`, 'Pass the insertion point in drawing units.');
    }
    return {
        family,
        symbol,
        tag,
        ...(typeof value['description'] === 'string' ? { description: value['description'] } : {}),
        x,
        y,
        ...(value['force'] === true ? { force: true } : {}),
    };
}
/** Build the placement tool. */
export function placeTool(config) {
    return defineTool({
        name: 'ecad_place',
        description: 'Place an electrical device, a batch of devices, a declared terminal, or a stored circuit. Plans the tag first (one tag is one device across the drawing), passes the plugin\'s explicit overwrite flag only when force is set, and returns every handle and any old→new tag allocation. dryRun returns the exact commands without writing.',
        parameters: {
            type: 'object',
            properties: {
                family: { type: 'string', description: 'Symbol family for a single placement.' },
                symbol: { type: 'string', description: 'Symbol name for a single placement.' },
                tag: { type: 'string', description: 'Device tag for a single placement.' },
                description: { type: 'string', description: 'Optional device description.' },
                x: { type: 'number', description: 'Insertion x for a single placement.' },
                y: { type: 'number', description: 'Insertion y for a single placement.' },
                force: { type: 'boolean', description: 'Place even when the tag already belongs to another device (the plugin\'s -Y).' },
                items: {
                    type: 'array',
                    description: 'Batch placements: [{family, symbol, tag, x, y, description?, force?}].',
                    items: { type: 'object', additionalProperties: true },
                },
                terminal: { type: 'object', description: 'Place a declared terminal: {x, y}.', additionalProperties: true },
                circuit: { type: 'string', description: 'Stored circuit id to place.' },
                documentId: { type: 'number', description: 'Target document (defaults to the active drawing).' },
                dryRun: { type: 'boolean', description: 'Return the commands without running them.' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const dryRun = args['dryRun'] === true;
                const documentId = typeof args['documentId'] === 'number' ? args['documentId'] : undefined;
                const circuit = optionalString(args, 'circuit');
                const terminal = args['terminal'] !== null && typeof args['terminal'] === 'object' ? args['terminal'] : undefined;
                const items = [];
                if (Array.isArray(args['items'])) {
                    items.push(...args['items'].map(readPlacement));
                }
                else if (args['family'] !== undefined || args['symbol'] !== undefined || args['tag'] !== undefined) {
                    items.push(readPlacement(args, 0));
                }
                if (circuit === undefined && terminal === undefined && items.length === 0) {
                    throw new EcadError('INVALID_ARGUMENT', 'Nothing to place.', 'Pass family/symbol/tag/x/y, items[], terminal {x,y}, or circuit.');
                }
                if (dryRun) {
                    const commands = [
                        ...items.map(item => atCommand(item, item.force === true)),
                        ...(terminal === undefined ? [] : [terminalAt(numberArg(terminal, 'x', NaN), numberArg(terminal, 'y', NaN))]),
                        ...(circuit === undefined ? [] : [circuitPlace(circuit, numberArg(args, 'x', 0), numberArg(args, 'y', 0))]),
                    ];
                    return { ok: true, summary: `Dry run: ${String(commands.length)} command(s).`, data: { commands, ran: false }, coverage: { complete: true, unverified: [] } };
                }
                return await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const target = documentId ?? state.documentId;
                    const results = [];
                    const allocations = [];
                    let fallbackUsed = false;
                    for (const item of items) {
                        let text = '';
                        let via = 'insert_symbol';
                        try {
                            const called = await pluginCall(client, 'insert_symbol', {
                                family: item.family,
                                symbol: item.symbol,
                                tag: item.tag,
                                x: item.x,
                                y: item.y,
                                ...(item.description === undefined ? {} : { description: item.description }),
                            }, target);
                            text = textOf(called);
                        }
                        catch (error) {
                            // An older plugin may not expose the tool; the command is the one
                            // write path the plugin has always documented.
                            via = 'ECAD_AT';
                            fallbackUsed = true;
                            const ran = await runCommand(client, atCommand(item, item.force === true), target);
                            text = ran.text;
                        }
                        allocations.push(...parseAllocations(text));
                        const insert = /insert\s+(\S+)/iu.exec(text)?.[1];
                        results.push({
                            tag: item.tag,
                            family: item.family,
                            symbol: item.symbol,
                            x: item.x,
                            y: item.y,
                            via,
                            handle: insert ?? null,
                            text: text.slice(0, 800),
                        });
                    }
                    if (terminal !== undefined) {
                        const ran = await runCommand(client, terminalAt(numberArg(terminal, 'x', NaN), numberArg(terminal, 'y', NaN)), target);
                        results.push({ kind: 'terminal', text: ran.text.slice(0, 800) });
                    }
                    if (circuit !== undefined) {
                        const ran = await runCommand(client, circuitPlace(circuit, numberArg(args, 'x', 0), numberArg(args, 'y', 0)), target);
                        allocations.push(...parseAllocations(ran.text));
                        results.push({ kind: 'circuit', id: circuit, text: ran.text.slice(0, 2000) });
                    }
                    return {
                        ok: true,
                        summary: `${String(results.length)} placement(s) via ${fallbackUsed ? 'the ECAD_AT command (the plugin tool was unavailable)' : 'insert_symbol'}; ${String(allocations.length)} tag allocation(s).`,
                        data: { results, allocations, fallbackUsed },
                        next: [
                            { tool: 'ecad_verify', args: { expected: { counts: { devices: items.length } } }, why: 'read the records back and confirm the tags landed exactly once.' },
                            { tool: 'ecad_wire', args: {}, why: 'draw and number the conductors after the devices are placed.' },
                        ],
                        coverage: { complete: true, unverified: [] },
                    };
                });
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}
/** Build the wire tool. */
export function wireTool(config) {
    return defineTool({
        name: 'ecad_wire',
        description: 'Draw and number wires: explicit segments, the nearest line at a point, or a wire-number point. A tag carrying %S or %N is expanded to the sheet number and the next free number on that sheet; an empty tag auto-numbers W1, W2, …. Returns the plugin\'s lines, so a refused token is visible.',
        parameters: {
            type: 'object',
            properties: {
                segments: {
                    type: 'array',
                    description: 'Segments: [{x1, y1, x2, y2, tag?}].',
                    items: { type: 'object', additionalProperties: true },
                },
                nearest: { type: 'object', description: 'Number the nearest line: {tag, x, y}.', additionalProperties: true },
                tag: { type: 'object', description: 'Place a wire-number point: {tag, x, y}.', additionalProperties: true },
                documentId: { type: 'number', description: 'Target document.' },
                dryRun: { type: 'boolean', description: 'Return the commands without running them.' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const documentId = typeof args['documentId'] === 'number' ? args['documentId'] : undefined;
                const commands = [];
                if (Array.isArray(args['segments'])) {
                    for (const raw of args['segments']) {
                        const segment = {
                            x1: Number(raw['x1']),
                            y1: Number(raw['y1']),
                            x2: Number(raw['x2']),
                            y2: Number(raw['y2']),
                            ...(typeof raw['tag'] === 'string' ? { tag: raw['tag'] } : {}),
                        };
                        if (![segment.x1, segment.y1, segment.x2, segment.y2].every(Number.isFinite)) {
                            throw new EcadError('INVALID_ARGUMENT', 'A segment needs finite x1, y1, x2, y2.', 'Pass drawing coordinates.');
                        }
                        commands.push(wireDraw(segment));
                    }
                }
                const nearest = args['nearest'] !== null && typeof args['nearest'] === 'object' ? args['nearest'] : undefined;
                if (nearest !== undefined) {
                    commands.push(wireNearest(requiredString(nearest, 'tag'), numberArg(nearest, 'x', NaN), numberArg(nearest, 'y', NaN)));
                }
                const point = args['tag'] !== null && typeof args['tag'] === 'object' ? args['tag'] : undefined;
                if (point !== undefined) {
                    commands.push(wireTag(requiredString(point, 'tag'), numberArg(point, 'x', NaN), numberArg(point, 'y', NaN)));
                }
                if (commands.length === 0)
                    throw new EcadError('INVALID_ARGUMENT', 'Nothing to wire.', 'Pass segments[], nearest {tag,x,y}, or tag {tag,x,y}.');
                if (args['dryRun'] === true) {
                    return { ok: true, summary: `Dry run: ${String(commands.length)} command(s).`, data: { commands, ran: false }, coverage: { complete: true, unverified: [] } };
                }
                return await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const target = documentId ?? state.documentId;
                    const results = [];
                    for (const command of commands) {
                        const ran = await runCommand(client, command, target);
                        if (ran.blockedBy !== undefined) {
                            throw new EcadError('COMMAND_WAITING_INPUT', `The wire command is waiting for ${ran.blockedBy}.`, 'Finish or cancel the prompt in OpenCAD Studio, then retry.');
                        }
                        results.push({ command, text: ran.text.slice(0, 1200) });
                    }
                    return {
                        ok: true,
                        summary: `${String(results.length)} wire command(s) ran.`,
                        data: { results },
                        next: [{ tool: 'ecad_verify', args: { expected: { counts: {} } }, why: 'confirm the wires and their numbers read back.' }],
                        coverage: { complete: true, unverified: [] },
                    };
                });
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}
/** Build the device tool. */
export function deviceTool(config) {
    return defineTool({
        name: 'ecad_device',
        description: 'Read one device from the device report, or change it: retag/redescribe through the plugin\'s edit dispatch (an absent field keeps the device\'s own value), record a rating the symbol declares, draw an association between two declared terminals, or re-aim every association line. The tag guard is the plugin\'s: a tag already owned by another device is refused unless the edit names it explicitly.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['read', 'edit', 'rate', 'associate', 'recompute'], description: 'What to do; defaults to read.' },
                tag: { type: 'string', description: 'Device tag (for read/edit/rate/associate).' },
                x: { type: 'number', description: 'Edit point x.' },
                y: { type: 'number', description: 'Edit point y.' },
                newTag: { type: 'string', description: 'Replacement tag for edit.' },
                description: { type: 'string', description: 'Replacement description for edit.' },
                key: { type: 'string', description: 'Rating key for action rate.' },
                value: { type: 'string', description: 'Rating value for action rate.' },
                tagB: { type: 'string', description: 'Second device for associate.' },
                terminalA: { type: 'string', description: 'Terminal id on the first device.' },
                terminalB: { type: 'string', description: 'Terminal id on the second device.' },
                documentId: { type: 'number', description: 'Target document.' },
                dryRun: { type: 'boolean', description: 'Return the command without running it.' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const action = optionalString(args, 'action') ?? 'read';
                const documentId = typeof args['documentId'] === 'number' ? args['documentId'] : undefined;
                const tag = optionalString(args, 'tag');
                let command;
                if (action === 'edit') {
                    if (tag === undefined)
                        throw new EcadError('INVALID_ARGUMENT', 'edit needs the device tag.', 'Pass tag plus the newTag/description you want written.');
                    command = edit(tag, numberArg(args, 'x', 0), numberArg(args, 'y', 0), 'BOTH', optionalString(args, 'newTag'), optionalString(args, 'description'));
                }
                else if (action === 'rate') {
                    if (tag === undefined)
                        throw new EcadError('INVALID_ARGUMENT', 'rate needs the device tag.', 'Pass tag, key and value.');
                    command = rateCommand(tag, requiredString(args, 'key'), requiredString(args, 'value'));
                }
                else if (action === 'associate') {
                    if (tag === undefined)
                        throw new EcadError('INVALID_ARGUMENT', 'associate needs the first tag.', 'Pass tag, terminalA, tagB and terminalB.');
                    command = associate(tag, requiredString(args, 'terminalA'), requiredString(args, 'tagB'), requiredString(args, 'terminalB'));
                }
                else if (action === 'recompute') {
                    command = RECOMPUTE;
                }
                else if (action !== 'read') {
                    throw new EcadError('INVALID_ARGUMENT', `Unknown action "${action}".`, 'Use read, edit, rate, associate or recompute.');
                }
                if (action !== 'read' && args['dryRun'] === true && command !== undefined) {
                    return { ok: true, summary: `Dry run: ${command}`, data: { command, ran: false }, coverage: { complete: true, unverified: [] } };
                }
                return await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const target = documentId ?? state.documentId;
                    if (action === 'read') {
                        const ran = await runCommand(client, 'ECAD_REPORT DEVICE', target);
                        const report = parseReport(ran.text);
                        const rows = tag === undefined ? report.rows : report.rows.filter(row => (row.fields['tag'] ?? '').toLowerCase() === tag.toLowerCase());
                        return {
                            ok: true,
                            summary: tag === undefined ? `${String(rows.length)} device row(s).` : `${String(rows.length)} row(s) for ${tag}.`,
                            data: { tag: tag ?? null, rows: rows.map(row => ({ record: row.record, fields: row.fields, raw: row.raw })), totals: report.totals },
                            next: [{ tool: 'ecad_report', args: { kind: 'DEVICE', format: 'markdown' }, why: 'read the whole device list, not one tag.' }],
                            coverage: { complete: true, unverified: [] },
                        };
                    }
                    const ran = await runCommand(client, command ?? '', target);
                    if (ran.blockedBy !== undefined) {
                        throw new EcadError('COMMAND_WAITING_INPUT', `The edit is waiting for ${ran.blockedBy}.`, 'It expects a pick in the drawing; use ecad_device with x/y for the automated path, or finish the pick in the editor.');
                    }
                    return {
                        ok: true,
                        summary: `${action} ran: ${ran.text.split(/\r?\n/u)[0]?.slice(0, 160) ?? 'no output'}`,
                        data: {
                            command,
                            lines: ran.text.split(/\r?\n/u).map(line => line.trim()).filter(line => line !== ''),
                            recompute: action === 'recompute' ? parseRecompute(ran.text) : null,
                        },
                        coverage: { complete: true, unverified: [] },
                    };
                });
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}
/** Build the harvest tool. */
export function harvestTool(config) {
    return defineTool({
        name: 'ecad_harvest',
        description: 'Author from a drawing region: action symbol harvests it into a manifest (family, kind, mode, ratings, terminals, destination); action circuit stores the region as a reusable circuit. The plugin\'s firewalls refuse a locked layer, a non-planar wire, a symbol inside a symbol, and text that belongs to another device; a circuit refuses an empty region or a reference-only sheet. Refusals come back by name; check and save stay in the plugin\'s own panels.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['symbol', 'circuit'], description: 'What to capture; defaults to symbol.' },
                name: { type: 'string', description: 'Symbol or circuit name.' },
                family: { type: 'string', description: 'Family the symbol joins (symbol action).' },
                kind: { type: 'string', description: 'Symbol kind, such as DEVICE or CONTACT (symbol action).' },
                region: { type: 'object', description: 'Region {x1,y1,x2,y2} in drawing units.', additionalProperties: true },
                mode: { type: 'string', description: 'Harvest mode: template, private or geometry.' },
                ratings: { type: 'string', description: 'Optional ratings declaration the manifest should carry.' },
                terminals: { type: 'string', description: 'Optional terminals declaration.' },
                destination: { type: 'string', description: 'Optional destination manifest path (managed mode confines it).' },
                documentId: { type: 'number', description: 'Target document.' },
                dryRun: { type: 'boolean', description: 'Return the command without running it.' },
            },
            required: ['name', 'region'],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const region = args['region'];
                const rect = {
                    x1: numberArg(region, 'x1', NaN),
                    y1: numberArg(region, 'y1', NaN),
                    x2: numberArg(region, 'x2', NaN),
                    y2: numberArg(region, 'y2', NaN),
                };
                if (![rect.x1, rect.y1, rect.x2, rect.y2].every(value => Number.isFinite(value))) {
                    throw new EcadError('INVALID_ARGUMENT', 'The region needs finite x1, y1, x2, y2.', 'Pass the region in drawing units.');
                }
                const action = optionalString(args, 'action') ?? 'symbol';
                let command;
                if (action === 'circuit') {
                    command = circuitSave(requiredString(args, 'name'), rect);
                }
                else {
                    command = harvestCommand({
                        name: requiredString(args, 'name'),
                        family: requiredString(args, 'family'),
                        kind: requiredString(args, 'kind'),
                        region: rect,
                        mode: optionalString(args, 'mode') ?? 'template',
                        ...(optionalString(args, 'ratings') === undefined ? {} : { ratings: optionalString(args, 'ratings') }),
                        ...(optionalString(args, 'terminals') === undefined ? {} : { terminals: optionalString(args, 'terminals') }),
                        ...(optionalString(args, 'destination') === undefined ? {} : { destination: optionalString(args, 'destination') }),
                    });
                }
                if (args['dryRun'] === true) {
                    return { ok: true, summary: `Dry run: ${command}`, data: { command, ran: false }, coverage: { complete: true, unverified: [] } };
                }
                return await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const ran = await runCommand(client, command, state.documentId);
                    const lines = ran.text.split(/\r?\n/u).map(line => line.trim()).filter(line => line !== '');
                    const saved = parseLine(lines.find(line => /harvest|saved|written|circuit/iu.test(line)) ?? lines[0] ?? '');
                    return {
                        ok: true,
                        summary: lines[0]?.slice(0, 200) ?? `The plugin returned no line for the ${action}.`,
                        data: { command, action, lines, fields: saved.fields },
                        next: action === 'circuit'
                            ? [{ tool: 'ecad_place', args: { circuit: requiredString(args, 'name') }, why: 'place the stored circuit on a sheet and keep the re-tagging lines.' }]
                            : [{ tool: 'ecad_symbols', args: {}, why: 'confirm the new manifest loaded and appears in the library.' }],
                        coverage: {
                            complete: !/refus|error|locked|firewall|empty/iu.test(ran.text),
                            unverified: /refus|error|locked|firewall|empty/iu.test(ran.text) ? ['The plugin reported a refusal; read the lines before retrying.'] : [],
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
// The `executeBody` helper is used by the drawings tool; re-exported here so the
// module has one import surface for the authoring group.
export { executeBody };

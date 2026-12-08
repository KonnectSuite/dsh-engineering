/**
 * The CAD group: `ecad_draw`, `ecad_edit`, `ecad_annotate`, `ecad_layers`,
 * `ecad_blocks`, `ecad_layout`, `ecad_plot`, `ecad_measure`.
 *
 * These are thin, convention-bearing wrappers. The geometry, the layer table
 * and the layout engine are the editor's; the wrapper supplies the house
 * defaults the skills teach, one undo step per call, managed-mode path
 * confinement and a readable result.
 *
 * @module dsh-engineering-electrical/tools/drawing
 */
import { mkdir } from 'node:fs/promises';
import { dirname, isAbsolute, resolve } from 'node:path';
import { defineTool, numberArg, optionalString, requiredString } from "../core/tool.js";
import { EcadError, failure } from "../core/errors.js";
import { annotationToEntities, LAYER_SCHEME, layerCreateCommand, layerUpdate, newRequestId, pageSetupRequest, plotRequest, primitiveToEntity, } from "../cad.js";
import { execute, insideWorkFolder, readState, runCommand, withClient } from "./support.js";
/** Read one point from an argument. */
function point(value, name) {
    if (!Array.isArray(value) || value.length < 2 || !Number.isFinite(Number(value[0])) || !Number.isFinite(Number(value[1]))) {
        throw new EcadError('INVALID_ARGUMENT', `"${name}" must be a point [x, y].`, `Pass ${name} as two finite numbers.`);
    }
    return [Number(value[0]), Number(value[1])];
}
/** Build the draw tool. */
export function drawTool(config) {
    return defineTool({
        name: 'ecad_draw',
        description: 'Draw geometry from a declarative list: line, polyline, rectangle, polygon, circle, arc, spline, point, solid or hatch. Rectangles and polygons become closed LwPolylines because the host has no rectangle entity; a hatch boundary must be a closed ring. Missing layers are auto-created and reported. One undo step; returns every handle.',
        parameters: {
            type: 'object',
            properties: {
                entities: {
                    type: 'array',
                    description: 'Primitives: [{type, ...}]. See the tool description for each type\'s fields.',
                    items: { type: 'object', additionalProperties: true },
                },
                layer: { type: 'string', description: 'Default layer for primitives that name none.' },
                documentId: { type: 'number', description: 'Target document.' },
                dryRun: { type: 'boolean', description: 'Validate and return the host definitions without writing.' },
            },
            required: ['entities'],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                if (!Array.isArray(args['entities']) || args['entities'].length === 0) {
                    throw new EcadError('INVALID_ARGUMENT', 'entities must be a non-empty array.', 'Pass at least one primitive.');
                }
                const defaultLayer = optionalString(args, 'layer');
                const entities = args['entities'].map((raw, index) => {
                    const type = String(raw['type'] ?? '');
                    const primitive = toPrimitive(type, raw, index);
                    const entity = primitiveToEntity(primitive);
                    if (defaultLayer !== undefined && entity['layer'] === undefined)
                        entity['layer'] = defaultLayer;
                    return entity;
                });
                if (args['dryRun'] === true) {
                    return { ok: true, summary: `Dry run: ${String(entities.length)} entity definition(s) validated.`, data: { entities, ran: false }, coverage: { complete: true, unverified: [] } };
                }
                return await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const result = await execute(client, 'entities_create', { entities }, numberArg(args, 'documentId', state.documentId ?? 0) || undefined);
                    const value = result;
                    const handles = value !== undefined && Array.isArray(value['handles']) ? value['handles'].map(String) : [];
                    return {
                        ok: true,
                        summary: `Created ${String(value?.['created'] ?? handles.length)} entity(ies)${Array.isArray(value?.['layers_created']) && value['layers_created'].length > 0 ? `, auto-created ${value['layers_created'].map(String).join(', ')}` : ''}.`,
                        data: { handles, created: value?.['created'] ?? handles.length, layersCreated: value?.['layers_created'] ?? [], result },
                        next: [{ tool: 'ecad_annotate', args: {}, why: 'add the tag, note and dimension text that make the geometry a drawing.' }],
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
/** Convert one loose record into the typed primitive. */
function toPrimitive(type, raw, index) {
    const layer = typeof raw['layer'] === 'string' ? raw['layer'] : undefined;
    const withLayer = layer === undefined ? {} : { layer };
    switch (type) {
        case 'line':
            return { type: 'line', start: point(raw['start'], `entities[${String(index)}].start`), end: point(raw['end'], `entities[${String(index)}].end`), ...withLayer, ...(typeof raw['color'] === 'number' ? { color: raw['color'] } : {}) };
        case 'circle':
            return { type: 'circle', center: point(raw['center'], `entities[${String(index)}].center`), radius: Number(raw['radius']), ...withLayer };
        case 'arc':
            return { type: 'arc', center: point(raw['center'], `entities[${String(index)}].center`), radius: Number(raw['radius']), start_angle_deg: Number(raw['start_angle_deg'] ?? raw['startAngleDeg'] ?? 0), end_angle_deg: Number(raw['end_angle_deg'] ?? raw['endAngleDeg'] ?? 90), ...withLayer };
        case 'polyline':
            return { type: 'polyline', vertices: readVertices(raw['vertices'], `entities[${String(index)}].vertices`), closed: raw['closed'] === true, ...withLayer };
        case 'rectangle':
            return { type: 'rectangle', corner: point(raw['corner'], `entities[${String(index)}].corner`), opposite: point(raw['opposite'], `entities[${String(index)}].opposite`), ...withLayer };
        case 'polygon':
            return { type: 'polygon', center: point(raw['center'], `entities[${String(index)}].center`), radius: Number(raw['radius']), sides: Math.trunc(Number(raw['sides'])), ...withLayer };
        case 'point':
            return { type: 'point', location: point(raw['location'], `entities[${String(index)}].location`), ...withLayer };
        case 'solid':
            return { type: 'solid', corners: readVertices(raw['corners'], `entities[${String(index)}].corners`), ...withLayer };
        case 'hatch':
            return { type: 'hatch', boundary: readVertices(raw['boundary'], `entities[${String(index)}].boundary`), ...(raw['solid'] === true ? { solid: true } : {}), ...(typeof raw['pattern'] === 'string' ? { pattern: raw['pattern'] } : {}), ...(typeof raw['pattern_scale'] === 'number' ? { pattern_scale: raw['pattern_scale'] } : {}), ...(typeof raw['pattern_angle_deg'] === 'number' ? { pattern_angle_deg: raw['pattern_angle_deg'] } : {}), ...withLayer };
        case 'spline':
            return { type: 'spline', fit_points: readVertices(raw['fit_points'] ?? raw['fitPoints'], `entities[${String(index)}].fit_points`), ...withLayer };
        default:
            throw new EcadError('INVALID_ARGUMENT', `entities[${String(index)}].type "${type}" is not a primitive this tool draws.`, 'Use line, polyline, rectangle, polygon, circle, arc, spline, point, solid or hatch; a dimension is an annotation command, not an entity.');
    }
}
/** Read a vertex list. */
function readVertices(value, name) {
    if (!Array.isArray(value) || value.length < 2)
        throw new EcadError('INVALID_ARGUMENT', `"${name}" must hold at least two points.`, 'Pass [[x, y], …].');
    return value.map((entry, index) => point(entry, `${name}[${String(index)}]`));
}
/** Build the edit tool. */
export function editTool(config) {
    return defineTool({
        name: 'ecad_edit',
        description: 'Change existing entities: move, copy, rotate, scale, mirror, rectangular array, delete, set common properties (layer, colour, linetype, visibility), select by handle/window/filter, or undo/redo. One undo step for a batch of handles.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['move', 'copy', 'rotate', 'scale', 'mirror', 'array', 'delete', 'properties', 'select', 'undo', 'redo'], description: 'What to do.' },
                handles: { type: 'array', description: 'Entity handles to change or select.', items: { type: 'string' } },
                vector: { type: 'array', description: 'move/copy displacement [dx, dy] or [dx, dy, dz].', items: { type: 'number' } },
                center: { type: 'array', description: 'rotate/scale base point [x, y].', items: { type: 'number' } },
                angleDeg: { type: 'number', description: 'rotate angle in degrees CCW.' },
                factor: { type: 'number', description: 'scale factor, nonzero.' },
                axis: { type: 'array', description: 'mirror axis [[x1,y1],[x2,y2]].', items: { type: 'array' } },
                copy: { type: 'boolean', description: 'mirror/copy: keep the originals.' },
                rows: { type: 'number', description: 'array rows.' },
                columns: { type: 'number', description: 'array columns.' },
                rowSpacing: { type: 'number', description: 'array row spacing.' },
                columnSpacing: { type: 'number', description: 'array column spacing.' },
                layer: { type: 'string', description: 'properties/select: layer name.' },
                color: { type: 'number', description: 'properties: ACI colour index.' },
                linetype: { type: 'string', description: 'properties: linetype name.' },
                invisible: { type: 'boolean', description: 'properties: visibility.' },
                window: { type: 'array', description: 'select: [x1,y1,x2,y2].', items: { type: 'number' } },
                crossing: { type: 'boolean', description: 'select: include what the window crosses.' },
                type: { type: 'string', description: 'select: entity type filter.' },
                clear: { type: 'boolean', description: 'select: clear the current selection first.' },
                documentId: { type: 'number', description: 'Target document.' },
            },
            required: ['action'],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const action = requiredString(args, 'action');
                return await withClient(config, args, async (client) => {
                    if (action === 'undo' || action === 'redo') {
                        const result = await execute(client, action, {});
                        return { ok: true, summary: `${action} ran.`, data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'select') {
                        const window = Array.isArray(args['window']) ? args['window'].map(Number) : undefined;
                        const result = await execute(client, 'select', {
                            ...(Array.isArray(args['handles']) ? { handles: args['handles'].map(String) } : {}),
                            ...(optionalString(args, 'layer') === undefined ? {} : { layer: optionalString(args, 'layer') }),
                            ...(optionalString(args, 'type') === undefined ? {} : { type: optionalString(args, 'type') }),
                            ...(window === undefined ? {} : { window }),
                            ...(args['crossing'] === true ? { crossing: true } : {}),
                            ...(args['clear'] === true ? { clear: true } : {}),
                        }, numberArg(args, 'documentId', 0) || undefined);
                        return { ok: true, summary: 'Selection updated.', data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    const handles = args['handles']?.map(String) ?? [];
                    if (handles.length === 0)
                        throw new EcadError('INVALID_ARGUMENT', `${action} needs handles.`, 'Pass the handles returned by ecad_draw, ecad_place or ecad_edit select.');
                    const documentId = numberArg(args, 'documentId', 0) || undefined;
                    if (action === 'delete') {
                        const result = await execute(client, 'entities_delete', { handles }, documentId);
                        return { ok: true, summary: `Deleted or skipped ${String(handles.length)} handle(s).`, data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'properties') {
                        const result = await execute(client, 'entities_set', {
                            handles,
                            ...(optionalString(args, 'layer') === undefined ? {} : { layer: optionalString(args, 'layer') }),
                            ...(typeof args['color'] === 'number' ? { color: args['color'] } : {}),
                            ...(optionalString(args, 'linetype') === undefined ? {} : { linetype: optionalString(args, 'linetype') }),
                            ...(typeof args['invisible'] === 'boolean' ? { invisible: args['invisible'] } : {}),
                        }, documentId);
                        return { ok: true, summary: 'Properties set in one undo step.', data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    const fields = { handles, action };
                    if (action === 'move' || action === 'copy')
                        fields['vector'] = args['vector']?.map(Number);
                    if (action === 'rotate') {
                        fields['center'] = args['center']?.map(Number);
                        fields['angle_deg'] = Number(args['angleDeg'] ?? 0);
                    }
                    if (action === 'scale') {
                        fields['center'] = args['center']?.map(Number);
                        fields['factor'] = Number(args['factor'] ?? 1);
                    }
                    if (action === 'mirror') {
                        fields['axis'] = args['axis'];
                        if (args['copy'] === true)
                            fields['copy'] = true;
                    }
                    if (action === 'array') {
                        fields['rows'] = Math.trunc(Number(args['rows'] ?? 1));
                        fields['columns'] = Math.trunc(Number(args['columns'] ?? 1));
                        fields['row_spacing'] = Number(args['rowSpacing'] ?? 0);
                        fields['column_spacing'] = Number(args['columnSpacing'] ?? 0);
                    }
                    const result = await execute(client, 'entities_transform', fields, documentId);
                    return { ok: true, summary: `${action} ran on ${String(handles.length)} handle(s).`, data: { result }, coverage: { complete: true, unverified: [] } };
                });
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}
/** Build the annotate tool. */
export function annotateTool(config) {
    return defineTool({
        name: 'ecad_annotate',
        description: 'Add text, MText, leaders and dimensions. Text defaults to the paper-height rule (2.5 mm at the sheet scale) and the ECAD-NOTES layer; dimensions run the editor\'s DIM* commands (linear, aligned, baseline, continue) because the host has no dimension-entity creation op, and return the commands\' lines. Radius/diameter need an entity pick and are refused with that fix.',
        parameters: {
            type: 'object',
            properties: {
                annotations: {
                    type: 'array',
                    description: 'Text/MText/leader annotations: [{type, value|text, position|points, height?, layer?}].',
                    items: { type: 'object', additionalProperties: true },
                },
                dimensions: {
                    type: 'array',
                    description: 'Dimensions: [{kind:"linear"|"aligned"|"baseline"|"continue", points:[[x,y],…]}] (three points for linear/aligned).',
                    items: { type: 'object', additionalProperties: true },
                },
                layer: { type: 'string', description: 'Default layer for the annotations.' },
                textHeight: { type: 'number', description: 'Default text height in drawing units (default 2.5).' },
                scaleDenominator: { type: 'number', description: 'Sheet scale denominator; multiplies textHeight when set.' },
                documentId: { type: 'number', description: 'Target document.' },
                dryRun: { type: 'boolean', description: 'Validate and return the definitions and commands without writing.' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const defaultLayer = optionalString(args, 'layer') ?? 'ECAD-NOTES';
                const scale = Number(args['scaleDenominator'] ?? 0);
                const baseHeight = Number(args['textHeight'] ?? 2.5);
                const height = scale > 0 ? baseHeight * scale : baseHeight;
                const entities = [];
                for (const raw of args['annotations'] ?? []) {
                    const rawType = String(raw['type'] ?? '');
                    const annotation = rawType === 'text'
                        ? { type: 'text', value: requiredString(raw, 'value'), position: point(raw['position'], 'position'), height: Number(raw['height'] ?? height), ...(typeof raw['rotation_deg'] === 'number' ? { rotation_deg: raw['rotation_deg'] } : {}), ...(optionalString(raw, 'layer') === undefined ? {} : { layer: optionalString(raw, 'layer') }) }
                        : rawType === 'mtext'
                            ? { type: 'mtext', value: requiredString(raw, 'value'), position: point(raw['position'], 'position'), height: Number(raw['height'] ?? height), ...(typeof raw['width'] === 'number' ? { width: raw['width'] } : {}), ...(optionalString(raw, 'layer') === undefined ? {} : { layer: optionalString(raw, 'layer') }) }
                            : rawType === 'leader'
                                ? { type: 'leader', points: readVertices(raw['points'], 'points'), text: requiredString(raw, 'text'), height: Number(raw['height'] ?? height), ...(optionalString(raw, 'layer') === undefined ? {} : { layer: optionalString(raw, 'layer') }) }
                                : (() => { throw new EcadError('INVALID_ARGUMENT', `Annotation type "${rawType}" is not text, mtext or leader.`, 'Use text, mtext or leader; a dimension goes in dimensions[].'); })();
                    entities.push(...annotationToEntities(annotation, defaultLayer));
                }
                const commands = [];
                for (const raw of args['dimensions'] ?? []) {
                    const kind = String(raw['kind'] ?? 'linear').toLowerCase();
                    const command = kind === 'linear' ? 'DIMLINEAR' : kind === 'aligned' ? 'DIMALIGNED' : kind === 'baseline' ? 'DIMBASELINE' : kind === 'continue' ? 'DIMCONTINUE' : undefined;
                    if (command === undefined) {
                        throw new EcadError('INVALID_ARGUMENT', `Dimension kind "${kind}" is not supported here.`, 'Use linear, aligned, baseline or continue; radius and diameter need the editor\'s entity pick.');
                    }
                    const points = readVertices(raw['points'], 'dimension points');
                    commands.push(`${command} ${points.map(vertex => `${vertex[0]},${vertex[1]}`).join(' ')}`);
                }
                if (entities.length === 0 && commands.length === 0)
                    throw new EcadError('INVALID_ARGUMENT', 'Nothing to annotate.', 'Pass annotations[] or dimensions[].');
                if (args['dryRun'] === true) {
                    return { ok: true, summary: `Dry run: ${String(entities.length)} entity(ies), ${String(commands.length)} dimension command(s).`, data: { entities, commands, ran: false }, coverage: { complete: true, unverified: [] } };
                }
                return await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const target = numberArg(args, 'documentId', state.documentId ?? 0) || undefined;
                    const result = entities.length === 0 ? undefined : await execute(client, 'entities_create', { entities }, target);
                    const dimensionLines = [];
                    for (const command of commands) {
                        const ran = await runCommand(client, command, target);
                        dimensionLines.push({ command, text: ran.text.slice(0, 800) });
                    }
                    const value = result;
                    return {
                        ok: true,
                        summary: `Created ${String(value?.['created'] ?? entities.length)} annotation entity(ies); ${String(dimensionLines.length)} dimension command(s).`,
                        data: { handles: value?.['handles'] ?? [], dimensions: dimensionLines },
                        next: [{ tool: 'ecad_measure', args: { action: 'query' }, why: 'confirm the annotation and dimension entities are where you intended.' }],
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
/** Build the layers tool. */
export function layersTool(config) {
    return defineTool({
        name: 'ecad_layers',
        description: 'Set up or read the layer scheme. Action ensure creates the eight ECAD layers (wires, devices, tags, wire numbers, notes, dimensions, border, xref) and sets colour/linetype; list reads the layer table; set changes one layer; current sets CLAYER. The scheme is the one the cad-drafting skill teaches, not a guess from the drawing.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['ensure', 'list', 'set', 'current'], description: 'What to do; defaults to list.' },
                layers: { type: 'array', description: 'Layer specs for ensure: [{name, color, linetype?, description?}].', items: { type: 'object', additionalProperties: true } },
                name: { type: 'string', description: 'Layer name for set/current.' },
                current: { type: 'string', description: 'Layer to make current after ensure.' },
                documentId: { type: 'number', description: 'Target document.' },
                dryRun: { type: 'boolean', description: 'Return the commands without writing.' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const action = optionalString(args, 'action') ?? 'list';
                return await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const target = numberArg(args, 'documentId', state.documentId ?? 0) || undefined;
                    if (action === 'list') {
                        const result = await client.callOk('ocs_read', { op: 'records', collection: 'layers' });
                        return { ok: true, summary: 'Layer table read.', data: { layers: result.value }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'current') {
                        const name = requiredString(args, 'name');
                        const result = await execute(client, 'sysvar', { set: { clayer: name } }, target);
                        return { ok: true, summary: `CLAYER set to ${name}.`, data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'set') {
                        const name = requiredString(args, 'name');
                        const updates = [];
                        if (typeof args['color'] === 'number')
                            updates.push({ path: '/color', value: { Index: args['color'] } });
                        if (typeof args['linetype'] === 'string')
                            updates.push({ path: '/linetype', value: args['linetype'] });
                        if (updates.length === 0)
                            throw new EcadError('INVALID_ARGUMENT', 'set needs colour or linetype.', 'Pass color and/or linetype with the layer name.');
                        const result = await execute(client, 'set_properties', { collection: 'layers', name, updates }, target);
                        return { ok: true, summary: `Layer ${name} updated.`, data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    const specs = Array.isArray(args['layers'])
                        ? args['layers'].map(raw => ({
                            name: requiredString(raw, 'name'),
                            color: typeof raw['color'] === 'number' ? raw['color'] : 7,
                            linetype: typeof raw['linetype'] === 'string' ? raw['linetype'] : 'CONTINUOUS',
                            description: typeof raw['description'] === 'string' ? raw['description'] : '',
                        }))
                        : [...LAYER_SCHEME];
                    const commands = specs.map(spec => layerCreateCommand(spec));
                    if (args['dryRun'] === true) {
                        return { ok: true, summary: `Dry run: ${String(commands.length)} layer command(s).`, data: { commands, ran: false }, coverage: { complete: true, unverified: [] } };
                    }
                    const created = [];
                    for (const spec of specs) {
                        try {
                            await runCommand(client, layerCreateCommand(spec), target);
                            created.push(spec.name);
                        }
                        catch {
                            // An existing layer cannot be created again; the update below is
                            // what actually sets its colour and linetype.
                        }
                        try {
                            await execute(client, 'set_properties', layerUpdate(spec), target);
                        }
                        catch {
                            // A host that refuses record updates still has the layer; the
                            // table read below reports what exists.
                        }
                    }
                    if (optionalString(args, 'current') !== undefined) {
                        await execute(client, 'sysvar', { set: { clayer: optionalString(args, 'current') } }, target);
                    }
                    const table = await client.callOk('ocs_read', { op: 'records', collection: 'layers' });
                    return {
                        ok: true,
                        summary: `${String(created.length)} layer(s) ensured${optionalString(args, 'current') === undefined ? '' : `, current ${String(optionalString(args, 'current'))}`}.`,
                        data: { created, layers: table.value },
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
/** Build the blocks tool. */
export function blocksTool(config) {
    return defineTool({
        name: 'ecad_blocks',
        description: 'Work with block definitions and references: define a block from entities, insert one with attribute values, list definitions, read or write XDATA, export a block or handle set to DWG/DXF, or delete a definition. Attributes and XDATA are how the electrical records travel with a symbol, so a block is never exploded.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['define', 'insert', 'list', 'xdata', 'export', 'delete'], description: 'What to do.' },
                name: { type: 'string', description: 'Block name.' },
                handles: { type: 'array', description: 'Handles for define, xdata or export.', items: { type: 'string' } },
                base: { type: 'array', description: 'Block base point [x, y].', items: { type: 'number' } },
                position: { type: 'array', description: 'Insertion point [x, y].', items: { type: 'number' } },
                scale: { type: 'number', description: 'Insert scale (number).' },
                rotationDeg: { type: 'number', description: 'Insert rotation in degrees.' },
                attributes: { type: 'object', description: 'Attribute values: {TAG: value}.', additionalProperties: true },
                app: { type: 'string', description: 'XDATA application name (default ECAD).' },
                data: { type: 'array', description: 'XDATA entries [{code, value}].', items: { type: 'object', additionalProperties: true } },
                path: { type: 'string', description: 'Export path for action export.' },
                force: { type: 'boolean', description: 'delete: erase the referencing inserts too.' },
                documentId: { type: 'number', description: 'Target document.' },
            },
            required: ['action'],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const action = requiredString(args, 'action');
                return await withClient(config, args, async (client, _managed, workFolder) => {
                    const state = await readState(client);
                    const target = numberArg(args, 'documentId', state.documentId ?? 0) || undefined;
                    if (action === 'list') {
                        const result = await client.callOk('ocs_read', { op: 'blocks' });
                        return { ok: true, summary: 'Block definitions read.', data: { blocks: result.value }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'define') {
                        const name = requiredString(args, 'name');
                        const handles = args['handles']?.map(String) ?? [];
                        if (handles.length === 0)
                            throw new EcadError('INVALID_ARGUMENT', 'define needs handles.', 'Pass the entities that form the block.');
                        const base = Array.isArray(args['base']) ? args['base'].map(Number) : [0, 0];
                        const result = await execute(client, 'block_define', { name, handles, base }, target);
                        return { ok: true, summary: `Block ${name} defined from ${String(handles.length)} entity(ies).`, data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'insert') {
                        const name = requiredString(args, 'name');
                        const position = Array.isArray(args['position']) ? args['position'].map(Number) : [0, 0, 0];
                        const entity = { type: 'Insert', block: name, position };
                        if (typeof args['scale'] === 'number')
                            entity['scale'] = args['scale'];
                        if (typeof args['rotationDeg'] === 'number')
                            entity['rotation_deg'] = args['rotationDeg'];
                        if (args['attributes'] !== null && typeof args['attributes'] === 'object')
                            entity['attributes'] = args['attributes'];
                        const result = await execute(client, 'entities_create', { entities: [entity] }, target);
                        return { ok: true, summary: `Inserted ${name}.`, data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'xdata') {
                        const handles = args['handles']?.map(String) ?? [];
                        if (handles.length === 0)
                            throw new EcadError('INVALID_ARGUMENT', 'xdata needs handles.', 'Pass the entity handles whose records you want.');
                        if (Array.isArray(args['data'])) {
                            const result = await execute(client, 'xdata_set', { handles, app: optionalString(args, 'app') ?? 'ECAD', data: args['data'] }, target);
                            return { ok: true, summary: `XDATA written on ${String(handles.length)} handle(s).`, data: { result }, coverage: { complete: true, unverified: [] } };
                        }
                        const result = await client.callOk('ocs_read', { op: 'xdata_get', app: optionalString(args, 'app') ?? 'ECAD', handles });
                        return { ok: true, summary: 'XDATA read.', data: { xdata: result.value }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'export') {
                        const path = requiredString(args, 'path');
                        const absolute = insideWorkFolder(isAbsolute(path) ? path : resolve(workFolder ?? process.cwd(), path), workFolder);
                        await mkdir(dirname(absolute), { recursive: true });
                        const handles = args['handles']?.map(String) ?? [];
                        const result = await execute(client, 'wblock', { path: absolute, ...(handles.length > 0 ? { handles } : {}), overwrite: args['force'] === true }, target);
                        return { ok: true, summary: `Exported to ${absolute}.`, data: { path: absolute, result }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'delete') {
                        const name = requiredString(args, 'name');
                        const result = await execute(client, 'block_delete', { name, force: args['force'] === true }, target);
                        return { ok: true, summary: `Block ${name} deleted${args['force'] === true ? ' with its references' : ''}.`, data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    throw new EcadError('INVALID_ARGUMENT', `Unknown action "${action}".`, 'Use define, insert, list, xdata, export or delete.');
                });
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}
/** Build the layout tool. */
export function layoutTool(config) {
    return defineTool({
        name: 'ecad_layout',
        description: 'Paper space and page setup: create or activate a layout, rename or delete one, list layouts, set the page setup (paper, orientation, scale, area, plot style), and insert a title-block block at a point. The sheet sizes and the title-block fields are the ones cad-sheet-set teaches; a viewport still needs the editor\'s own viewport command.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['create', 'activate', 'rename', 'delete', 'list', 'setup', 'titleBlock'], description: 'What to do; defaults to list.' },
                name: { type: 'string', description: 'Layout name.' },
                newName: { type: 'string', description: 'New layout name for rename.' },
                paper: { type: 'string', description: 'Paper size name, such as ANSI B.' },
                orientation: { type: 'string', enum: ['Portrait', 'Landscape'], description: 'Paper orientation.' },
                scale: { type: 'string', description: 'Plot scale, such as 1:1 or 1:2.' },
                area: { type: 'string', enum: ['extents', 'display', 'limits', 'layout', 'window'], description: 'Plot area.' },
                window: { type: 'array', description: 'Window [x0,y0,x1,y1] when area is window.', items: { type: 'number' } },
                plotStyle: { type: 'string', description: 'Plot style name or table path.' },
                fit: { type: 'boolean', description: 'Fit to paper.' },
                center: { type: 'boolean', description: 'Center on paper.' },
                block: { type: 'string', description: 'Title-block block name for action titleBlock.' },
                position: { type: 'array', description: 'Title-block insertion point [x, y].', items: { type: 'number' } },
                documentId: { type: 'number', description: 'Target document.' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const action = optionalString(args, 'action') ?? 'list';
                return await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const target = numberArg(args, 'documentId', state.documentId ?? 0) || undefined;
                    if (action === 'list') {
                        const result = await client.callOk('ocs_read', { op: 'layouts' });
                        return { ok: true, summary: 'Layouts read.', data: { layouts: result.value }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'create' || action === 'activate' || action === 'rename' || action === 'delete') {
                        const name = requiredString(args, 'name');
                        const fields = { name };
                        if (action === 'rename')
                            fields['new_name'] = requiredString(args, 'newName');
                        const result = await execute(client, `layout_${action}`, fields, target);
                        return { ok: true, summary: `layout_${action} on ${name}.`, data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'setup') {
                        const setup = {
                            layout: requiredString(args, 'name'),
                            paper: requiredString(args, 'paper'),
                            ...(optionalString(args, 'orientation') === 'Portrait' || optionalString(args, 'orientation') === 'Landscape' ? { orientation: optionalString(args, 'orientation') } : {}),
                            ...(optionalString(args, 'scale') === undefined ? {} : { scale: optionalString(args, 'scale') }),
                            ...(optionalString(args, 'area') === undefined ? {} : { area: optionalString(args, 'area') }),
                            ...(Array.isArray(args['window']) ? { window: args['window'].map(Number) } : {}),
                            ...(optionalString(args, 'plotStyle') === undefined ? {} : { plot_style: optionalString(args, 'plotStyle') }),
                            ...(typeof args['fit'] === 'boolean' ? { fit: args['fit'] } : {}),
                            ...(typeof args['center'] === 'boolean' ? { center: args['center'] } : {}),
                        };
                        const result = await execute(client, 'page_setup_set', pageSetupRequest(setup), target);
                        return { ok: true, summary: `Page setup set for ${setup.layout} on ${setup.paper}.`, data: { result }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'titleBlock') {
                        const block = requiredString(args, 'block');
                        const position = Array.isArray(args['position']) ? args['position'].map(Number) : [0, 0, 0];
                        const result = await execute(client, 'entities_create', { entities: [{ type: 'Insert', block, position }] }, target);
                        return { ok: true, summary: `Title block ${block} inserted.`, data: { result }, next: [{ tool: 'ecad_plot', args: { path: '<sheet>.pdf', layout: '<layout>' }, why: 'plot the sheet once the title block is filled.' }], coverage: { complete: true, unverified: [] } };
                    }
                    throw new EcadError('INVALID_ARGUMENT', `Unknown action "${action}".`, 'Use create, activate, rename, delete, list, setup or titleBlock.');
                });
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}
/** Build the plot tool. */
export function plotTool(config) {
    return defineTool({
        name: 'ecad_plot',
        description: 'Plot a sheet or the whole set to PDF or SVG: one file, one file per layout, or every layout in one document; paper, orientation, scale, area, plot style. The path must be absolute and inside the work folder in managed mode. Returns the plot result and, on request, a PNG capture as visual evidence. A plot proves pages and paths; it does not prove ink coverage.',
        parameters: {
            type: 'object',
            properties: {
                path: { type: 'string', description: 'Absolute .pdf or .svg output path.' },
                layout: { type: 'string', description: 'Layout name, or "all" for the set (default Model).' },
                paper: { type: 'string', description: 'Paper size name.' },
                orientation: { type: 'string', enum: ['Portrait', 'Landscape'], description: 'Paper orientation.' },
                scale: { type: 'string', description: 'Plot scale, such as 1:1.' },
                area: { type: 'string', enum: ['extents', 'display', 'limits', 'layout', 'window'], description: 'Plot area.' },
                window: { type: 'array', description: 'Window [x0,y0,x1,y1].', items: { type: 'number' } },
                perPage: { type: 'boolean', description: 'With layout "all", write one file per layout.' },
                plotStyle: { type: 'string', description: 'Plot style name or table path.' },
                fit: { type: 'boolean', description: 'Fit to paper.' },
                center: { type: 'boolean', description: 'Center on paper.' },
                capture: { type: 'boolean', description: 'Also capture a PNG of the viewport as evidence.' },
                documentId: { type: 'number', description: 'Target document.' },
                dryRun: { type: 'boolean', description: 'Validate and return the plot request without running it.' },
            },
            required: ['path'],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const path = requiredString(args, 'path');
                return await withClient(config, args, async (client, _managed, workFolder) => {
                    const absolute = insideWorkFolder(isAbsolute(path) ? path : resolve(workFolder ?? process.cwd(), path), workFolder);
                    const request = {
                        path: absolute,
                        ...(optionalString(args, 'layout') === undefined ? {} : { layout: optionalString(args, 'layout') }),
                        ...(optionalString(args, 'paper') === undefined ? {} : { paper: optionalString(args, 'paper') }),
                        ...(optionalString(args, 'orientation') === 'Portrait' || optionalString(args, 'orientation') === 'Landscape' ? { orientation: optionalString(args, 'orientation') } : {}),
                        ...(optionalString(args, 'scale') === undefined ? {} : { scale: optionalString(args, 'scale') }),
                        ...(optionalString(args, 'area') === undefined ? {} : { area: optionalString(args, 'area') }),
                        ...(Array.isArray(args['window']) ? { window: args['window'].map(Number) } : {}),
                        ...(typeof args['perPage'] === 'boolean' ? { per_page: args['perPage'] } : {}),
                        ...(optionalString(args, 'plotStyle') === undefined ? {} : { plot_style: optionalString(args, 'plotStyle') }),
                        ...(typeof args['fit'] === 'boolean' ? { fit: args['fit'] } : {}),
                        ...(typeof args['center'] === 'boolean' ? { center: args['center'] } : {}),
                    };
                    const body = plotRequest(request);
                    if (args['dryRun'] === true) {
                        return { ok: true, summary: `Dry run: ${absolute}`, data: { path: absolute, request: body, ran: false }, coverage: { complete: true, unverified: [] } };
                    }
                    const state = await readState(client);
                    await mkdir(dirname(absolute), { recursive: true });
                    const result = await execute(client, 'plot', body, numberArg(args, 'documentId', state.documentId ?? 0) || undefined);
                    const value = result;
                    const pages = value !== undefined && typeof value['pages'] === 'number' ? value['pages'] : undefined;
                    return {
                        ok: true,
                        summary: `Plotted ${absolute}${pages === undefined ? '' : ` (${String(pages)} page(s))`}.`,
                        data: { path: absolute, pages: pages ?? null, result },
                        evidence: { source: 'plot', path: absolute, pages: pages ?? null },
                        next: [{ tool: 'ecad_verify', args: { expected: { counts: {} } }, why: 'reopen the drawing and compare records after the plot.' }],
                        coverage: { complete: true, unverified: ['A plot proves the file and its pages, not ink coverage or text legibility; capture a PNG for the visual check.'] },
                    };
                });
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}
/** Build the measure tool. */
export function measureTool(config) {
    return defineTool({
        name: 'ecad_measure',
        description: 'Measure and inspect the drawing: exact curve length/area/bounds, point containment, nearest curves, kernel intersections, entity queries by type/layer/window, text search, and an audit for a target CAD format/version. Read-only; use it to check geometry and to census a sheet before reporting.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['measure', 'query', 'audit', 'text', 'intersections'], description: 'What to do; defaults to query.' },
                handles: { type: 'array', description: 'Handles for measure/intersections.', items: { type: 'string' } },
                type: { type: 'string', description: 'Query: entity type filter.' },
                layer: { type: 'string', description: 'Query: layer filter.' },
                window: { type: 'array', description: 'Query: world window [x0,y0,x1,y1].', items: { type: 'number' } },
                containsPoint: { type: 'array', description: 'Query: point [x,y] contained by closed curves.', items: { type: 'number' } },
                near: { type: 'array', description: 'Query: rank curves by distance to [x,y].', items: { type: 'number' } },
                find: { type: 'string', description: 'Text: search string.' },
                targetFormat: { type: 'string', enum: ['dwg', 'dxf'], description: 'Audit: intended output format.' },
                targetVersion: { type: 'string', description: 'Audit: intended CAD version.' },
                path: { type: 'string', description: 'Audit: intended output path (extension selects the format).' },
                limit: { type: 'number', description: 'Query: maximum entities (default 50).' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const action = optionalString(args, 'action') ?? 'query';
                return await withClient(config, args, async (client) => {
                    if (action === 'measure') {
                        const handles = args['handles']?.map(String) ?? [];
                        const result = await client.callOk('ocs_read', { op: 'measure', ...(handles.length === 0 ? {} : { handles }) });
                        return { ok: true, summary: `Measured ${String(handles.length)} handle(s).`, data: { measurement: result.value }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'audit') {
                        const result = await client.callOk('ocs_read', {
                            op: 'audit',
                            ...(optionalString(args, 'targetFormat') === undefined ? {} : { target_format: optionalString(args, 'targetFormat') }),
                            ...(optionalString(args, 'targetVersion') === undefined ? {} : { target_version: optionalString(args, 'targetVersion') }),
                            ...(optionalString(args, 'path') === undefined ? {} : { path: optionalString(args, 'path') }),
                        });
                        return { ok: true, summary: 'Audit read.', data: { audit: result.value }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'text') {
                        const find = requiredString(args, 'find');
                        const result = await client.callOk('ocs_find_text', { find, ...(typeof args['limit'] === 'number' ? { limit: args['limit'] } : {}) });
                        return { ok: true, summary: `Text search for "${find}" returned.`, data: { matches: result.value }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'intersections') {
                        const handles = args['handles']?.map(String) ?? [];
                        if (handles.length !== 2)
                            throw new EcadError('INVALID_ARGUMENT', 'intersections needs exactly two handles.', 'Pass the two curve handles.');
                        const result = await client.callOk('ocs_read', { op: 'query', intersections: handles });
                        return { ok: true, summary: 'Intersections read.', data: { intersections: result.value }, coverage: { complete: true, unverified: [] } };
                    }
                    const result = await client.callOk('ocs_query', {
                        ...(optionalString(args, 'type') === undefined ? {} : { type: optionalString(args, 'type') }),
                        ...(optionalString(args, 'layer') === undefined ? {} : { layer: optionalString(args, 'layer') }),
                        ...(Array.isArray(args['window']) ? { bounds: args['window'].map(Number) } : {}),
                        ...(Array.isArray(args['containsPoint']) ? { contains_point: args['containsPoint'].map(Number) } : {}),
                        ...(Array.isArray(args['near']) ? { near: args['near'].map(Number) } : {}),
                        limit: typeof args['limit'] === 'number' ? args['limit'] : 50,
                        detail: 'summary',
                    });
                    const value = result.value;
                    const count = Array.isArray(value?.['entities']) ? value['entities'].length : undefined;
                    return {
                        ok: true,
                        summary: count === undefined ? 'Query returned.' : `${String(count)} entity(ies) matched.`,
                        data: { query: result.value },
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
// Keep the request-id helper reachable for callers that compose their own batch;
// the tool layer threads one id through a multi-step write.
export { newRequestId };

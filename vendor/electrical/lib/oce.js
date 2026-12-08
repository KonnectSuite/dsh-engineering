/**
 * The OpenCadElectrical command vocabulary: builders that keep the plugin's
 * one-token field rules, and parsers that turn its log lines into rows.
 *
 * The plugin's contract is prose plus `KEY=VALUE` lines. Builders sanitise only
 * what the plugin itself sanitises (`|` in a tag or description becomes `/`),
 * and every parser keeps the raw text beside the parsed rows so an unexpected
 * line is visible instead of silently dropped.
 *
 * @module dsh-engineering-electrical/oce
 */
import { EcadError } from "./core/errors.js";
/** Replace the plugin's own field separator the way the plugin does. */
function field(value) {
    return value.replaceAll('|', '/').replaceAll('\n', ' ').trim();
}
/** Refuse a value that would split a command's fields. */
function mustNotSplit(value, what) {
    if (value.includes('|')) {
        throw new EcadError('INVALID_ARGUMENT', `The ${what} contains "|", which separates the command's fields: ${value}`, 'Remove the pipe or rename the item; the plugin would read the rest of the line as another argument.');
    }
    return value.trim();
}
/** Build the single-write-path placement line. */
export function atCommand(placement, force = false) {
    const tag = field(placement.tag) + (force ? ' -Y' : '');
    return `ECAD_AT ${field(placement.family)}|${field(placement.symbol)}|${tag}|${field(placement.description ?? '')}|${formatNumber(placement.x)}|${formatNumber(placement.y)}`;
}
/** Build the terminal line. */
export function terminalAt(x, y) {
    return `ECAD_TERMINAL_AT:${formatNumber(x)}|${formatNumber(y)}`;
}
/** Build a wire segment; `tag` empty lets the plugin auto-number. */
export function wireDraw(segment) {
    const tag = segment.tag === undefined || segment.tag.trim() === '' ? '-' : field(segment.tag);
    return `ECAD_WIRE_DRAW:${formatNumber(segment.x1)}|${formatNumber(segment.y1)}|${formatNumber(segment.x2)}|${formatNumber(segment.y2)}|${tag}`;
}
/** Number the nearest line at a point. */
export function wireNearest(tag, x, y) {
    return `ECAD_WIRE_NEAREST:${field(tag)}|${formatNumber(x)}|${formatNumber(y)}`;
}
/** Place a wire-number point (the spaced form the plugin documents). */
export function wireTag(tag, x, y) {
    return `ECAD_WIRE_TAG ${field(tag)} ${formatNumber(x)},${formatNumber(y)}`;
}
/** Record one declared rating. */
export function rate(tag, key, value) {
    return `ECAD_RATE:${field(tag)}|${field(key)}|${field(value)}`;
}
/** Draw an association between two declared terminals. */
export function associate(tagA, terminalA, tagB, terminalB) {
    return `ECAD_ASSOC:${field(tagA)}|${field(terminalA)}|${field(tagB)}|${field(terminalB)}`;
}
/** Re-aim every association line. */
export const RECOMPUTE = 'ECAD_RECOMPUTE';
/** Edit a device's tag/description through the pick dispatch step. */
export function edit(tag, x, y, kind = 'BOTH', nextTag, nextDescription) {
    const parts = [kind, formatNumber(x), formatNumber(y)];
    if (nextTag !== undefined || nextDescription !== undefined)
        parts.push(field(nextTag ?? ''));
    if (nextDescription !== undefined)
        parts.push(field(nextDescription));
    return `ECAD_EDIT_PICK:${parts.join('|')}`;
}
/** Build one project command. */
export function projectCommand(path, verb, args = []) {
    mustNotSplit(path, 'project path');
    const suffix = args.length === 0 ? '' : ` ${args.map(value => mustNotSplit(String(value), 'project argument')).join(' ')}`;
    return `ECAD_PROJ:${path}|${verb}${suffix}`;
}
/** Place a stored circuit at a point. */
export function circuitPlace(id, x, y) {
    return `ECAD_CIRCUIT:${field(id)}|${formatNumber(x)}|${formatNumber(y)}`;
}
/** Capture a region as a stored circuit. */
export function circuitSave(name, region) {
    return `ECAD_CIRCUIT_SAVE:${field(name)}|${formatNumber(region.x1)}|${formatNumber(region.y1)}|${formatNumber(region.x2)}|${formatNumber(region.y2)}`;
}
/** Harvest a symbol from a drawing region. */
export function harvestCommand(harvest) {
    return [
        `ECAD_SB_HARVEST:${field(harvest.name)}`,
        field(harvest.family),
        field(harvest.kind),
        formatNumber(harvest.region.x1),
        formatNumber(harvest.region.y1),
        formatNumber(harvest.region.x2),
        formatNumber(harvest.region.y2),
        field(harvest.mode),
        field(harvest.ratings ?? ''),
        field(harvest.terminals ?? ''),
        field(harvest.destination ?? ''),
    ].join('|');
}
/** Build a report command. */
export function reportCommand(kind) {
    return kind === 'ALL' ? 'ECAD_REPORT' : `ECAD_REPORT ${kind}`;
}
/** Format a coordinate the way the plugin parses it. */
export function formatNumber(value) {
    return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(6)));
}
/** Parse `key=value` pairs from one line, keeping the first token as the kind. */
export function parseLine(line) {
    const raw = line.trim();
    const tokens = raw.split(/\s+/u);
    const fields = {};
    for (const token of tokens) {
        const equals = token.indexOf('=');
        if (equals > 0) {
            fields[token.slice(0, equals)] = token.slice(equals + 1);
        }
    }
    return { raw, kind: tokens[0] ?? '', fields };
}
/** Parse every non-empty line, with the lines that carry no `=` kept raw. */
export function parseLines(text) {
    return text.split(/\r?\n/u).map(line => line.trim()).filter(line => line !== '').map(parseLine);
}
/** Read the About block. */
export function parseAbout(text) {
    const lines = text.split(/\r?\n/u).map(line => line.trim()).filter(line => line !== '');
    const version = /Electrical\s+(\d+\.\d+\.\d+)/u.exec(text)?.[1];
    const pluginId = /plugin id\s+([\w.-]+)/u.exec(text)?.[1];
    const symbolMatch = /Symbols:\s*(\d+)\s+loaded\s*\((\d+)\s+built-in\s*\+\s*(\d+)\s+from manifests\),\s*(\d+)\s+manifest error/u.exec(text);
    return {
        version,
        pluginId,
        ...(symbolMatch === null
            ? {}
            : {
                symbols: {
                    loaded: Number(symbolMatch[1]),
                    builtin: Number(symbolMatch[2]),
                    manifests: Number(symbolMatch[3]),
                    errors: Number(symbolMatch[4]),
                },
            }),
        lines,
    };
}
/** Read the symbol summary line. */
export function parseSymbols(text) {
    const match = /Symbols:\s*(\d+)\s+loaded\s*\((\d+)\s+built-in\s*\+\s*(\d+)\s+from manifests\),\s*(\d+)\s+manifest error/u.exec(text);
    return {
        loaded: match === null ? 0 : Number(match[1]),
        builtin: match === null ? 0 : Number(match[2]),
        manifests: match === null ? 0 : Number(match[3]),
        errors: match === null ? 0 : Number(match[4]),
        lines: text.split(/\r?\n/u).map(line => line.trim()).filter(line => line !== ''),
    };
}
/** Read the circuit list, tolerating both `CIRCUIT id ...` and key=value lines. */
export function parseCircuits(text) {
    const rows = [];
    for (const line of text.split(/\r?\n/u).map(value => value.trim()).filter(value => value !== '')) {
        const start = /^(?:CIRCUIT|Stored circuit)\s+(\S+)\s*(.*)$/iu.exec(line);
        if (start === null)
            continue;
        const rest = start[2] ?? '';
        const fields = parseLine(rest).fields;
        rows.push({
            id: start[1] ?? '',
            ...(fields['name'] === undefined ? {} : { name: fields['name'] }),
            ...(fields['devices'] === undefined ? {} : { devices: Number(fields['devices']) }),
            ...(fields['wires'] === undefined ? {} : { wires: Number(fields['wires']) }),
            ...(fields['entities'] === undefined ? {} : { entities: Number(fields['entities']) }),
            raw: line,
        });
    }
    return rows;
}
/** Parse report lines, skipping the plugin's prose headings. */
export function parseReport(text) {
    const rows = [];
    const totals = {};
    const lines = [];
    for (const raw of text.split(/\r?\n/u).map(value => value.trim()).filter(value => value !== '')) {
        lines.push(raw);
        const total = /^(?:TOTALS|Total)\b(.*)$/iu.exec(raw);
        if (total !== null) {
            for (const [key, value] of Object.entries(parseLine(total[1] ?? '').fields)) {
                const numeric = Number(value);
                if (Number.isFinite(numeric))
                    totals[key] = numeric;
            }
            continue;
        }
        const parsed = parseLine(raw);
        if (parsed.kind === 'DEVICE' || parsed.kind === 'TERMINAL' || parsed.kind === 'WIRE') {
            rows.push({ record: parsed.kind, fields: parsed.fields, raw });
        }
    }
    return { rows, totals, lines };
}
/** Read `alloc record=... old=... new=...` lines. */
export function parseAllocations(text) {
    const allocations = [];
    for (const raw of text.split(/\r?\n/u).map(value => value.trim())) {
        const match = /\balloc\b(.*)$/u.exec(raw);
        if (match === null)
            continue;
        const fields = parseLine(match[1] ?? '').fields;
        if (fields['old'] === undefined || fields['new'] === undefined)
            continue;
        allocations.push({
            ...(fields['record'] === undefined ? {} : { record: fields['record'] }),
            old: fields['old'],
            next: fields['new'],
            raw,
        });
    }
    return allocations;
}
/** Read the association recompute summary. */
export function parseRecompute(text) {
    const match = /\bassoc=(\d+)\s+moved=(\d+)\s+same=(\d+)/u.exec(text);
    return {
        ...(match === null ? {} : { seen: Number(match[1]), moved: Number(match[2]), same: Number(match[3]) }),
        lines: text.split(/\r?\n/u).map(value => value.trim()).filter(value => value !== ''),
    };
}
/** Parse one `ECAD_PROJ` table into rows; the shape differs by verb, so the raw
 * lines travel beside a best-effort field map. */
export function parseProjectTable(text) {
    return { rows: parseLines(text), lines: text.split(/\r?\n/u).map(value => value.trim()).filter(value => value !== '') };
}

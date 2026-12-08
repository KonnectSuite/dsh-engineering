/**
 * The reporting and evidence tools: `ecad_report`, `ecad_verify`, `ecad_capture`.
 *
 * The gate is `ecad_verify`: it compares what the caller expected with what the
 * drawing's own records report, and it can fail. A report is evidence, not a
 * conclusion; the capture is visual evidence with a named limit.
 *
 * @module dsh-engineering-electrical/tools/reporting
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, resolve } from 'node:path';
import { defineTool, numberArg, optionalString } from "../core/tool.js";
import { EcadError, failure } from "../core/errors.js";
import { parseReport, reportCommand } from "../oce.js";
import { artifactDir, fileStem, insideWorkFolder, readState, runCommand, withClient } from "./support.js";
/** Convert parsed report rows to CSV. */
function toCsv(rows) {
    const keys = [...new Set(rows.flatMap(row => Object.keys(row.fields)))];
    const header = ['record', ...keys];
    const escape = (value) => (/[",\n]/u.test(value) ? `"${value.replaceAll('"', '""')}"` : value);
    return [header.join(','), ...rows.map(row => [row.record, ...keys.map(key => row.fields[key] ?? '')].map(escape).join(','))].join('\n');
}
/** Convert parsed report rows to a Markdown table. */
function toMarkdown(rows, totals) {
    const keys = [...new Set(rows.flatMap(row => Object.keys(row.fields)))];
    const header = ['record', ...keys].map(key => `| ${key} `).join('') + '|';
    const divider = ['---', ...keys.map(() => '---')].map(cell => `| ${cell} `).join('') + '|';
    const body = rows.map(row => ['| ' + row.record, ...keys.map(key => row.fields[key] ?? '')].map(cell => `${cell} `).join('') + '|');
    const totalsLine = Object.keys(totals).length === 0 ? '' : `\nTotals: ${Object.entries(totals).map(([key, value]) => `${key}=${String(value)}`).join(', ')}\n`;
    return [header, divider, ...body].join('\n') + totalsLine;
}
/** Build the report tool. */
export function reportTool(config) {
    return defineTool({
        name: 'ecad_report',
        description: 'Read the plugin\'s device, terminal or wire report and return it as rows: JSON for exact fields, a Markdown table for a person, or CSV written into the workspace. The plugin\'s own CSV command writes to a fixed Documents folder, so this tool writes the file where the session can find it and quotes the parsed rows.',
        parameters: {
            type: 'object',
            properties: {
                kind: { type: 'string', enum: ['DEVICE', 'TERMINAL', 'WIRE', 'ALL'], description: 'Report kind (default ALL).' },
                format: { type: 'string', enum: ['json', 'markdown', 'csv'], description: 'Output format (default json).' },
                name: { type: 'string', description: 'File stem for format csv (default report).' },
                documentId: { type: 'number', description: 'Target document.' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const kind = (optionalString(args, 'kind') ?? 'ALL').toUpperCase();
                const format = optionalString(args, 'format') ?? 'json';
                return await withClient(config, args, async (client, managed, workFolder) => {
                    const state = await readState(client);
                    const ran = await runCommand(client, reportCommand(kind), numberArg(args, 'documentId', state.documentId ?? 0) || undefined);
                    const report = parseReport(ran.text);
                    let artifact;
                    if (format === 'csv') {
                        const directory = artifactDir(config, workFolder);
                        await mkdir(directory, { recursive: true });
                        const path = resolve(directory, `${fileStem(optionalString(args, 'name') ?? 'report')}.csv`);
                        await writeFile(path, toCsv(report.rows), 'utf8');
                        artifact = path;
                        if (managed && workFolder !== undefined)
                            insideWorkFolder(path, workFolder);
                    }
                    const rendered = format === 'markdown' ? toMarkdown(report.rows, report.totals) : report.rows;
                    return {
                        ok: true,
                        summary: `${String(report.rows.length)} ${kind.toLowerCase()} row(s)${artifact === undefined ? '' : `, written to ${artifact}`}.`,
                        data: {
                            kind,
                            format,
                            rows: report.rows.map(row => ({ record: row.record, fields: row.fields, raw: row.raw })),
                            totals: report.totals,
                            lines: report.lines.slice(0, 60),
                            ...(artifact === undefined ? {} : { path: artifact }),
                            ...(format === 'markdown' ? { table: rendered } : {}),
                        },
                        ...(artifact === undefined ? {} : { evidence: { source: 'ecad_report', path: artifact } }),
                        next: [{ tool: 'ecad_verify', args: { expected: { counts: report.totals } }, why: 'turn the report into a pass/fail gate against what you expected.' }],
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
/** Build the verify tool. */
export function verifyTool(config) {
    return defineTool({
        name: 'ecad_verify',
        description: 'The gate: compare what you expected (tags present, device/terminal/wire counts) with the drawing\'s own device report, run the project drift check, optionally audit and save through the verified path, and return pass/fail with one evidence line per check. A gate that cannot fail is not a gate: a missing tag or a count mismatch fails the call.',
        parameters: {
            type: 'object',
            properties: {
                expected: {
                    type: 'object',
                    description: 'Expected state: {tags:[...], counts:{devices,terminals,wires}}.',
                    additionalProperties: true,
                },
                savePath: { type: 'string', description: 'Optional absolute path to save the drawing through ocs_save_verified after the checks.' },
                plotPath: { type: 'string', description: 'Optional absolute .pdf path to plot after the checks.' },
                skipDrift: { type: 'boolean', description: 'Skip the project drift check.' },
                documentId: { type: 'number', description: 'Target document.' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const expected = (args['expected'] !== null && typeof args['expected'] === 'object' ? args['expected'] : {});
                return await withClient(config, args, async (client, _managed, workFolder) => {
                    const state = await readState(client);
                    const target = numberArg(args, 'documentId', state.documentId ?? 0) || undefined;
                    const ran = await runCommand(client, 'ECAD_REPORT', target);
                    const report = parseReport(ran.text);
                    const checks = [];
                    const tags = Array.isArray(expected['tags']) ? expected['tags'].map(String) : undefined;
                    const expectedTags = tags ?? [];
                    const seenTags = new Set(report.rows.filter(row => row.record === 'DEVICE').map(row => (row.fields['tag'] ?? '').toLowerCase()));
                    for (const tag of expectedTags) {
                        checks.push({
                            name: `tag ${tag}`,
                            pass: seenTags.has(tag.toLowerCase()),
                            expected: tag,
                            actual: seenTags.has(tag.toLowerCase()) ? tag : null,
                            evidence: seenTags.has(tag.toLowerCase()) ? 'the device report carries the tag' : `the device report does not carry ${tag}`,
                        });
                    }
                    const counts = (expected['counts'] !== null && typeof expected['counts'] === 'object' ? expected['counts'] : {});
                    const actualCounts = {
                        devices: report.rows.filter(row => row.record === 'DEVICE').length,
                        terminals: report.rows.filter(row => row.record === 'TERMINAL').length,
                        wires: report.rows.filter(row => row.record === 'WIRE').length,
                    };
                    for (const [key, wanted] of Object.entries(counts)) {
                        if (typeof wanted !== 'number')
                            continue;
                        const actual = actualCounts[key] ?? report.totals[key];
                        checks.push({
                            name: `count ${key}`,
                            pass: actual === wanted,
                            expected: wanted,
                            actual: actual ?? null,
                            evidence: `${key}: expected ${String(wanted)}, report says ${String(actual ?? 'absent')}`,
                        });
                    }
                    let driftLines = [];
                    if (args['skipDrift'] !== true) {
                        try {
                            const driftRun = await runCommand(client, 'ECAD_PROJ DRIFT', target);
                            driftLines = driftRun.text.split(/\r?\n/u).map(line => line.trim()).filter(line => line !== '');
                            const broken = driftLines.filter(line => /drift\s*=\s*[1-9]|\bmissing\b|\bchanged\b|\bdiffer/iu.test(line));
                            checks.push({
                                name: 'project drift',
                                pass: broken.length === 0,
                                expected: 'no drift',
                                actual: broken,
                                evidence: broken.length === 0 ? 'the drift check reported no broken row' : `${String(broken.length)} drift line(s) name a difference`,
                            });
                        }
                        catch (error) {
                            checks.push({
                                name: 'project drift',
                                pass: false,
                                expected: 'the project manifest is reachable',
                                actual: null,
                                evidence: `the drift check could not run: ${error instanceof Error ? error.message : String(error)}. Pass a bound project manifest, or skipDrift when the drawing is standalone.`,
                            });
                        }
                    }
                    let saved;
                    const savePath = optionalString(args, 'savePath');
                    if (savePath !== undefined) {
                        const destination = insideWorkFolder(isAbsolute(savePath) ? savePath : resolve(workFolder ?? process.cwd(), savePath), workFolder);
                        await mkdir(dirname(destination), { recursive: true });
                        const result = await client.callOk('ocs_save_verified', { path: destination, overwrite: false });
                        const value = result.value;
                        saved = { path: destination, ...(value !== undefined && typeof value['sha256'] === 'string' ? { sha256: value['sha256'] } : {}) };
                        checks.push({ name: 'save_verified', pass: true, expected: destination, actual: saved.sha256 ?? null, evidence: 'the editor reopened and compared the saved file' });
                    }
                    const pass = checks.every(check => check.pass);
                    return {
                        ok: true,
                        summary: `${pass ? 'PASS' : 'FAIL'}: ${String(checks.filter(check => check.pass).length)}/${String(checks.length)} check(s).`,
                        data: { pass, checks, counts: actualCounts, totals: report.totals, drift: driftLines, saved: saved ?? null },
                        evidence: {
                            source: 'ecad_verify',
                            checks: checks.length,
                            pass,
                            ...(saved === undefined ? {} : { path: saved.path, sha256: saved.sha256 ?? null }),
                        },
                        next: pass
                            ? [{ tool: 'ecad_plot', args: { path: '<sheet>.pdf' }, why: 'plot the verified sheet for the deliverable.' }]
                            : [{ tool: 'ecad_report', args: { kind: 'ALL', format: 'json' }, why: 'read the failing rows, fix the drawing, then verify again.' }],
                        coverage: {
                            complete: true,
                            unverified: pass ? [] : checks.filter(check => !check.pass).map(check => check.evidence),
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
/** Build the capture tool. */
export function captureTool(config) {
    return defineTool({
        name: 'ecad_capture',
        description: 'Capture a bounded PNG of the drawing viewport or the whole window for visual evidence: current view, extents, selection or a world region, with optional entity highlighting and numbered marks. The editor must have a GUI; a headless run is refused as gui_required with the fix. A capture proves what is visible, not what the file records.',
        parameters: {
            type: 'object',
            properties: {
                path: { type: 'string', description: 'Destination .png path inside the workspace; defaults to ecad/capture-<n>.png.' },
                view: { type: 'string', enum: ['current', 'extents', 'selection', 'region'], description: 'Framing (default extents).' },
                scope: { type: 'string', enum: ['viewport', 'window'], description: 'Viewport or the whole application window (default viewport).' },
                bounds: { type: 'array', description: 'World bounds [minX,minY,maxX,maxY] for view region.', items: { type: 'number' } },
                maxDimension: { type: 'number', description: 'Longest edge in pixels (256-4096, default 1600).' },
                annotate: { type: 'boolean', description: 'Overlay numbered marks on visible entities.' },
                highlight: { type: 'array', description: 'Handles to highlight.', items: { type: 'string' } },
                documentId: { type: 'number', description: 'Target document.' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                return await withClient(config, args, async (client, _managed, workFolder) => {
                    const result = await client.call('ocs_capture', {
                        view: optionalString(args, 'view') ?? 'extents',
                        scope: optionalString(args, 'scope') ?? 'viewport',
                        max_dimension: Math.max(256, Math.min(4096, numberArg(args, 'maxDimension', 1600))),
                        ...(Array.isArray(args['bounds']) ? { bounds: args['bounds'].map(Number) } : {}),
                        ...(args['annotate'] === true ? { annotate: true } : {}),
                        ...(Array.isArray(args['highlight']) ? { highlight_handles: args['highlight'].map(String) } : {}),
                        ...(typeof args['documentId'] === 'number' ? { document_id: args['documentId'] } : {}),
                        delivery: 'inline',
                    });
                    if (result.isError) {
                        const text = result.text;
                        if (/gui_required|gui|headed/iu.test(text)) {
                            throw new EcadError('GUI_REQUIRED', 'The editor has no GUI to capture from.', 'Run OpenCAD Studio on the desktop session, or use ecad_render for a headless render.');
                        }
                        throw new EcadError('CAPTURE_REFUSED', `The editor refused the capture: ${text.slice(0, 400) || 'no message'}`, 'Read the editor message; a capture needs an open drawing and a visible viewport.');
                    }
                    const image = result.blocks.find(block => block.type === 'image' && typeof block.data === 'string');
                    if (image === undefined || image.data === undefined) {
                        return { ok: true, summary: 'The editor returned a capture without image bytes.', data: { result: result.value, text: result.text.slice(0, 1000) }, coverage: { complete: false, unverified: ['no image content block was returned; the visual evidence is missing'] } };
                    }
                    const directory = artifactDir(config, workFolder);
                    await mkdir(directory, { recursive: true });
                    const path = resolve(directory, `${fileStem(optionalString(args, 'path') ?? `capture-${Date.now().toString(36)}`).replace(/\.png$/iu, '')}.png`);
                    await writeFile(path, Buffer.from(image.data, 'base64'));
                    return {
                        ok: true,
                        summary: `Captured ${path}.`,
                        data: { path, mimeType: image.mimeType ?? 'image/png', bytes: Buffer.from(image.data, 'base64').length },
                        evidence: { source: 'ocs_capture', path, kind: 'png' },
                        coverage: { complete: true, unverified: ['A capture proves what the viewport displayed, not the file records or the plotted pages.'] },
                    };
                });
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}

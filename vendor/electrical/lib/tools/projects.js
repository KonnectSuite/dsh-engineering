/**
 * The project and drawing tools: `ecad_project` and `ecad_drawings`.
 *
 * @module dsh-engineering-electrical/tools/projects
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, resolve } from 'node:path';
import { defineTool, optionalString, requiredString } from "../core/tool.js";
import { EcadError, failure } from "../core/errors.js";
import { projectCommand, parseProjectTable } from "../oce.js";
import { artifactDir, execute, insideWorkFolder, readState, runCommand, withClient } from "./support.js";
const VERBS = ['NEW', 'ADD', 'SYNC', 'TOC', 'BOM', 'SHEETBOM', 'XREF', 'REFONLY', 'SNAP', 'COMMIT', 'DRIFT'];
/** Build the project tool. */
export function projectTool(config) {
    return defineTool({
        name: 'ecad_project',
        description: 'Work with the project manifest that makes drawings sheets of one job: list its table of contents, add this drawing as a sheet, sync the manifest, build the BOM or sheet BOM or cross-reference list, mark a reference-only sheet, snap/commit identities, or run the drift check that names rows whose drawing changed. Tags and item numbers are unique job-wide. The dry-run form returns the exact command without running it.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: VERBS.map(verb => verb.toLowerCase()), description: 'Project verb (lowercase); defaults to toc, the read-only list.' },
                path: { type: 'string', description: 'Path to the project .json manifest.' },
                name: { type: 'string', description: 'Job name for action "new".' },
                index: { type: 'string', description: 'Sheet number for action "add", such as 3 or 3A.' },
                title: { type: 'string', description: 'Sheet title for action "add".' },
                section: { type: 'string', description: 'Optional section for action "add".' },
                refOnly: { type: 'boolean', description: 'For action "refonly": true marks this sheet reference-only, false clears it.' },
                dryRun: { type: 'boolean', description: 'Build and return the command without running it.' },
            },
            required: ['path'],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const path = requiredString(args, 'path');
                const action = (optionalString(args, 'action') ?? 'toc').toUpperCase();
                if (!VERBS.includes(action))
                    throw new EcadError('INVALID_ARGUMENT', `"${action}" is not a project verb.`, `Use one of: ${VERBS.map(verb => verb.toLowerCase()).join(', ')}.`);
                const extras = [];
                if (action === 'NEW')
                    extras.push(requiredString(args, 'name'));
                if (action === 'ADD') {
                    extras.push(requiredString(args, 'index'), requiredString(args, 'title'));
                    const section = optionalString(args, 'section');
                    if (section !== undefined)
                        extras.push(section);
                }
                if (action === 'REFONLY')
                    extras.push(args['refOnly'] === false ? '0' : '1');
                const command = projectCommand(path, action, extras);
                if (args['dryRun'] === true) {
                    return { ok: true, summary: `Dry run: ${command}`, data: { command, ran: false }, coverage: { complete: true, unverified: [] } };
                }
                const result = await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const ran = await runCommand(client, command, state.documentId);
                    return { state, ran };
                });
                if (result.ran.blockedBy !== undefined) {
                    throw new EcadError('COMMAND_WAITING_INPUT', `The project command is waiting for ${result.ran.blockedBy}.`, 'A project verb should not prompt; open OpenCAD Studio, finish or cancel the prompt, then retry.');
                }
                const table = parseProjectTable(result.ran.text);
                return {
                    ok: true,
                    summary: `${action} on ${path}: ${table.lines.length === 0 ? 'the plugin reported no rows' : `${String(table.lines.length)} line(s) reported`}.`,
                    data: {
                        command,
                        action,
                        rows: table.rows.map(row => ({ kind: row.kind, fields: row.fields, raw: row.raw })),
                        lines: table.lines,
                        documents: result.state.documents,
                    },
                    next: action === 'BOM'
                        ? [{ tool: 'ecad_report', args: { kind: 'DEVICE', format: 'markdown' }, why: 'cross-check the BOM rows against the drawing reports.' }]
                        : [{ tool: 'ecad_verify', args: { expected: { counts: {} } }, why: 'run the drift check after a project write.' }],
                    coverage: { complete: true, unverified: [] },
                };
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}
/** Build the drawings tool. */
export function drawingsTool(config) {
    return defineTool({
        name: 'ecad_drawings',
        description: 'List the open drawings, open a drawing, activate one, or save the active drawing through the verified path (absolute path, no overwrite, reopen and compare, SHA-256). Use it to move between the sheets of a project without guessing paths from the project table.',
        parameters: {
            type: 'object',
            properties: {
                action: { type: 'string', enum: ['list', 'open', 'activate', 'save'], description: 'What to do; defaults to list.' },
                path: { type: 'string', description: 'Drawing path for open, or destination path for save.' },
                documentId: { type: 'number', description: 'Document id for activate.' },
                overwrite: { type: 'boolean', description: 'For save: replace an existing destination (default false).' },
                saveAs: { type: 'boolean', description: 'For save: write a copy without changing the active drawing path.' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const action = optionalString(args, 'action') ?? 'list';
                return await withClient(config, args, async (client, _managed, workFolder) => {
                    if (action === 'list') {
                        const state = await readState(client);
                        return {
                            ok: true,
                            summary: `${state.documents.length} open drawing(s); active ${state.documents.find(document => document.id === state.documentId)?.title ?? 'none'}.`,
                            data: { documents: state.documents, active: state.documentId ?? null },
                            coverage: { complete: true, unverified: [] },
                        };
                    }
                    if (action === 'activate') {
                        const documentId = Number(args['documentId']);
                        if (!Number.isFinite(documentId))
                            throw new EcadError('INVALID_ARGUMENT', 'activate needs documentId.', 'Pass the id from the list action.');
                        const result = await execute(client, 'activate', { document_id: documentId });
                        return { ok: true, summary: `Activated document ${String(documentId)}.`, data: { result, documentId }, coverage: { complete: true, unverified: [] } };
                    }
                    const path = requiredString(args, 'path');
                    const absolute = isAbsolute(path) ? path : resolve(workFolder ?? process.cwd(), path);
                    if (action === 'open') {
                        const opened = await client.callOk('ocs_open', { path: insideWorkFolder(absolute, workFolder) });
                        const state = await readState(client);
                        return { ok: true, summary: `Opened ${absolute}.`, data: { opened: opened.value, documents: state.documents }, coverage: { complete: true, unverified: [] } };
                    }
                    if (action === 'save') {
                        const target = insideWorkFolder(absolute, workFolder);
                        await mkdir(dirname(target), { recursive: true });
                        const saved = await client.callOk('ocs_save_verified', {
                            path: target,
                            overwrite: args['overwrite'] === true,
                            ...(args['saveAs'] === true ? { save_as: true } : {}),
                        });
                        const value = saved.value;
                        const sha256 = value !== undefined && typeof value['sha256'] === 'string' ? value['sha256'] : undefined;
                        return {
                            ok: true,
                            summary: `Saved ${target}${sha256 === undefined ? '' : ` (sha256 ${sha256.slice(0, 12)}…)`}.`,
                            data: { path: target, sha256: sha256 ?? null, result: saved.value },
                            evidence: { source: 'ocs_save_verified', path: target, sha256: sha256 ?? null },
                            coverage: { complete: true, unverified: [] },
                        };
                    }
                    throw new EcadError('INVALID_ARGUMENT', `Unknown action "${action}".`, 'Use list, open, activate or save.');
                });
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}
/** Write one text artifact into the workspace and return its path. */
export async function writeArtifact(config, workFolder, name, body, exec) {
    const directory = artifactDir(config, workFolder, exec);
    await mkdir(directory, { recursive: true });
    const path = resolve(directory, name);
    await writeFile(path, body, 'utf8');
    return path;
}

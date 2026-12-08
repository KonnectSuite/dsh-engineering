/**
 * Shared plumbing for the twenty-two tools: row configuration, the MCP
 * connection a call opens, host-state reads, and the text extraction that turns
 * an editor reply into something a parser can use.
 *
 * @module dsh-engineering-electrical/tools/support
 */
import { delimiter, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { EcadError } from "../core/errors.js";
import { withEditor } from "../mcp.js";
import { newRequestId } from "../cad.js";
/** Build the MCP configuration for one call, including managed mode. */
export function mcpFrom(config, args) {
    const workFolderArg = typeof args['workFolder'] === 'string' ? args['workFolder'].trim() : '';
    const workFolder = workFolderArg !== '' ? workFolderArg : config.workFolder?.trim();
    const managed = typeof args['managed'] === 'boolean' ? args['managed'] : (config.managed ?? (workFolder !== undefined && workFolder !== ''));
    if (managed && (workFolder === undefined || workFolder === '')) {
        throw new EcadError('WORK_FOLDER_REQUIRED', 'Managed mode is on but no work folder is configured, so every file the editor writes would be confined to nothing.', 'Pass workFolder (the project folder this session may write inside), or set managed:false for an unconfined run.');
    }
    const env = {};
    if (workFolder !== undefined && workFolder !== '')
        env['OPENAEC_MAP'] = workFolder;
    if (managed)
        env['OPENAEC_BEHEERD'] = '1';
    return {
        config: {
            exe: config.exe,
            args: config.args ?? ['--mcp'],
            env,
            timeoutMs: config.timeoutMs ?? 120_000,
            allowLaunch: config.allowLaunch ?? true,
        },
        managed,
        ...(workFolder === undefined || workFolder === '' ? {} : { workFolder }),
    };
}
/** Run one MCP call against the editor and close the connection. */
export async function withClient(config, args, run) {
    const { config: mcpConfig, managed, workFolder } = mcpFrom(config, args);
    return withEditor(mcpConfig, client => run(client, managed, workFolder));
}
/** Read the editor state once per call. */
export async function readState(client) {
    const result = await client.callOk('ocs_read', { op: 'state' });
    const value = result.value;
    if (value === undefined || value === null || typeof value !== 'object') {
        return { documents: [], raw: result.value };
    }
    const documents = Array.isArray(value['documents'])
        ? value['documents'].map(document => ({
            id: typeof document['id'] === 'number' ? document['id'] : undefined,
            title: typeof document['title'] === 'string' ? document['title'] : undefined,
            path: typeof document['path'] === 'string' ? document['path'] : undefined,
            dirty: typeof document['dirty'] === 'boolean' ? document['dirty'] : undefined,
        }))
        : [];
    const command = value['command'] !== null && typeof value['command'] === 'object'
        ? value['command']
        : undefined;
    return {
        documentId: typeof value['document_id'] === 'number' ? value['document_id'] : documents.find(document => document.id !== undefined)?.id,
        revision: typeof value['revision'] === 'number' ? value['revision'] : undefined,
        geometryRevision: typeof value['geometry_revision'] === 'number' ? value['geometry_revision'] : undefined,
        sessionId: typeof value['session_id'] === 'string' ? value['session_id'] : undefined,
        documents,
        ...(command === undefined
            ? {}
            : {
                command: {
                    name: typeof command['name'] === 'string' ? command['name'] : undefined,
                    accepts: Array.isArray(command['accepts']) ? command['accepts'].map(String) : undefined,
                    options: Array.isArray(command['options']) ? command['options'].map(String) : undefined,
                },
            }),
        raw: value,
    };
}
/** Extract readable text from an editor value, whatever shape it arrived in. */
export function textOf(value) {
    if (typeof value === 'string')
        return value;
    if (Array.isArray(value))
        return value.map(textOf).filter(text => text !== '').join('\n');
    if (value !== null && typeof value === 'object') {
        const record = value;
        for (const key of ['text', 'message', 'output', 'log', 'result', 'messages', 'summary']) {
            if (record[key] !== undefined) {
                const text = textOf(record[key]);
                if (text !== '')
                    return text;
            }
        }
        return '';
    }
    return '';
}
/** The request body `ocs_execute` carries, with the id the editor requires. */
export function executeBody(op, fields, documentId, revision) {
    return {
        request: {
            op,
            request_id: newRequestId(op),
            ...(documentId === undefined ? {} : { document_id: documentId }),
            ...(revision === undefined ? {} : { revision }),
            ...fields,
        },
    };
}
/** Run one `ocs_execute` operation. */
export async function execute(client, op, fields, documentId, revision) {
    const result = await client.callOk('ocs_execute', executeBody(op, fields, documentId, revision));
    return result.value;
}
/** Run one typed command line. */
export async function runCommand(client, command, documentId) {
    const result = await client.callOk('ocs_run', { command, ...(documentId === undefined ? {} : { document_id: documentId }) });
    const value = result.value;
    const blockedBy = value !== undefined && typeof value['blocked_by'] === 'string' ? value['blocked_by'] : undefined;
    const unconsumed = value !== undefined && typeof value['unconsumed'] === 'string' ? value['unconsumed'] : undefined;
    const text = textOf(value) || result.text;
    return { text, ...(blockedBy === undefined ? {} : { blockedBy }), ...(unconsumed === undefined ? {} : { unconsumed }), raw: value ?? result.value };
}
/** The plugin id the contract names. */
export const PLUGIN_ID = 'com.ecad.electrical';
/** Call one plugin tool through `plugin_call`. */
export async function pluginCall(client, tool, args, documentId) {
    const result = await client.callOk('ocs_execute', {
        request: {
            op: 'plugin_call',
            request_id: newRequestId(`call-${tool}`),
            ...(documentId === undefined ? {} : { document_id: documentId }),
            plugin: PLUGIN_ID,
            tool,
            arguments: { ...args },
        },
    });
    return result.value;
}
/** Read the plugin command manifest, if the host exposes it. */
export async function readCommandIds(client) {
    try {
        const result = await client.callOk('ocs_read', { op: 'commands' });
        const value = result.value;
        const list = Array.isArray(value)
            ? value
            : value !== null && typeof value === 'object' && Array.isArray(value['commands'])
                ? value['commands']
                : [];
        const ids = list
            .map(entry => typeof entry === 'string'
            ? entry
            : entry !== null && typeof entry === 'object'
                ? String(entry['id'] ?? entry['name'] ?? '')
                : '')
            .filter(id => id.startsWith('ECAD_'));
        return [...new Set(ids)].sort();
    }
    catch {
        return [];
    }
}
/** Read the plugin list and find this plugin's entry. */
export async function readPlugin(client) {
    const result = await client.callOk('ocs_read', { op: 'plugins' });
    const value = result.value;
    const list = Array.isArray(value)
        ? value
        : value !== null && typeof value === 'object' && Array.isArray(value['plugins'])
            ? value['plugins']
            : [];
    for (const entry of list) {
        if (entry !== null && typeof entry === 'object' && entry['id'] === PLUGIN_ID) {
            return entry;
        }
    }
    return undefined;
}
/** Resolve the workspace directory a call may write into. */
export function artifactDir(config, workFolder, exec) {
    const base = workFolder ?? config.workFolder ?? exec?.cwd ?? process.cwd();
    return resolve(base, 'ecad');
}
/** Refuse a path that leaves the managed work folder. */
export function insideWorkFolder(path, workFolder) {
    const target = resolve(path);
    if (workFolder === undefined || workFolder === '')
        return target;
    const root = resolve(workFolder);
    const rel = relative(root, target);
    if (rel === '' || (!rel.startsWith('..') && !isAbsolute(rel)))
        return target;
    throw new EcadError('PATH_OUTSIDE_WORK_FOLDER', `The path ${target} lies outside the work folder ${root}, which managed mode confines.`, 'Choose a path inside the work folder, or run the call with managed:false and a work folder that contains it.');
}
/** A stable, filesystem-safe file stem from a caller-supplied name. */
export function fileStem(name) {
    const stem = name.replace(/[^A-Za-z0-9._-]+/gu, '-').replace(/^-+|-+$/gu, '');
    return stem === '' ? 'drawing' : stem.slice(0, 80);
}
/** Join a directory and file name, keeping the platform separator. */
export function inDir(directory, name) {
    return directory.endsWith(sep) ? `${directory}${name}` : join(directory, name);
}
/** Normalise an array of numbers into a point pair. */
export function pair(value, name) {
    if (!Array.isArray(value) || value.length < 2 || !Number.isFinite(Number(value[0])) || !Number.isFinite(Number(value[1]))) {
        throw new EcadError('INVALID_ARGUMENT', `"${name}" must be a point [x, y].`, `Pass ${name} as two finite numbers.`);
    }
    return [Number(value[0]), Number(value[1])];
}
/** Split a PATH-style list; used by discovery messages. */
export function pathList(value) {
    return (value ?? '').split(delimiter).filter(entry => entry.trim() !== '');
}

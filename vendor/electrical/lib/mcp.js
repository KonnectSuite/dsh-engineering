/**
 * The OpenCAD Studio MCP client this row owns.
 *
 * `OpenCADStudio.exe --mcp` speaks JSON-RPC 2.0 over stdio: `initialize`, then
 * `tools/call` for one of the host's `ocs_*` tools. The row spawns one process
 * per call (or one per multi-step call), which keeps no stale session and no
 * orphan child. It never installs or bundles the editor; a missing executable is
 * a named refusal with the paths that were tried.
 *
 * The client deliberately does not use the harness's MCP registry: this row must
 * work identically whether or not the profile also mounts an `opencadstudio`
 * MCP entry, and it needs deterministic timeouts and error mapping.
 *
 * @module dsh-engineering-electrical/mcp
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { EcadError } from "./core/errors.js";
/** The process environment the `--mcp` child needs. */
function childEnvironment(config) {
    const env = { ...process.env, ...config.env };
    // A managed run must not inherit a work folder the caller did not name.
    if (config.env?.['OPENAEC_MAP'] === undefined)
        delete env['OPENAEC_MAP'];
    if (config.env?.['OPENAEC_BEHEERD'] === undefined)
        delete env['OPENAEC_BEHEERD'];
    return env;
}
/** The executable names the discovery checks on PATH. */
const EXE_NAMES = ['OpenCADStudio.exe', 'OpenCADStudio'];
/**
 * Find the editor executable.
 *
 * Order: explicit `exe`, `OCS_EXE`, the standard install folder, then PATH.
 * @param config - the row configuration.
 * @returns the path and the candidates that were tried.
 */
export function discoverEditor(config) {
    const tried = [];
    const explicit = config.exe?.trim();
    if (explicit !== undefined && explicit !== '') {
        tried.push(explicit);
        if (existsSync(explicit))
            return { exe: explicit, tried };
    }
    const fromEnv = process.env['OCS_EXE']?.trim();
    if (fromEnv !== undefined && fromEnv !== '') {
        tried.push(fromEnv);
        if (existsSync(fromEnv))
            return { exe: fromEnv, tried };
    }
    for (const candidate of [
        'C:\\Program Files\\Open CAD Studio\\OpenCADStudio.exe',
        'C:\\Program Files (x86)\\Open CAD Studio\\OpenCADStudio.exe',
        'C:\\Program Files\\OpenCADStudio\\OpenCADStudio.exe',
    ]) {
        tried.push(candidate);
        if (existsSync(candidate))
            return { exe: candidate, tried };
    }
    const path = process.env['PATH'] ?? '';
    for (const directory of path.split(delimiter)) {
        if (directory.trim() === '')
            continue;
        for (const name of EXE_NAMES) {
            const candidate = join(directory.trim(), name);
            tried.push(candidate);
            if (existsSync(candidate))
                return { exe: candidate, tried };
        }
    }
    return { exe: undefined, tried };
}
/** The JSON-RPC client. */
export class McpClient {
    child;
    nextId = 1;
    pending = new Map();
    buffer = '';
    closed = false;
    timeoutMs;
    constructor(child, timeoutMs) {
        this.child = child;
        this.timeoutMs = timeoutMs;
        child.stdout?.setEncoding('utf8');
        child.stdout?.on('data', (chunk) => this.receive(chunk));
        child.on('exit', (code, signal) => this.failAll(new EcadError('MCP_EXITED', `The OpenCAD Studio MCP process exited (${signal ?? `code ${String(code)}`}) before answering.`, 'Open OpenCAD Studio once, confirm the editor starts, then retry; a plugin rebuild needs the app closed, not this client.')));
        child.on('error', error => this.failAll(new EcadError('EDITOR_NOT_FOUND', `The OpenCAD Studio process could not be started: ${error.message}.`, 'Set the row\'s `exe` to the installed OpenCADStudio.exe, or set OCS_EXE; see docs/products/ecad/mcp-bridge.md.')));
    }
    /**
     * Start the editor's MCP server and complete the handshake.
     * @param config - how to reach the editor.
     */
    static async open(config = {}) {
        const { exe, tried } = discoverEditor(config);
        if (exe === undefined) {
            throw new EcadError('EDITOR_NOT_FOUND', 'OpenCAD Studio was not found, so its MCP server cannot be started.', 'Install the OpenCAD Studio desktop build and set the row\'s `exe` (or OCS_EXE) to OpenCADStudio.exe.', [], { tried });
        }
        const args = [...(config.args ?? ['--mcp'])];
        const timeoutMs = Math.max(1000, config.timeoutMs ?? 120_000);
        const child = spawn(exe, args, {
            cwd: config.cwd,
            env: childEnvironment(config),
            stdio: ['pipe', 'pipe', 'pipe'],
            windowsHide: true,
        });
        const client = new McpClient(child, timeoutMs);
        try {
            await client.request('initialize', {
                protocolVersion: '2025-06-18',
                capabilities: {},
                clientInfo: { name: 'aryacode-electrical-designer', version: '0.1.0' },
            });
            client.notify('notifications/initialized', {});
            return client;
        }
        catch (error) {
            await client.close();
            throw error;
        }
    }
    /** Send one request and resolve with its result. */
    request(method, params) {
        if (this.closed) {
            return Promise.reject(new EcadError('MCP_CLOSED', 'The MCP connection is already closed.', 'Open a new call; this client is done.'));
        }
        const id = this.nextId++;
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                this.pending.delete(id);
                reject(new EcadError('MCP_TIMEOUT', `OpenCAD Studio did not answer "${method}" within ${String(this.timeoutMs)} ms.`, 'A person may be at a dialog or a pick in the editor. Bring OpenCAD Studio forward, finish or cancel that prompt, then retry.'));
            }, this.timeoutMs);
            this.pending.set(id, { resolve, reject, timer });
            this.write({ jsonrpc: '2.0', id, method, params });
        });
    }
    /** Send one notification (no answer expected). */
    notify(method, params) {
        this.write({ jsonrpc: '2.0', method, params });
    }
    /** Write one JSON line, mapping a dead pipe to a named refusal. */
    write(message) {
        try {
            this.child.stdin?.write(`${JSON.stringify(message)}\n`);
        }
        catch (error) {
            this.failAll(new EcadError('MCP_PIPE', `Writing to the OpenCAD Studio process failed: ${error instanceof Error ? error.message : String(error)}.`, 'Retry once; if it repeats, restart OpenCAD Studio and check the version in Help > About.'));
        }
    }
    /** Consume stdout chunks and answer pending requests. */
    receive(chunk) {
        this.buffer += chunk;
        let index = this.buffer.indexOf('\n');
        while (index >= 0) {
            const line = this.buffer.slice(0, index).trim();
            this.buffer = this.buffer.slice(index + 1);
            if (line !== '')
                this.handleLine(line);
            index = this.buffer.indexOf('\n');
        }
    }
    /** Handle one JSON-RPC line. */
    handleLine(line) {
        let message;
        try {
            message = JSON.parse(line);
        }
        catch {
            // The server may print a human line on stdout before the handshake; it is
            // not a protocol message, so it is dropped rather than failing the call.
            return;
        }
        const id = typeof message['id'] === 'number' ? message['id'] : undefined;
        if (id === undefined)
            return;
        const pending = this.pending.get(id);
        if (pending === undefined)
            return;
        this.pending.delete(id);
        clearTimeout(pending.timer);
        const error = message['error'];
        if (error !== undefined && error !== null) {
            const detail = error;
            pending.reject(new EcadError('MCP_ERROR', typeof detail.message === 'string' ? detail.message : 'The editor returned a JSON-RPC error.', 'Read the editor message; it names the operation the editor refused.', [], { rpcCode: detail.code, data: detail.data }));
            return;
        }
        pending.resolve(message['result']);
    }
    /** Reject every pending request. */
    failAll(error) {
        for (const [id, pending] of this.pending) {
            this.pending.delete(id);
            clearTimeout(pending.timer);
            pending.reject(error);
        }
    }
    /**
     * Call one host tool and unwrap its result.
     *
     * `structuredContent` wins when present; otherwise the text blocks are joined
     * and parsed as JSON when they hold an object, so both `ocs_read` (JSON text)
     * and `ocs_capture` (image + text) answer sensibly.
     */
    async call(name, args = {}) {
        const result = await this.request('tools/call', { name, arguments: args });
        const blocks = result.content ?? [];
        const text = blocks.filter(block => block.type === 'text' && typeof block.text === 'string').map(block => block.text ?? '').join('\n');
        let value = result.structuredContent;
        if (value === undefined) {
            const trimmed = text.trim();
            if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
                try {
                    value = JSON.parse(trimmed);
                }
                catch {
                    value = text;
                }
            }
            else {
                value = text;
            }
        }
        return { value, text, isError: result.isError === true, blocks };
    }
    /** Call a tool and turn `isError` into a refusal. */
    async callOk(name, args = {}) {
        const result = await this.call(name, args);
        if (result.isError) {
            throw new EcadError('TOOL_REFUSED', `OpenCAD Studio refused ${name}: ${result.text.slice(0, 600) || 'no message'}`, 'Read the editor message and fix the named condition; the refusal came from the editor, not this row.');
        }
        return result;
    }
    /** Close the child and release pending requests. */
    async close() {
        if (this.closed)
            return;
        this.closed = true;
        this.failAll(new EcadError('MCP_CLOSED', 'The MCP connection was closed by the caller.', 'Open a new call.'));
        try {
            this.child.stdin?.end();
        }
        catch {
            // The pipe may already be gone; killing the child is the real cleanup.
        }
        if (this.child.exitCode === null && this.child.signalCode === null) {
            this.child.kill();
            await new Promise(resolve => {
                const timer = setTimeout(resolve, 1500);
                this.child.once('exit', () => {
                    clearTimeout(timer);
                    resolve();
                });
            });
        }
    }
}
/** Run one call against a fresh connection and always close it. */
export async function withEditor(config, run) {
    const client = await McpClient.open(config);
    try {
        return await run(client);
    }
    finally {
        await client.close();
    }
}

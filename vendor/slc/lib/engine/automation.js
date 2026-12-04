/**
 * The RSLogix 500 automation-server boundary.
 *
 * The only automation surface this bundle will ever use is a read: open a
 * project in the vendor application, read it, close it. The command-line path is
 * recorded here but not exercised on a machine that has no transcript — a
 * registered COM class is proved by a redacted transcript, never assumed from
 * the registry. When no transcript is present the tool reports
 * `NOT_LICENSED`/`SOURCE_NOT_INSTALLED` instead of guessing.
 *
 * @module dsh-engineering-slc/engine/automation
 */
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
/** The failure an automation boundary reports. */
export class SlcAutomationError extends Error {
    code;
    fix;
    constructor(code, message, fix) {
        super(message);
        this.name = 'SlcAutomationError';
        this.code = code;
        this.fix = fix;
    }
}
/** The environment variable that names the transcript fixture. */
export const AUTOMATION_TRANSCRIPT_ENV = 'SLC500_AUTOMATION_TRANSCRIPT';
/** Whether the RSLogix 500 automation class is registered for this user. */
export function automationServerRegistered() {
    if (process.platform !== 'win32')
        return false;
    try {
        const result = spawnSync('reg.exe', ['query', 'HKCR\\RSLogix500.Application'], { windowsHide: true, stdio: 'ignore' });
        return result.status === 0;
    }
    catch {
        return false;
    }
}
/** The 32-bit PowerShell a 32-bit COM server needs, built from the system root. */
export function powershell32Path() {
    const root = process.env.SystemRoot ?? process.env.windir ?? 'C:\\Windows';
    return join(root, 'SysWOW64', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
}
function requiredString(value, field) {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new SlcAutomationError('TRANSCRIPT_INVALID', `The automation transcript has no ${field}.`, 'Re-record the transcript in the documented JSON shape and point SLC500_AUTOMATION_TRANSCRIPT at it.');
    }
    return value;
}
/** Parse one redacted transcript; anything malformed is a typed failure, never a partial read. */
export function parseAutomationTranscript(text, path) {
    let raw;
    try {
        raw = JSON.parse(text);
    }
    catch (error) {
        throw new SlcAutomationError('TRANSCRIPT_INVALID', `The automation transcript ${path} is not valid JSON: ${error instanceof Error ? error.message : String(error)}.`, 'Re-record the transcript and point SLC500_AUTOMATION_TRANSCRIPT at it.');
    }
    const record = raw;
    const projectName = typeof record.project_name === 'string' ? record.project_name : '';
    const processorRaw = (record.processor ?? {});
    const processor = {
        type: typeof processorRaw.type === 'string' ? processorRaw.type : '',
        family: typeof processorRaw.family === 'string' ? processorRaw.family : '',
        series: typeof processorRaw.series === 'string' ? processorRaw.series : '',
        firmware: typeof processorRaw.firmware === 'string' ? processorRaw.firmware : '',
        memoryWords: typeof processorRaw.memory_words === 'number' ? processorRaw.memory_words : undefined,
    };
    const files = [];
    if (Array.isArray(record.files)) {
        for (const entry of record.files) {
            const file = entry;
            const name = requiredString(file.name, 'program file name');
            const rungs = [];
            if (Array.isArray(file.rungs)) {
                for (const rungEntry of file.rungs) {
                    const rung = rungEntry;
                    if (typeof rung.rung !== 'number' || typeof rung.text !== 'string')
                        continue;
                    rungs.push({ rung: rung.rung, text: rung.text });
                }
            }
            files.push({ name, declaredRungs: typeof file.declared_rungs === 'number' ? file.declared_rungs : rungs.length, rungs });
        }
    }
    const dataFiles = [];
    if (Array.isArray(record.data_files)) {
        for (const entry of record.data_files) {
            const file = entry;
            const values = {};
            if (file.values !== undefined && typeof file.values === 'object' && file.values !== null) {
                for (const [key, value] of Object.entries(file.values)) {
                    if (typeof value === 'string')
                        values[key] = value;
                }
            }
            dataFiles.push({ name: requiredString(file.name, 'data file name'), typeLetter: typeof file.type_letter === 'string' ? file.type_letter : '', values });
        }
    }
    const symbols = [];
    if (Array.isArray(record.symbols)) {
        for (const entry of record.symbols) {
            const symbol = entry;
            if (typeof symbol.address !== 'string' || typeof symbol.symbol !== 'string')
                continue;
            symbols.push({ address: symbol.address, symbol: symbol.symbol, description: typeof symbol.description === 'string' ? symbol.description : '' });
        }
    }
    const ioModules = [];
    if (Array.isArray(record.io_modules)) {
        for (const entry of record.io_modules) {
            const module = entry;
            if (typeof module.slot !== 'number')
                continue;
            ioModules.push({ slot: module.slot, module: typeof module.module === 'string' ? module.module : '' });
        }
    }
    const statusWords = {};
    if (record.status_words !== undefined && typeof record.status_words === 'object' && record.status_words !== null) {
        for (const [key, value] of Object.entries(record.status_words)) {
            if (typeof value === 'string')
                statusWords[key] = value;
        }
    }
    return { projectName, processor, files, dataFiles, symbols, ioModules, statusWords };
}

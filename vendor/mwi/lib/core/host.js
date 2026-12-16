/**
 * What this host can honestly say about MotionWorks IEC.
 *
 * MotionWorks IEC is a Windows application and it is not installed everywhere.
 * The bundle must answer with a probe result — what was looked for and where —
 * rather than with a claimed pass. This module owns the known v3 release line,
 * the probe, the stubbable engine seam and the NOT_INSTALLED envelope.
 *
 * @module dsh-engineering-mwi/core/host
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { MwiError } from "./errors.js";
import { success } from "./result.js";
/** The product this bundle drives. */
export const MWI_PRODUCT = 'MotionWorks IEC 3 Pro';
/**
 * The published MotionWorks IEC v3 release line.
 *
 * The "1.19" that old notes recorded is the Ade/math-library version, not a
 * product release; no MotionWorks IEC release numbered 1.19 exists.
 */
export const MWI_KNOWN_VERSIONS = [
    '3.0.3',
    '3.1.0',
    '3.2.0',
    '3.3.0',
    '3.4.0',
    '3.5.0',
    '3.6.0',
    '3.6.1',
    '3.7.0',
    '3.7.5',
];
/** The most recent known v3 release. */
export const MWI_LATEST_KNOWN_VERSION = '3.7.5';
/** The known v3 line as one human-readable range. */
export const MWI_VERSION_LINE = '3.0.3–3.7.5';
/** The published v3 releases this bundle recognises, oldest first. */
export const MWI_VERSION_TABLE = [
    { version: '3.0.3', release: '2015-03-09', note: 'RN.MWIEC.19' },
    { version: '3.1.0', release: null, note: 'vendor v3 line' },
    { version: '3.2.0', release: null, note: 'vendor v3 line' },
    { version: '3.3.0', release: null, note: 'vendor v3 line' },
    { version: '3.4.0', release: null, note: 'vendor v3 line' },
    { version: '3.5.0', release: null, note: 'vendor v3 line' },
    { version: '3.6.0', release: null, note: 'vendor v3 line' },
    { version: '3.6.1', release: null, note: 'vendor v3 line' },
    { version: '3.7.0', release: null, note: 'vendor v3 line' },
    { version: '3.7.5', release: '2024-06-13', note: 'RN.MWIEC.45, current v3 release' },
];
/**
 * Parse a MotionWorks IEC version out of an About string, uninstall database row
 * or directory name.
 *
 * @param text - Text that may contain a three- or four-part version.
 * @returns The parsed version, or undefined when the text has none.
 */
export function normalizeMwiVersion(text) {
    const match = /(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?/.exec(text);
    if (match === null)
        return undefined;
    const version = `${match[1]}.${match[2]}.${match[3]}`;
    const build = match[4] ?? null;
    return {
        version,
        build,
        display: build === null ? version : `${version}.${build}`,
        known: MWI_KNOWN_VERSIONS.includes(version),
    };
}
/** One environment override for a deliberate, recorded installation list. */
const INSTALL_VERSIONS_ENV = 'MWI_INSTALL_VERSIONS';
/** The environment variable that points at an extracted help tree. */
const HELP_TREE_ENV = 'MWI_HELP_TREE';
/** Cache for the no-argument probe: the host does not change under one session. */
let cachedProbe;
/**
 * Read the machine uninstall database for MotionWorks IEC 3 rows.
 *
 * @returns The matching rows, or none when the registry cannot be read.
 */
function registryUninstallEntries() {
    const hives = [
        'HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
        'HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall',
    ];
    const entries = [];
    for (const hive of hives) {
        const result = spawnSync('reg', ['query', hive, '/s', '/f', 'MotionWorks IEC 3'], {
            encoding: 'utf8',
            timeout: 5000,
            windowsHide: true,
        });
        if (result.error !== undefined || typeof result.stdout !== 'string')
            continue;
        let displayName = null;
        let displayVersion = null;
        let installLocation = null;
        const flush = () => {
            if (displayName === null)
                return;
            if (/MotionWorks IEC 3/iu.test(displayName))
                entries.push({ displayName, displayVersion, installLocation });
            displayName = null;
            displayVersion = null;
            installLocation = null;
        };
        for (const line of result.stdout.split(/\r?\n/u)) {
            if (line.startsWith('HKEY_')) {
                flush();
                continue;
            }
            const match = /^\s{4}([A-Za-z]+)\s+REG_\w+\s+(.*)$/u.exec(line);
            if (match === null)
                continue;
            const key = match[1];
            const value = match[2];
            if (key === 'DisplayName')
                displayName = value.trim();
            else if (key === 'DisplayVersion')
                displayVersion = value.trim();
            else if (key === 'InstallLocation')
                installLocation = value.trim();
        }
        flush();
    }
    return entries;
}
/**
 * Read the file version resource of one executable.
 *
 * The probe never starts the IDE, but a found executable still carries its
 * version: PowerShell's VersionInfo reads it without launching anything, so a
 * host with MotionWorks installed does not report an empty version list.
 *
 * @param exePath - Absolute path to the executable.
 * @returns The file version string, or an empty string.
 */
function readExeVersion(exePath) {
    try {
        const literal = exePath.replace(/'/gu, "''");
        const result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `(Get-Item -LiteralPath '${literal}').VersionInfo.FileVersion`], { encoding: 'utf8', timeout: 8000, windowsHide: true });
        if (result.error !== undefined || typeof result.stdout !== 'string')
            return '';
        return result.stdout.trim();
    }
    catch {
        return '';
    }
}
/** The fix sentence shared with every not-installed answer. */
function installFix() {
    return `Install ${MWI_PRODUCT} (v3 line ${MWI_VERSION_LINE}) on Windows with the 32-bit COM bridge and Python engine, then re-run mw_ide_status; nothing on this host is claimed as verified MotionWorks behavior.`;
}
/** Sort three-part versions numerically. */
function sortVersions(versions) {
    return [...new Set(versions)].sort((left, right) => left.localeCompare(right, 'en', { numeric: true }));
}
/**
 * Probe the host for a MotionWorks IEC installation.
 *
 * The probe never starts the IDE and never invents a result: it reports every
 * location it inspected, whether that location exists, and the versions found.
 *
 * @param deps - Fakes for tests; omitted, the real host is inspected once.
 * @returns The probe result.
 */
export function probeMwiHost(deps = {}) {
    if (Object.keys(deps).length === 0 && cachedProbe !== undefined)
        return cachedProbe;
    const platform = deps.platform ?? process.platform;
    const env = deps.env ?? process.env;
    const exists = deps.exists ?? existsSync;
    const readDir = deps.readDir ?? ((path) => readdirSync(path));
    const windows = platform === 'win32';
    const located = [];
    const versions = [];
    const displays = [];
    let installRoot;
    const addVersion = (info) => {
        versions.push(info.version);
        displays.push(info.display);
    };
    located.push({
        kind: 'platform',
        where: `process.platform = ${platform}`,
        found: windows,
        note: windows ? 'Windows host.' : `${MWI_PRODUCT} is a Windows application; the vendor IDE and its 32-bit COM bridge cannot be installed on ${platform}.`,
    });
    const installDirs = [
        { where: join(env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)', 'Yaskawa', 'MotionWorks IEC 3 Pro'), kind: 'directory' },
        { where: join(env.ProgramFiles ?? 'C:\\Program Files', 'Yaskawa', 'MotionWorks IEC 3 Pro'), kind: 'directory' },
    ];
    for (const dir of installDirs) {
        const found = windows && exists(join(dir.where, 'Mwt.exe'));
        if (found && installRoot === undefined)
            installRoot = dir.where;
        located.push({ kind: dir.kind, where: `${dir.where}\\Mwt.exe`, found, note: found ? 'MotionWorks IEC executable found.' : 'No MotionWorks IEC executable there.' });
    }
    const programDataRoot = join(env.ProgramData ?? 'C:\\ProgramData', 'Yaskawa', 'MotionWorks IEC 3 Pro');
    let dataEntries = [];
    if (windows) {
        try {
            dataEntries = readDir(programDataRoot);
        }
        catch {
            dataEntries = [];
        }
    }
    const dataVersions = [];
    for (const entry of dataEntries) {
        const info = normalizeMwiVersion(entry);
        if (info === undefined)
            continue;
        addVersion(info);
        dataVersions.push(info.display);
    }
    located.push({
        kind: 'directory',
        where: `${programDataRoot}\\<version>`,
        found: dataVersions.length > 0,
        note: dataVersions.length > 0 ? 'Executable data directories present.' : 'No installed version directory was found.',
        ...(dataVersions.length > 0 ? { versions: dataVersions } : {}),
    });
    const uninstall = deps.uninstallRegistry === undefined
        ? (windows ? safeRegistry() : [])
        : safeCall(deps.uninstallRegistry);
    const registryVersions = [];
    for (const entry of uninstall) {
        const info = normalizeMwiVersion(entry.displayVersion ?? '');
        if (info === undefined)
            continue;
        addVersion(info);
        registryVersions.push(info.display);
        if (installRoot === undefined && entry.installLocation !== null && entry.installLocation !== '')
            installRoot = entry.installLocation;
    }
    located.push({
        kind: 'registry',
        where: 'HKLM\\SOFTWARE\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall (DisplayName = MotionWorks IEC 3*)',
        found: registryVersions.length > 0,
        note: registryVersions.length > 0 ? 'Uninstall rows named the installed version.' : 'No MotionWorks IEC 3 uninstall row there.',
        ...(registryVersions.length > 0 ? { versions: registryVersions } : {}),
    });
    const helpRoot = env[HELP_TREE_ENV];
    located.push({
        kind: 'help-tree',
        where: helpRoot === undefined ? `${HELP_TREE_ENV} (unset)` : `${HELP_TREE_ENV}=${helpRoot}`,
        found: helpRoot !== undefined && exists(join(helpRoot, 'index.json')),
        note: 'An extracted help tree only; the installed CHMs under %ProgramData%\\Yaskawa\\MotionWorks IEC 3 Pro\\<version>\\plc\\FW_LIB are not extracted by this probe.',
    });
    const envVersions = env[INSTALL_VERSIONS_ENV];
    if (envVersions !== undefined && envVersions !== '') {
        const names = envVersions.split(',').map(part => part.trim()).filter(part => part !== '');
        const recorded = [];
        for (const name of names) {
            const info = normalizeMwiVersion(name);
            if (info === undefined)
                continue;
            addVersion(info);
            recorded.push(info.display);
        }
        located.push({ kind: 'env', where: `${INSTALL_VERSIONS_ENV}=${envVersions}`, found: recorded.length > 0, note: 'Deliberately declared installation list.', ...(recorded.length > 0 ? { versions: recorded } : {}) });
    }
    located.push({
        kind: 'process',
        where: 'Mwt.exe and the Ade.Application.550 COM automation server',
        found: false,
        note: 'A probe does not start the vendor process; mw_ide_status asks the installed bridge instead.',
    });
    // The executable can be present while no version directory or uninstall row
    // records a version: read the file version resource of the exe that was
    // found, so installed_versions is not empty on a host that has MotionWorks.
    if (windows && installRoot !== undefined && versions.length === 0) {
        const exe = join(installRoot, 'Mwt.exe');
        let fileVersion = '';
        try {
            fileVersion = deps.fileVersion === undefined ? readExeVersion(exe) : deps.fileVersion(exe);
        }
        catch {
            fileVersion = '';
        }
        const info = normalizeMwiVersion(fileVersion);
        if (info !== undefined) {
            addVersion(info);
            located.push({ kind: 'file', where: exe, found: true, note: `The executable's file version resource reported ${info.display}.` });
        }
    }
    const sortedVersions = sortVersions(versions);
    const sortedDisplays = [...new Set(displays)].sort((left, right) => left.localeCompare(right, 'en', { numeric: true }));
    const installed = sortedVersions.length > 0 || installRoot !== undefined;
    const probe = {
        platform,
        installed,
        versions: sortedVersions,
        displays: sortedDisplays,
        known_versions: [...MWI_KNOWN_VERSIONS],
        latest_known: MWI_LATEST_KNOWN_VERSION,
        version_line: MWI_VERSION_LINE,
        looked_for: located,
        fix: installFix(),
        detail: installed
            ? `Detected ${MWI_PRODUCT} installation: ${sortedDisplays.join(', ')}.`
            : `No ${MWI_PRODUCT} installation was detected on ${platform}; ${located.length} locations were inspected and none reported a version.`,
        ...(installRoot === undefined ? {} : { install_root: installRoot }),
    };
    if (Object.keys(deps).length === 0)
        cachedProbe = probe;
    return probe;
}
/** Call a registry reader without letting a refusal crash the probe. */
function safeRegistry() {
    try {
        return registryUninstallEntries();
    }
    catch {
        return [];
    }
}
/** Call an injected reader without letting a refusal crash the probe. */
function safeCall(read) {
    try {
        return read();
    }
    catch {
        return [];
    }
}
/** A probe fixture for tests and for injected adapters. */
export function mwiProbeStub(overrides = {}) {
    return {
        platform: 'win32',
        installed: false,
        versions: [],
        displays: [],
        known_versions: [...MWI_KNOWN_VERSIONS],
        latest_known: MWI_LATEST_KNOWN_VERSION,
        version_line: MWI_VERSION_LINE,
        looked_for: [
            { kind: 'platform', where: 'process.platform = win32', found: true, note: 'Stub host.' },
            { kind: 'directory', where: 'C:\\Program Files (x86)\\Yaskawa\\MotionWorks IEC 3 Pro\\Mwt.exe', found: false, note: 'Stub probe: not inspected.' },
        ],
        fix: installFix(),
        detail: 'Stub probe for tests.',
        ...overrides,
    };
}
/** The honest not-runnable answer for one capability. */
export class MwiHostAdapter {
    probe;
    /**
     * @param probe - Host probe result; defaults to the real probe.
     */
    constructor(probe = probeMwiHost()) {
        this.probe = probe;
    }
    /**
     * Answer one capability from the probe.
     *
     * @param kind - Capability asked about.
     * @returns The answer, runnable only when the IDE was detected.
     */
    capability(kind) {
        const where = this.probe.looked_for.map(location => `${location.kind} at ${location.where}${location.found ? ' (found)' : ' (not found)'}`).join('; ');
        return {
            runnable: false,
            capability: kind,
            code: 'NOT_INSTALLED',
            message: `${MWI_PRODUCT} ${kind} is not runnable on this host: no installation was detected. The probe inspected ${where}. Known ${MWI_PRODUCT} v3 releases are ${MWI_VERSION_LINE}; no MotionWorks result is claimed.`,
            fix: this.fix(kind),
            looked_for: this.probe.looked_for,
            installed_versions: this.probe.versions,
            known_versions: this.probe.known_versions,
        };
    }
    /**
     * The not-runnable success envelope, or undefined when the IDE was found.
     *
     * @param kind - Capability asked about.
     * @returns The honest envelope, or undefined on a host with the IDE.
     */
    notRunnable(kind) {
        if (this.probe.installed)
            return undefined;
        const answer = this.capability(kind);
        return success(`${MWI_PRODUCT} ${kind} is not runnable on this host: no installation was detected, and no vendor result is claimed.`, {
            status: 'not-runnable',
            code: answer.code,
            capability: kind,
            message: answer.message,
            platform: this.probe.platform,
            installed_versions: this.probe.versions,
            known_versions: this.probe.known_versions,
            known_line: this.probe.version_line,
            looked_for: this.probe.looked_for,
            fix: answer.fix,
        }, [{ tool: 'mw_ide_status', why: 'Re-probe the host after the vendor IDE is installed.' }], {
            complete: false,
            unverified: [`${kind} behavior of ${MWI_PRODUCT}; the IDE is not installed on this host`],
        });
    }
    /**
     * Refuse a capability with the shared NOT_INSTALLED error.
     *
     * @param kind - Capability asked about.
     */
    requireRunnable(kind) {
        if (this.probe.installed)
            return;
        const answer = this.capability(kind);
        throw new MwiError('NOT_INSTALLED', `${MWI_PRODUCT} ${kind} is not runnable on this host: no installation was detected.`, answer.fix, answer.looked_for.map(location => location.where));
    }
    /** The fix for one capability. */
    fix(kind) {
        if (kind === 'compile') {
            return `Install ${MWI_PRODUCT} (v3 line ${MWI_VERSION_LINE}) on a Windows host, then re-run mw_ide_status and mw_compile; this host has no vendor IDE, so no compile verdict exists here.`;
        }
        if (kind === 'live') {
            return `Start ${MWI_PRODUCT} with the project open (mw_ide_start) on a Windows host; the 32-bit COM bridge cannot run without the installed IDE.`;
        }
        return `Run the profile end-to-end on a Windows host with ${MWI_PRODUCT} installed (Dev AryaCode); this host reports no installation, so the profile is not proved.`;
    }
}
/**
 * Build an engine stub tests can inject without Python.
 *
 * @param handlers - One response builder per engine verb.
 * @returns An engine that answers every verb.
 */
export function createStubEngine(handlers = {}) {
    return {
        async run(verb, request) {
            const handler = handlers[verb];
            return handler === undefined ? { ok: true, verb, stub: true } : handler(request);
        },
    };
}
/** The Python engine behind the stubbed seam. */
export class MwiEngineHost {
    engine;
    probe;
    /**
     * @param engine - The engine surface; a stub in tests.
     * @param probe - The host probe result asked about.
     */
    constructor(engine, probe = probeMwiHost()) {
        this.engine = engine;
        this.probe = probe;
    }
    /** Run one engine verb. */
    async run(verb, request, timeoutMs, signal) {
        return await this.engine.run(verb, request, timeoutMs, signal);
    }
}

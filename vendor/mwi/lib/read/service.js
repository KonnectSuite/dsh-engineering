/**
 * Read the saved project through the code engine.
 *
 * These reads describe the saved project, not the loaded IDE instance. Anything
 * that needs the live object model says so in its coverage.
 *
 * @module dsh-engineering-mwi/read/service
 */
import { createHash } from 'node:crypto';
import { MwiError } from "../core/errors.js";
import { HELP_TREE_ENV, probeHelpTree, readHelpTopic, searchHelpTopics } from "./help-tree.js";
/** Kinds `mw_list` can enumerate. */
export const LIST_KINDS = ['pou', 'variable', 'global', 'type', 'task', 'library'];
/** Kinds `mw_get` can read. */
export const GET_KINDS = ['pou', 'type', 'task', 'block', 'eip'];
/**
 * Make one source line safe to carry in a tool result.
 *
 * POU bodies come from the vendor's project container, and a line can carry a
 * lone surrogate or a control character; JSON cannot represent those
 * losslessly, so the harness refuses the whole result ("value is not lossless
 * JSON"). Replace what cannot survive the round trip rather than losing the
 * match: control characters are dropped, lone surrogates become U+FFFD, and
 * valid surrogate pairs are left untouched.
 *
 * @param line - The raw source line.
 * @returns Text that serialises and parses back unchanged.
 */
function sanitiseText(line) {
    let out = '';
    for (const ch of line) {
        const code = ch.codePointAt(0) ?? 0;
        if (code >= 0xD800 && code <= 0xDFFF) {
            out += String.fromCharCode(0xFFFD);
            continue;
        }
        if (code <= 0x08 || code === 0x0B || code === 0x0C || (code >= 0x0E && code <= 0x1F) || code === 0x7F)
            continue;
        out += ch;
    }
    return out;
}
/** The saved-project read service. */
export class ReadService {
    engine;
    nativeLibraries;
    helpRoot;
    /**
     * @param engine - Code engine over the project files.
     * @param nativeLibraries - Live IDE library inventory, when the host has one.
     *   A block interface is decoded against the installed libraries as well as the
     *   saved project, so without it a vendor block cannot be resolved. Reads stay
     *   usable without an IDE: the provider returns nothing and the engine answers
     *   for the project's own registry alone.
     * @param helpRoot - Extracted help tree, when the host has one. It makes the
     *   `help` source readable without the IDE; without it the engine path answers
     *   with whatever help corpus the package carries.
     */
    constructor(engine, nativeLibraries, helpRoot = process.env[HELP_TREE_ENV]) {
        this.engine = engine;
        this.nativeLibraries = nativeLibraries;
        this.helpRoot = helpRoot;
    }
    /** Confirm the engine can read one project. */
    async workflow(project) {
        return await this.engine.run('workflow_check', { project: project.directory }, 120_000);
    }
    /**
     * List one kind.
     *
     * @param project - Project to read.
     * @param kind - Listing kind.
     * @param options - Filter, paging and the POU for variable reads.
     * @returns Rows and the total before paging.
     */
    async list(project, kind, options = {}) {
        const rows = await this.rows(project, kind, options.pou);
        const filter = options.filter?.toLowerCase();
        const filtered = filter === undefined ? rows : rows.filter(row => JSON.stringify(row).toLowerCase().includes(filter));
        const offset = options.offset ?? 0;
        const limit = options.limit ?? 50;
        return { rows: filtered.slice(offset, offset + limit), total: filtered.length };
    }
    /**
     * Read one component by name.
     *
     * @param project - Project to read.
     * @param kind - Component kind.
     * @param name - Exact name.
     * @param library - Library name for a block interface.
     * @returns The component document.
     */
    async get(project, kind, name, library) {
        if (kind === 'pou') {
            const text = await this.engine.run('read_text', { project: project.directory, pou: name }, 60_000);
            // The edit preconditions take the hash of exactly this body. Computing it
            // here is what makes the documented `expected_body_sha256` obtainable from
            // this read at all: the engine returns the body, not its digest, and a
            // caller that has to find the hash elsewhere is a caller that guesses.
            const body = typeof text.body === 'string' ? text.body : undefined;
            const digest = body === undefined ? {} : { text_body_sha256: createHash('sha256').update(body).digest('hex') };
            return { ...text, project: project.directory, ...digest };
        }
        if (kind === 'block') {
            // The engine compares the saved library references with the installed
            // inventory, so a missing inventory is a refusal, not a crash: pass what the
            // host could observe (nothing when the IDE is closed).
            const native = this.nativeLibraries === undefined ? [] : await this.nativeLibraries().catch(() => []);
            return await this.engine.run('block_interface', {
                project: project.directory,
                name,
                native_libraries: native,
                ...(library === undefined ? {} : { library }),
            }, 60_000);
        }
        if (kind === 'eip')
            return await this.engine.run('eip_map', { project: project.directory }, 60_000);
        const rows = await this.rows(project, kind === 'type' ? 'type' : 'task');
        const found = rows.find(row => String(row.name).toLowerCase() === name.toLowerCase());
        if (found === undefined) {
            throw new MwiError('COMPONENT_NOT_FOUND', `No ${kind} named ${name} exists in ${project.name}.`, 'Call mw_list for the exact names.', rows.slice(0, 20).map(row => String(row.name)));
        }
        return { found };
    }
    /**
     * Search POU bodies for literal text.
     *
     * @param project - Project to read.
     * @param query - Case-insensitive literal text.
     * @param limit - Most matches.
     * @returns Matches in project order.
     */
    async search(project, query, limit = 50) {
        const bodies = await this.bodies(project, 100);
        const matches = [];
        let truncated = false;
        for (const body of bodies) {
            for (const [index, line] of body.lines.entries()) {
                if (!line.toLowerCase().includes(query.toLowerCase()))
                    continue;
                if (matches.length >= limit) {
                    truncated = true;
                    break;
                }
                matches.push({ pou: body.pou, line: index + 1, text: sanitiseText(line.trim()) });
            }
            if (truncated)
                break;
        }
        return { matches, truncated, scanned: bodies.length };
    }
    /**
     * Find a symbol in POU bodies.
     *
     * @param project - Project to read.
     * @param symbol - Declared or written symbol name.
     * @param limit - Most matches.
     * @returns Matches with the line that contains them.
     */
    async references(project, symbol, limit = 50) {
        const pattern = new RegExp(`(?<![\\w.])${symbol.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}(?![\\w])`, 'iu');
        const bodies = await this.bodies(project, 100);
        const matches = [];
        let truncated = false;
        for (const body of bodies) {
            for (const [index, line] of body.lines.entries()) {
                if (!pattern.test(line))
                    continue;
                if (matches.length >= limit) {
                    truncated = true;
                    break;
                }
                matches.push({ pou: body.pou, line: index + 1, text: sanitiseText(line.trim()) });
            }
            if (truncated)
                break;
        }
        return { matches, truncated, scanned: bodies.length };
    }
    /**
     * Run the static review surface.
     *
     * @param project - Project to read.
     * @param options - Optional POU and proposed body.
     * @returns Workflow, validation, unsupported-construct and program-review results.
     */
    async review(project, options = {}) {
        const workflow = await this.engine.run('workflow_check', { project: project.directory }, 120_000);
        const validate = await this.engine.run('validate', { project: project.directory }, 120_000);
        const unsupported = await this.engine.run('unsupported', { project: project.directory }, 60_000);
        const review = options.pou === undefined && options.body === undefined
            ? undefined
            : await this.engine.run('check_program', {
                project: project.directory,
                ...(options.pou === undefined ? {} : { pou: options.pou }),
                ...(options.body === undefined ? {} : { body: options.body }),
            }, 180_000);
        return { workflow, validate, unsupported, ...(review === undefined ? {} : { review }) };
    }
    /**
     * Search help and reviewed references.
     *
     * @param project - Project used for the workspace cache.
     * @param source - Help source: help, manual, reference or pattern.
     * @param query - Search term; omitted lists what is available.
     * @param limit - Most rows.
     * @returns The engine document with its source named.
     */
    async help(project, source, query, limit = 10) {
        if (source === 'help' && this.helpRoot !== undefined) {
            const tree = searchHelpTopics(this.helpRoot, query ?? '', limit);
            return {
                ok: true,
                source: 'help',
                topics: tree.matches,
                scanned: tree.scanned,
                truncated: tree.truncated,
                tree: probeHelpTree(this.helpRoot),
            };
        }
        if (source === 'help') {
            return await this.engine.run('installed_help', {
                ...(query === undefined ? {} : { query }),
                limit,
            }, 120_000);
        }
        if (source === 'manual') {
            return await this.engine.run('manual', { ...(query === undefined ? {} : { term: query }) }, 120_000);
        }
        if (source === 'reference') {
            return await this.engine.run('reference', { ...(query === undefined ? {} : { query }) }, 120_000);
        }
        return await this.engine.run('pattern', { ...(query === undefined ? {} : { name: query }) }, 60_000);
    }
    /**
     * Read one extracted help topic by id, without the IDE.
     *
     * @param id - Topic id returned by a `help` search.
     * @returns The topic with plain text.
     */
    async helpTopic(id) {
        if (this.helpRoot === undefined) {
            throw new MwiError('NOT_INSTALLED', 'No MotionWorks IEC help tree is available on this host.', `Set ${HELP_TREE_ENV} to an extracted MotionWorks IEC help tree, or install MotionWorks IEC 3 Pro so its CHMs exist under %ProgramData%\\Yaskawa\\MotionWorks IEC 3 Pro\\<version>\\plc\\FW_LIB\\<library>; this host has no installed help tree.`);
        }
        return readHelpTopic(this.helpRoot, id);
    }
    /** Read every POU body, capped. */
    async bodies(project, cap) {
        const listed = await this.engine.run('pous', { project: project.directory }, 120_000);
        const pous = listed.pous ?? [];
        const readable = pous.filter(pou => pou.has_st_body !== false && (pou.stream_language ?? 'ST') !== 'LD' && (pou.stream_language ?? 'ST') !== 'FBD').slice(0, cap);
        const bodies = [];
        for (const pou of readable) {
            try {
                const text = await this.engine.run('read_text', { project: project.directory, pou: pou.name }, 60_000);
                const body = typeof text.text === 'string' ? text.text : typeof text.body === 'string' ? text.body : '';
                bodies.push({ pou: pou.name, lines: body.split(/\r?\n/u) });
            }
            catch {
                // A graphical or protected POU has no text body; it is skipped and the
                // coverage names the gap.
            }
        }
        return bodies;
    }
    /** Map one kind to rows. */
    async rows(project, kind, pou) {
        if (kind === 'pou') {
            const listed = await this.engine.run('pous', { project: project.directory }, 120_000);
            return (listed.pous ?? []).map(row => ({
                name: String(row.name), language: row.language, has_st_body: row.has_st_body,
            }));
        }
        if (kind === 'global') {
            const globals = await this.engine.run('globals', { project: project.directory }, 120_000);
            return (globals.variables ?? []).map(row => ({ ...row, name: String(row.name) }));
        }
        if (kind === 'variable') {
            if (pou === undefined)
                throw new MwiError('POU_REQUIRED', 'Listing variables needs a POU.', 'Pass pou, or use kind global for resource globals.');
            const text = await this.engine.run('read_text', { project: project.directory, pou }, 60_000);
            return (text.variables ?? []).map(row => ({ ...row, name: String(row.name) }));
        }
        if (kind === 'type') {
            const types = await this.engine.run('types', { project: project.directory }, 120_000);
            return (types.types ?? []).map(row => ({ ...row, name: String(row.name) }));
        }
        if (kind === 'task') {
            const tasks = await this.engine.run('tasks', { project: project.directory }, 120_000);
            const bindings = tasks.bindings ?? [];
            const unassigned = tasks.unassigned ?? [];
            return [
                ...bindings.map(row => ({ ...row, name: String(row.name) })),
                ...unassigned.map(name => ({ name, kind: 'UNASSIGNED' })),
            ];
        }
        if (kind === 'library') {
            const library = await this.engine.run('library', { project: project.directory }, 120_000);
            const blocks = library.blocks ?? library.libraries ?? [];
            return blocks.map(row => ({ ...row, name: String(row.name ?? row.library ?? '') }));
        }
        throw new MwiError('UNKNOWN_KIND', `Unknown listing kind ${kind}.`, `Use one of: ${LIST_KINDS.join(', ')}.`);
    }
}

/**
 * Open L5X exports for one chat.
 *
 * A snapshot names the parsed document, the XML it came from, and the hash of
 * the bytes. Reads are pure over the document, so a project is parsed once;
 * every later call re-reads the file only to prove the document is still the
 * file's content.
 *
 * Handles belong to the calling chat. A second chat starts with none open,
 * which is why an unknown handle names the handles that chat does have.
 *
 * @module dsh-engineering-l5x/session
 */
import { createHash, randomUUID } from 'node:crypto';
import { L5xParseError, loadL5x } from "./model/index.js";
import { styleProfileOf } from "./engine/style.js";
import { L5xError } from "./core/errors.js";
import { decodeExport } from "./fs.js";
/** A failure raised by an analysis engine. */
export class EngineeringError extends L5xError {
    /**
     * @param code - Stable identifier for tests and logs.
     * @param message - What failed, in the reader's terms.
     * @param fix - The next call or check; defaults to re-reading the project state.
     */
    constructor(code, message, fix = 'Call l5x_project_overview to confirm the project state, then retry.') {
        super(code, message, fix);
    }
}
/** Most projects one chat retains before the oldest is dropped. */
const MAX_PROJECTS = 4;
/** How many dropped handles a chat remembers, so a lost one can be explained by path. */
const EVICTION_HISTORY = 20;
/** The parsed-document store, keyed by chat. */
export class ProjectSession {
    fs;
    maxFileBytes;
    policy;
    /** Projects per chat; the key is the calling session object. */
    chats = new WeakMap();
    /** Projects for a call without a chat identity, which happens only in tests. */
    detached = new Map();
    /** Handles the project cap dropped per chat, oldest first, so `UNKNOWN_PROJECT` can name the path. */
    evicted = new WeakMap();
    /** How many of each chat's dropped handles a caller has already been told about. */
    reported = new WeakMap();
    /**
     * @param fs - Filesystem provider for the profile.
     * @param maxFileBytes - Largest export one open will read.
     * @param policy - Per-session sandbox policy, resolved for every mutation this store writes.
     */
    constructor(fs, maxFileBytes, policy) {
        this.fs = fs;
        this.maxFileBytes = maxFileBytes;
        this.policy = policy;
    }
    /**
     * Handles open in the calling chat, in open order.
     *
     * @param exec - Calling context; its chat selects the handle set.
     * @returns The handles that chat can pass to a read.
     */
    ids(exec) {
        return [...this.projectsOf(exec).keys()];
    }
    /**
     * Read, parse and retain one export for the calling chat.
     *
     * @param requestedPath - Path as the caller supplied it, absolute or relative to the session workspace.
     * @param exec - Calling context: cancellation, workspace root, and chat identity.
     * @returns The retained project, including its handle.
     */
    async open(requestedPath, exec) {
        const { bytes, target, displayPath } = await this.readBytes(requestedPath, exec);
        const xml = decodeExport(bytes);
        if (/<!DOCTYPE\b|<!ENTITY\b/iu.test(xml)) {
            throw new L5xError('UNSUPPORTED_XML', 'The export declares a DTD or an entity, which this plugin does not accept.', 'Re-export the project from Studio 5000 without a custom DTD, then reopen it.');
        }
        let document;
        try {
            document = loadL5x(xml);
        }
        catch (error) {
            throw new L5xError('INVALID_L5X', error instanceof L5xParseError ? error.message : `The file is not a readable L5X export: ${String(error)}`, 'Open a full L5X export from Studio 5000 (File > Save As > L5X), then retry.');
        }
        const sha256 = createHash('sha256').update(bytes).digest('hex');
        const targetType = attribute(xml, 'TargetType');
        const softwareRevision = attribute(xml, 'SoftwareRevision');
        const major = Number.parseInt(softwareRevision, 10);
        if (Number.isFinite(major) && major < 19) {
            throw new L5xError('UNSUPPORTED_REVISION', `Software revision ${softwareRevision} predates the revision-19 target this parser supports.`, 'Re-export the project from Studio 5000 revision 19 or later, then open that L5X.');
        }
        const project = {
            id: randomUUID(),
            requestedPath,
            path: displayPath,
            target,
            sha256,
            bytes: bytes.length,
            xml,
            document,
            softwareRevision,
            verification: verificationOf(major),
            targetType,
            exportKind: targetType === 'Controller' ? 'controller' : 'component',
            origin: attribute(xml, 'ExportDate') === 'Preview' || isPreviewPath(requestedPath) ? 'preview_document' : 'studio_export',
            features: featureLevels(xml),
            protectedRoutines: (xml.match(/<EncodedData\b[^>]*EncodedType="Routine"/gu) ?? []).length,
            openedAt: new Date().toISOString(),
        };
        const projects = this.projectsOf(exec);
        projects.set(project.id, project);
        while (projects.size > MAX_PROJECTS) {
            const oldest = projects.keys().next().value;
            if (oldest === undefined)
                break;
            // Dropping a handle silently is how a caller loses the baseline it exported two calls ago and
            // reads UNKNOWN_PROJECT as a bug about the file. Keep the path so the failure can name it.
            const droppedProject = projects.get(oldest);
            projects.delete(oldest);
            const dropped = [...(this.evicted.get(projects) ?? []), { id: oldest, path: droppedProject?.requestedPath ?? droppedProject?.path ?? 'an earlier project' }];
            this.evicted.set(projects, dropped.slice(-EVICTION_HISTORY));
        }
        return project;
    }
    /**
     * Handles the project cap dropped in this chat, in the order they were dropped.
     *
     * @param exec - Calling context; its chat selects the handle set.
     * @returns Dropped handles with the path they were opened from.
     */
    evictedIds(exec) {
        return [...(this.evicted.get(this.projectsOf(exec)) ?? [])];
    }
    /**
     * Dropped handles the caller has not been told about yet.
     *
     * A cap that drops a project silently is the reason a baseline exported two calls ago reads as
     * `UNKNOWN_PROJECT`, so an open reports what it cost.
     *
     * @param exec - Calling context; its chat selects the handle set.
     * @returns Handles dropped since the last report, oldest first.
     */
    takeEvictions(exec) {
        const projects = this.projectsOf(exec);
        const all = this.evicted.get(projects) ?? [];
        const seen = this.reported.get(projects) ?? 0;
        if (all.length <= seen)
            return [];
        this.reported.set(projects, all.length);
        return all.slice(seen);
    }
    /**
     * Resolve the project a read applies to and prove it is still current.
     *
     * @param projectId - Explicit handle, or undefined to use the single open project in this chat.
     * @param exec - Calling context: cancellation and chat identity.
     * @returns The open project.
     */
    async require(projectId, exec) {
        const projects = this.projectsOf(exec);
        const ids = [...projects.keys()];
        const project = projectId === undefined || projectId === ''
            ? this.single(ids, projects)
            : projects.get(projectId);
        if (project === undefined) {
            const dropped = this.evictedIds(exec).find(entry => entry.id === projectId);
            if (dropped !== undefined) {
                throw new L5xError('UNKNOWN_PROJECT', `Project ${JSON.stringify(projectId)} was dropped when this chat opened more than ${MAX_PROJECTS} projects: only the newest ${MAX_PROJECTS} stay open.`, `Call l5x_open_project with ${JSON.stringify(dropped.path)} again, then retry.`, ids);
            }
            throw new L5xError('UNKNOWN_PROJECT', `No project is open with project_id ${JSON.stringify(projectId)} in this chat.`, ids.length === 0
                ? 'Call l5x_open_project with the L5X path, then retry.'
                : `Pass one of this chat's open project ids: ${ids.join(', ')}.`, ids);
        }
        const bytes = await this.fs.readBytes(project.target, exec?.signal, this.maxFileBytes);
        const sha256 = createHash('sha256').update(bytes).digest('hex');
        if (sha256 !== project.sha256) {
            throw new L5xError('STALE_EXPORT', `The export changed since l5x_open_project: ${project.requestedPath}`, 'Call l5x_open_project again on the same path, then repeat the read.');
        }
        return project;
    }
    /**
     * Read the house style of one open project.
     *
     * @param projectId - Explicit handle, or undefined for the chat's only project.
     * @param exec - Calling context.
     * @returns The profile in the shared resources schema.
     */
    async styleProfile(projectId, exec) {
        return styleProfileOf(await this.require(projectId, exec));
    }
    /**
     * Resolve one path through the filesystem provider without reading it.
     *
     * @param requestedPath - Path as the caller supplied it.
     * @param exec - Calling context: cancellation and workspace root.
     * @returns The resolved path.
     */
    async resolvePath(requestedPath, exec) {
        const target = await this.fs.resolve(requestedPath, {
            ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
            ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
        });
        return target.displayPath;
    }
    /**
     * Whether one path already exists.
     *
     * @param requestedPath - Path as the caller supplied it.
     * @param exec - Calling context: cancellation and workspace root.
     * @returns True when the provider reports a file or folder there.
     */
    async exists(requestedPath, exec) {
        const target = await this.fs.resolve(requestedPath, {
            ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
            ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
        });
        return (await this.fs.stat(target, exec?.signal)) !== undefined;
    }
    /**
     * Write one text file at an exact path, without the `.L5X` restriction.
     *
     * Used by the documentation bundle: the provider creates missing parent
     * folders, so a new `output_root` needs no separate mkdir.
     *
     * @param requestedPath - Destination as the caller supplied it.
     * @param text - File contents.
     * @param exec - Calling context: cancellation and workspace root.
     * @returns The resolved destination.
     */
    /**
     * The sandbox policy to stamp on one mutation.
     *
     * The provider falls back to the deployment default when this is absent, so an
     * omitted policy is not "no policy": it is workspace-write, even in a session
     * whose mode is wider. Resolve what the host service says about this session.
     * @param exec - The calling tool execution context.
     * @returns The policy, or undefined when this composition has no policy service.
     */
    policyFor(exec) {
        if (this.policy === undefined)
            return undefined;
        const owner = exec?.agent?.session;
        return this.policy.resolve(owner === undefined ? {} : { session: owner });
    }
    async writeTextAt(requestedPath, text, exec) {
        if (this.fs.writeText === undefined) {
            throw new L5xError('OUTPUT_UNAVAILABLE', 'The filesystem provider in this profile cannot write files.', 'Use a profile whose filesystem provider allows writes.');
        }
        const target = await this.fs.resolve(requestedPath, {
            ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
            ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
        });
        await this.fs.writeText(target, text, { kind: 'createIfAbsent' }, exec?.signal, this.policyFor(exec)).catch((error) => {
            // A provider denial is an environment condition, not a plugin defect: state the destination
            // and what to change, and say plainly that nothing was written.
            throw new L5xError('WRITE_DENIED', `The filesystem provider refused to write ${target.displayPath}: ${error instanceof Error ? error.message : String(error)}`, 'Choose a path the provider allows (for example one inside its writable workspace) or grant write access to this folder; the draft was not written.');
        });
        return target.displayPath;
    }
    /**
     * Read one text file from the workspace.
     *
     * Used by the ladder preview when the rungs were written to a file instead of
     * being pasted into the call.
     *
     * @param requestedPath - File as the caller supplied it.
     * @param exec - Calling context: cancellation and workspace root.
     * @returns The decoded text.
     */
    async readTextAt(requestedPath, exec) {
        const target = await this.fs.resolve(requestedPath, {
            ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
            ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
        });
        const bytes = await this.fs.readBytes(target, exec?.signal);
        return new TextDecoder('utf-8').decode(bytes);
    }
    /**
     * Write one prepared draft to a new path, never overwriting.
     *
     * @param outputPath - Destination as the caller supplied it.
     * @param text - The prepared L5X document.
     * @param exec - Calling context: cancellation and workspace root.
     * @returns The resolved destination.
     */
    async writeNew(outputPath, text, exec) {
        if (!/\.l5x$/iu.test(outputPath)) {
            throw new L5xError('OUTPUT_EXTENSION', 'The draft must be written to an .L5X file.', 'Pass output_path ending in .L5X.');
        }
        const target = await this.fs.resolve(outputPath, {
            ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
            ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
        });
        const info = await this.fs.stat(target, exec?.signal);
        if (info !== undefined) {
            throw new L5xError('OUTPUT_EXISTS', `A file already exists at ${outputPath}.`, 'Pass a new output_path; this tool never overwrites an existing file.');
        }
        if (this.fs.writeText === undefined) {
            throw new L5xError('OUTPUT_UNAVAILABLE', 'The filesystem provider in this profile cannot write files.', 'Use a profile whose filesystem provider allows writes, or copy the draft text into Studio manually.');
        }
        await this.fs.writeText(target, text, { kind: 'createIfAbsent' }, exec?.signal, this.policyFor(exec)).catch((error) => {
            throw new L5xError('WRITE_DENIED', `The filesystem provider refused to write ${target.displayPath}: ${error instanceof Error ? error.message : String(error)}`, 'Choose a path the provider allows (for example one inside its writable workspace) or grant write access to this folder; nothing was written.');
        });
        return target.displayPath;
    }
    /** The handle set for one calling chat. */
    projectsOf(exec) {
        const chat = exec?.chat;
        if (chat === undefined)
            return this.detached;
        const existing = this.chats.get(chat);
        if (existing !== undefined)
            return existing;
        const created = new Map();
        this.chats.set(chat, created);
        return created;
    }
    /** The single open project in one chat, or the failure that explains how to choose one. */
    single(ids, projects) {
        const only = ids[0];
        if (only === undefined) {
            throw new L5xError('NO_PROJECT', 'No project is open in this chat.', 'Open an export with l5x_open_project when the task is about an existing project; for chat-only ladder composition with no file, call l5x_compose_logic and paste its paste_text.');
        }
        if (ids.length > 1) {
            throw new L5xError('AMBIGUOUS_PROJECT', `${ids.length} projects are open in this chat, so project_id is required.`, `Pass one of this chat's open project ids: ${ids.join(', ')}.`, ids);
        }
        return projects.get(only);
    }
    /** Resolve, check and read one path through the filesystem provider. */
    async readBytes(requestedPath, exec) {
        if (requestedPath.trim() === '') {
            throw new L5xError('INVALID_ARGUMENT', 'path is required.', 'Pass the L5X file path, for example "C:/Projects/Line/Line.L5X".');
        }
        const target = await this.fs.resolve(requestedPath, {
            ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
            ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
        });
        const info = await this.fs.stat(target, exec?.signal);
        if (info === undefined) {
            throw new L5xError('FILE_NOT_FOUND', `No file exists at ${requestedPath}.`, 'Check the path. Use an absolute path or a path inside this workspace, and the .L5X extension.');
        }
        if (info.type !== 'file') {
            throw new L5xError('INVALID_PATH', `${requestedPath} is not a file.`, 'Pass the path of one .L5X export, not a directory.');
        }
        return { bytes: await this.fs.readBytes(target, exec?.signal, this.maxFileBytes), target, displayPath: target.displayPath };
    }
}
/** Read one attribute from the export root element. */
function attribute(xml, name) {
    const root = /<RSLogix5000Content\b([^>]*)>/u.exec(xml)?.[1] ?? '';
    return new RegExp(`\\b${name}=["']([^"']*)["']`, 'u').exec(root)?.[1] ?? '';
}
/** Revisions the parser has been exercised against; anything else is still read, but flagged. */
const OBSERVED_REVISIONS = new Set([19, 33, 34, 36, 37]);
/** Whether a path sits in the folder the ladder preview writes. */
function isPreviewPath(path) {
    return /(^|[\\/])\.l5x-preview([\\/]|$)/iu.test(path);
}
/** Whether a revision is in the observed test matrix. */
function verificationOf(major) {
    return OBSERVED_REVISIONS.has(major) ? 'observed_parse' : 'untested_revision';
}
/** Feature analysis level for one export. */
function featureLevels(xml) {
    return {
        ladder: 'analyzed',
        structuredText: 'analyzed',
        functionBlock: xml.includes('<FBDContent') ? 'partial' : 'not_present',
        sequentialFunctionChart: xml.includes('<SFCContent') ? 'partial' : 'not_present',
        alarms: /<Alarm\b|<TagBasedAlarm\b/u.test(xml) ? 'partial' : 'not_present',
        protectedContent: /<EncodedData\b|Encrypted="true"|SourceProtected="true"/u.test(xml) ? 'unsupported' : 'not_present',
    };
}

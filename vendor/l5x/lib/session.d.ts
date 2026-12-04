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
import { type L5xDocument, type L5xTag } from './model/index.ts';
import { type L5xStyleProfile } from './engine/style.ts';
import type { ExecContext } from './core/tool.ts';
import { L5xError } from './core/errors.ts';
import type { FsService, FsTarget, SandboxPolicyResolver } from './core/tool.ts';
/** How completely one export feature can be analyzed. */
export type FeatureLevel = 'analyzed' | 'partial' | 'unsupported' | 'not_present';
/** One parsed export, identified by the handle the reader passes back. */
export interface ProjectSnapshot {
    /** Handle returned by `l5x_open_project`. */
    readonly id: string;
    /** Path as the caller supplied it. */
    readonly requestedPath: string;
    /** Routines whose bodies are encrypted in this export, so they cannot be read. */
    readonly protectedRoutines?: number;
    /** Resolved path the filesystem provider returned, for model- and engine-facing output. */
    readonly path: string;
    /** Filesystem target used to re-read the export. */
    readonly target: FsTarget;
    /** SHA-256 of the bytes this document was parsed from. */
    readonly sha256: string;
    /** Size of the export in bytes. */
    readonly bytes: number;
    /** Decoded XML text. */
    readonly xml: string;
    /** The parsed document. */
    readonly document: L5xDocument;
    /** Tags a draft declares that the export does not have yet; composition resolves them, nothing is written. */
    readonly stagedTags?: readonly L5xTag[];
    /** Program the rung being composed belongs to, so a local tag is resolved only in its own program. */
    readonly programScope?: string;
    /** Studio software revision the export declares. */
    readonly softwareRevision: string;
    /** Whether this revision is in the parser's observed test matrix. */
    readonly verification: 'observed_parse' | 'untested_revision';
    /** Export target type, `Controller` for a full project. */
    readonly targetType: string;
    /** Whether the export is a whole controller or one component. */
    readonly exportKind: 'controller' | 'component';
    /**
     * Where the file came from.
     *
     * `preview_document` is the drawing container `l5x_rung_preview` and the composer write: its
     * controller name, processor type and revision are placeholders, so nothing may be authored or
     * verified against them. Detected from the path and the `ExportDate="Preview"` marker Studio never
     * writes.
     */
    readonly origin: 'studio_export' | 'preview_document';
    /** Feature analysis level for this export. */
    readonly features: Readonly<Record<string, FeatureLevel>>;
    /** ISO timestamp of the open. */
    readonly openedAt: string;
}
/** A failure raised by an analysis engine. */
export declare class EngineeringError extends L5xError {
    /**
     * @param code - Stable identifier for tests and logs.
     * @param message - What failed, in the reader's terms.
     * @param fix - The next call or check; defaults to re-reading the project state.
     */
    constructor(code: string, message: string, fix?: string);
}
/** The parsed-document store, keyed by chat. */
export declare class ProjectSession {
    private readonly fs;
    private readonly maxFileBytes;
    private readonly policy?;
    /** Projects per chat; the key is the calling session object. */
    private readonly chats;
    /** Projects for a call without a chat identity, which happens only in tests. */
    private readonly detached;
    /** Handles the project cap dropped per chat, oldest first, so `UNKNOWN_PROJECT` can name the path. */
    private readonly evicted;
    /** How many of each chat's dropped handles a caller has already been told about. */
    private readonly reported;
    /**
     * @param fs - Filesystem provider for the profile.
     * @param maxFileBytes - Largest export one open will read.
     * @param policy - Per-session sandbox policy, resolved for every mutation this store writes.
     */
    constructor(fs: FsService, maxFileBytes: number, policy?: SandboxPolicyResolver | undefined);
    /**
     * Handles open in the calling chat, in open order.
     *
     * @param exec - Calling context; its chat selects the handle set.
     * @returns The handles that chat can pass to a read.
     */
    ids(exec?: ExecContext): readonly string[];
    /**
     * Read, parse and retain one export for the calling chat.
     *
     * @param requestedPath - Path as the caller supplied it, absolute or relative to the session workspace.
     * @param exec - Calling context: cancellation, workspace root, and chat identity.
     * @returns The retained project, including its handle.
     */
    open(requestedPath: string, exec?: ExecContext): Promise<ProjectSnapshot>;
    /**
     * Handles the project cap dropped in this chat, in the order they were dropped.
     *
     * @param exec - Calling context; its chat selects the handle set.
     * @returns Dropped handles with the path they were opened from.
     */
    evictedIds(exec?: ExecContext): readonly {
        readonly id: string;
        readonly path: string;
    }[];
    /**
     * Dropped handles the caller has not been told about yet.
     *
     * A cap that drops a project silently is the reason a baseline exported two calls ago reads as
     * `UNKNOWN_PROJECT`, so an open reports what it cost.
     *
     * @param exec - Calling context; its chat selects the handle set.
     * @returns Handles dropped since the last report, oldest first.
     */
    takeEvictions(exec?: ExecContext): readonly {
        readonly id: string;
        readonly path: string;
    }[];
    /**
     * Resolve the project a read applies to and prove it is still current.
     *
     * @param projectId - Explicit handle, or undefined to use the single open project in this chat.
     * @param exec - Calling context: cancellation and chat identity.
     * @returns The open project.
     */
    require(projectId: string | undefined, exec?: ExecContext): Promise<ProjectSnapshot>;
    /**
     * Read the house style of one open project.
     *
     * @param projectId - Explicit handle, or undefined for the chat's only project.
     * @param exec - Calling context.
     * @returns The profile in the shared resources schema.
     */
    styleProfile(projectId: string | undefined, exec?: ExecContext): Promise<L5xStyleProfile>;
    /**
     * Resolve one path through the filesystem provider without reading it.
     *
     * @param requestedPath - Path as the caller supplied it.
     * @param exec - Calling context: cancellation and workspace root.
     * @returns The resolved path.
     */
    resolvePath(requestedPath: string, exec?: ExecContext): Promise<string>;
    /**
     * Whether one path already exists.
     *
     * @param requestedPath - Path as the caller supplied it.
     * @param exec - Calling context: cancellation and workspace root.
     * @returns True when the provider reports a file or folder there.
     */
    exists(requestedPath: string, exec?: ExecContext): Promise<boolean>;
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
    private policyFor;
    writeTextAt(requestedPath: string, text: string, exec?: ExecContext): Promise<string>;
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
    readTextAt(requestedPath: string, exec?: ExecContext): Promise<string>;
    /**
     * Write one prepared draft to a new path, never overwriting.
     *
     * @param outputPath - Destination as the caller supplied it.
     * @param text - The prepared L5X document.
     * @param exec - Calling context: cancellation and workspace root.
     * @returns The resolved destination.
     */
    writeNew(outputPath: string, text: string, exec?: ExecContext): Promise<string>;
    /** The handle set for one calling chat. */
    private projectsOf;
    /** The single open project in one chat, or the failure that explains how to choose one. */
    private single;
    /** Resolve, check and read one path through the filesystem provider. */
    private readBytes;
}

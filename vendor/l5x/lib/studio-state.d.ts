/**
 * Provenance for ACD exports and verified builds, scoped to one chat.
 *
 * An ACD export is only usable as a baseline for a later build when this chat
 * exported that exact L5X from that exact ACD: both hashes must still match.
 * The record is what makes that check possible without trusting a path.
 *
 * @module dsh-engineering-l5x/studio-state
 */
import type { ExecContext } from './core/tool.ts';
import type { DownloadReview } from './engine/download-review.ts';
/** One SDK build that passed and may be downloaded with its verification id. */
export interface VerifiedBuild {
    /** Built ACD path. */
    readonly path: string;
    /** SHA-256 of the built ACD at verification time. */
    readonly sha256: string;
    /** Baseline L5X the build was reviewed against. */
    readonly baselinePath: string;
    /** Edited L5X the build imported. */
    readonly sourcePath: string;
    /** Review recorded with the build, including both L5X hashes. */
    readonly review: Pick<DownloadReview, 'baseline_sha256' | 'source_sha256'>;
}
/** One L5X produced by `l5x_export_acd_to_l5x`, with the hashes that bind it. */
export interface AcdExportRecord {
    /** Resolved ACD that was exported. */
    readonly acdPath: string;
    /** Resolved L5X that was written. */
    readonly l5xPath: string;
    /** SHA-256 of the ACD bytes at export time. */
    readonly acdSha256: string;
    /** SHA-256 of the L5X bytes at export time. */
    readonly l5xSha256: string;
}
/** Exports and verified builds, scoped to the chat that ran them. */
export declare class StudioState {
    private readonly sessionChats;
    private readonly sessionBuilds;
    private readonly chats;
    private readonly detached;
    private readonly buildChats;
    private readonly detachedBuilds;
    /**
     * Controller names this chat already handed to the SDK importer.
     *
     * Keyed by the chat's export map, so it reuses that map's chat resolution. The SDK keeps its own
     * registration per controller name, and a second import of the same name aborts with
     * XMLSrv_E_IMPORT_ABORTED_NO_CHANGES; naming the earlier attempt is what makes that diagnosable.
     */
    private readonly imported;
    /**
     * Record one export.
     *
     * @param exec - Calling context; its chat owns the record.
     * @param record - Export binding to remember.
     */
    record(exec: ExecContext | undefined, record: AcdExportRecord): void;
    /**
     * The export that produced one L5X, if this chat produced it.
     *
     * @param exec - Calling context.
     * @param l5xPath - Resolved L5X path.
     * @returns The export record, or undefined.
     */
    forL5x(exec: ExecContext | undefined, l5xPath: string): AcdExportRecord | undefined;
    /**
     * Remember one build that passed and may later be downloaded.
     *
     * @param exec - Calling context.
     * @param id - Verification id returned to the caller.
     * @param build - Build binding and its review.
     */
    addVerified(exec: ExecContext | undefined, id: string, build: VerifiedBuild): void;
    /**
     * The build behind one verification id, if this chat produced it.
     *
     * @param exec - Calling context.
     * @param id - Verification id.
     * @returns The verified build, or undefined.
     */
    verified(exec: ExecContext | undefined, id: string): VerifiedBuild | undefined;
    /**
     * Remember one controller name this chat asked the importer to open.
     *
     * @param exec - Calling context.
     * @param name - Controller name the export declares.
     */
    recordImport(exec: ExecContext | undefined, name: string): void;
    /**
     * Controller names this chat already imported, oldest first.
     *
     * @param exec - Calling context.
     * @returns The names recorded so far.
     */
    importedNames(exec: ExecContext | undefined): readonly string[];
    /** The record map for one calling chat. */
    private chatsOf;
    /** The verified-build map for one calling chat. */
    private buildsOf;
}

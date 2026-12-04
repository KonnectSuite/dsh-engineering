/**
 * The ECAD row's workspace state: open sheets, the profile and the index.
 *
 * A sheet is read and parsed at most once per chat until the caller asks for a
 * reload, so a set-level review does not re-parse the same drawings. The files
 * this class writes are the engine's own workspace artifacts under `.ecad/`
 * (previews, index, profile, renders, documentation); source drawings are only
 * ever read, and a deliverable names its own new output with a create guard.
 * Drawing geometry is not edited here: authoring happens in AryaCAD Electrical
 * through its MCP bridge, and this row only re-reads what that app wrote.
 *
 * Writes outside `.ecad/` require the row's writes switch, which is off by
 * default. A refused or failed provider write becomes a typed error naming the
 * target and saying plainly that nothing was written.
 *
 * @module dsh-engineering-ecad/session
 */
import type { EcadDiff, EcadProfile, EcadSheetModel, EcadTitleBlock, EcadWorkspaceIndex } from './engine/index.ts';
import type { OpenedSheet } from './engine/index.ts';
import type { ExecContext, FsService, FsTarget, SandboxPolicyResolver } from './core.ts';
import type { ConversionInfo, DrawingFormat, DrawingOutput, ReadDrawing, WrittenDrawing } from './drawings.ts';
/** The engine module, imported on first use so a mounted row pays nothing until it reads. */
type EngineModule = typeof import('./engine/index.ts');
/**
 * Load the engine module once.
 *
 * @returns the engine namespace.
 */
export declare function engine(): Promise<EngineModule>;
/** Where the row keeps its own workspace artifacts. */
export declare const ECAD_DIR = ".ecad";
/** The confirmed workspace profile. */
export declare const PROFILE_FILE = ".ecad/profile.json";
/** The workspace drawing index written by `ecad_scan`. */
export declare const INDEX_FILE = ".ecad/index.json";
/** Cached render models, one per drawing path. */
export declare const PREVIEW_DIR = ".ecad/previews";
/** Rendered SVG previews. */
export declare const RENDER_DIR = ".ecad/renders";
/** Documentation bundles written by `ecad_document`. */
export declare const DOCUMENT_DIR = ".ecad/documentation";
/** Most single sheets one chat keeps parsed. */
export declare const MAX_CACHED_SHEETS = 8;
/** A parsed drawing and the facts later calls report. */
export interface SheetView {
    /** Path as the caller supplied it. */
    readonly requestedPath: string;
    /** Resolved display path used for output. */
    readonly path: string;
    /** SHA-256 of the source bytes this view was built from. */
    readonly sha256: string;
    /** Source size in bytes. */
    readonly sourceBytes: number;
    /** Format read from the source path. */
    readonly format: DrawingFormat;
    /** Conversion detail for a non-DXF conversion, absent for DXF. */
    readonly conversion?: ConversionInfo;
    /** The opened database (mutable; a fresh open is used for every edit). */
    readonly opened: OpenedSheet;
    /** The render model. */
    readonly model: EcadSheetModel;
}
/** The workspace profile and where it came from. */
export interface WorkspaceProfile {
    readonly profile: EcadProfile;
    readonly source: 'workspace' | 'default';
    /** Artifact path when the profile was read from the workspace. */
    readonly path?: string;
}
/** The cached index and where it came from. */
export interface WorkspaceIndexState {
    readonly index: EcadWorkspaceIndex;
    readonly path: string;
}
/** Limits and switches the row was configured with. */
export interface EcadSessionOptions {
    /** Whether tools may write outside `.ecad/`. */
    readonly writes: boolean;
    /** Largest drawing one open will read. */
    readonly maxFileBytes: number;
    /** Most files one scan or backup may touch. */
    readonly maxFiles: number;
    /** Entity cap per layout when a model is built. */
    readonly maxEntities: number;
    /** Per-session sandbox policy, resolved for every mutation this session writes. */
    readonly policy?: SandboxPolicyResolver;
}
/**
 * Join a workspace root and a relative artifact path.
 *
 * @param root - workspace root, possibly empty.
 * @param relative - forward-slash relative path.
 * @returns a path the filesystem provider resolves.
 */
export declare function joinPath(root: string, relative: string): string;
/**
 * The parent directory of a display path, or `.` when it has none.
 *
 * @param path - display path.
 */
export declare function parentOf(path: string): string;
/**
 * The file name of a display path.
 *
 * @param path - display path.
 */
export declare function baseNameOf(path: string): string;
/**
 * The file name without its extension.
 *
 * @param path - display path.
 */
export declare function stemOf(path: string): string;
/**
 * The workspace ECAD state for one mounted row.
 */
export declare class EcadSession {
    readonly fs: FsService;
    /** Whether tools may write outside `.ecad/`. */
    readonly writes: boolean;
    /** Largest drawing one open will read. */
    readonly maxFileBytes: number;
    /** Most files one scan or backup may touch. */
    readonly maxFiles: number;
    /** Entity cap per layout when a model is built. */
    readonly maxEntities: number;
    /** Sheets per chat, keyed by resolved display path. */
    private readonly chats;
    /** Sheets for a call without a chat identity, which happens only in tests. */
    private readonly detached;
    /**
     * @param fs - filesystem provider, addressed by resolved targets.
     * @param options - row switches and limits.
     * @param policy - per-session sandbox policy for writes.
     */
    constructor(fs: FsService, options: EcadSessionOptions);
    /** Per-session sandbox policy, when the composition offers one. */
    private readonly policy?;
    /**
     * The workspace root of one call.
     *
     * @param exec - calling context.
     */
    workspace(exec?: ExecContext): string;
    /**
     * Refuse a write outside `.ecad/` when the row's writes switch is off.
     *
     * @param what - the output being written, for the message.
     */
    requireWrites(what: string): void;
    /**
     * Clamp a caller limit against the configured ceiling.
     *
     * @param requested - the caller's `limit`, when given.
     * @param fallback - default when the caller gave none.
     * @param ceiling - configured maximum.
     * @returns the effective limit.
     */
    cap(requested: number | undefined, fallback: number, ceiling?: number): number;
    /**
     * Resolve one path through the filesystem provider.
     *
     * @param path - caller-supplied path.
     * @param exec - calling context.
     * @returns the resolved target.
     */
    resolve(path: string, exec?: ExecContext): Promise<FsTarget>;
    /**
     * Whether one path exists.
     *
     * @param path - caller-supplied path.
     * @param exec - calling context.
     */
    exists(path: string, exec?: ExecContext): Promise<boolean>;
    /**
     * Read one file as bytes, bounded.
     *
     * @param path - caller-supplied path.
     * @param exec - calling context.
     * @param maxBytes - byte cap.
     * @returns the bytes and the resolved target.
     */
    readFile(path: string, exec?: ExecContext, maxBytes?: number): Promise<{
        bytes: Uint8Array;
        target: FsTarget;
        displayPath: string;
    }>;
    /**
     * Read one text file, returning undefined when it is absent.
     *
     * @param path - caller-supplied path.
     * @param exec - calling context.
     * @param maxBytes - byte cap.
     */
    readText(path: string, exec?: ExecContext, maxBytes?: number): Promise<string | undefined>;
    /**
     * Read and model one drawing, with no cache.
     *
     * Set-level tools use this so a review of many sheets does not pin them all in
     * memory; single-sheet tools use {@link open} instead. The read goes through
     * {@link readDrawing}, which owns the format rule, so a DWG source becomes a
     * DXF conversion here without any tool changing.
     *
     * @param path - caller-supplied path.
     * @param exec - calling context.
     * @param options - optional entity cap override.
     * @returns the parsed view.
     */
    load(path: string, exec?: ExecContext, options?: {
        maxEntities?: number;
    }): Promise<SheetView>;
    /**
     * Read one drawing without building its model, for a backup or a readback.
     *
     * @param path - caller-supplied path.
     * @param exec - calling context.
     * @returns the source bytes, the DXF bytes and the format.
     */
    readDrawingAt(path: string, exec?: ExecContext): Promise<ReadDrawing>;
    /**
     * Publish one drawing to a new path and read it back, so the answer comes from
     * the written file rather than from the bytes that were planned.
     *
     * The only path that publishes a drawing file, kept here so the DWG output
     * conversion lands in {@link writeDrawing} alone. The destination is guarded
     * create-only: a customer drawing is never overwritten.
     *
     * @param path - destination path.
     * @param output - bytes, destination format and target version.
     * @param exec - calling context.
     * @returns the published file, its re-read model and its preview artifact.
     */
    publishDrawing(path: string, output: DrawingOutput, exec?: ExecContext): Promise<{
        written: WrittenDrawing;
        readBack: ReadDrawing;
        opened: OpenedSheet;
        model: EcadSheetModel;
        version: string;
        modelPath: string;
    }>;
    /**
     * A display path made workspace-relative when it lives inside the workspace.
     *
     * @param exec - calling context.
     * @param displayPath - resolved display path.
     */
    relativePath(exec: ExecContext | undefined, displayPath: string): string;
    /**
     * Read, model and cache one drawing for this chat.
     *
     * @param path - caller-supplied path.
     * @param exec - calling context.
     * @param options - `reload` forces a re-read.
     * @returns the parsed view.
     */
    open(path: string, exec?: ExecContext, options?: {
        reload?: boolean;
    }): Promise<SheetView>;
    /**
     * The cached view of one path, when this chat has it.
     *
     * @param path - caller-supplied path.
     * @param exec - calling context.
     */
    cached(path: string, exec?: ExecContext): Promise<SheetView | undefined>;
    /**
     * Drop every cached sheet for this chat.
     *
     * @param exec - calling context.
     */
    clearCache(exec?: ExecContext): void;
    /**
     * The workspace profile: `.ecad/profile.json` when confirmed, else the defaults.
     *
     * @param exec - calling context.
     * @returns the profile and where it came from.
     */
    profile(exec?: ExecContext): Promise<WorkspaceProfile>;
    /**
     * Write the confirmed workspace profile.
     *
     * @param profile - the profile to store.
     * @param exec - calling context.
     * @returns the artifact path.
     */
    saveProfile(profile: EcadProfile, exec?: ExecContext): Promise<string>;
    /**
     * Cache the render model the panel reads, in the same artifact shape the Remote service writes.
     *
     * @param drawingPath - workspace path of the drawing.
     * @param version - source hash.
     * @param model - render model.
     * @param exec - calling context.
     * @returns the artifact path.
     */
    savePreview(drawingPath: string, version: string, model: EcadSheetModel, exec?: ExecContext): Promise<string>;
    /**
     * Read the cached workspace index, when `ecad_scan` has written one.
     *
     * @param exec - calling context.
     * @returns the index and its path, or undefined.
     */
    readIndex(exec?: ExecContext): Promise<WorkspaceIndexState | undefined>;
    /**
     * Write the workspace index.
     *
     * @param index - the index document.
     * @param exec - calling context.
     * @returns the artifact path.
     */
    saveIndex(index: EcadWorkspaceIndex, exec?: ExecContext): Promise<string>;
    /**
     * Stage one SVG render under `.ecad/renders/`.
     *
     * @param name - file name, without directories.
     * @param svg - SVG text.
     * @param exec - calling context.
     * @returns the artifact path.
     */
    saveRender(name: string, svg: string, exec?: ExecContext): Promise<string>;
    /**
     * Write one text artifact, creating missing parents.
     *
     * @param path - resolved destination path.
     * @param text - contents.
     * @param exec - calling context.
     * @param options - `replace` for this row's own cache, create-only otherwise.
     */
    writeText(path: string, text: string, exec?: ExecContext, options?: {
        replace?: boolean;
    }): Promise<void>;
    /**
     * Write one byte artifact, creating missing parents. Never overwrites.
     *
     * @param path - resolved destination path.
     * @param bytes - contents.
     * @param exec - calling context.
     */
    writeNewBytes(path: string, bytes: Uint8Array, exec?: ExecContext): Promise<string>;
    /**
     * Write one new text file, never overwriting an existing file.
     *
     * @param path - destination path.
     * @param text - contents.
     * @param exec - calling context.
     * @returns the resolved destination display path.
     */
    writeNewText(path: string, text: string, exec?: ExecContext): Promise<string>;
    /**
     * The sandbox policy to stamp on one mutation.
     *
     * The provider falls back to the deployment default when this is absent, so an
     * omitted policy is not "no policy": it is workspace-write, even in a session
     * whose mode is wider. Resolve what the host service says about this session.
     *
     * @param exec - the calling tool context.
     */
    policyFor(exec?: ExecContext): unknown;
    /**
     * Turn a provider write failure into a typed refusal that states nothing was written.
     *
     * @param displayPath - the destination that was refused.
     * @param error - the provider failure.
     */
    private refusedWrite;
    /** The cache for one chat. */
    private cacheOf;
}
/**
 * SHA-256 of one byte sequence.
 *
 * @param bytes - file bytes.
 */
export declare function sha256(bytes: Uint8Array): string;
/** The shape one title block read returns, narrowed for tool output. */
export interface SheetTitleBlock {
    readonly layout?: string;
    readonly fields: EcadTitleBlock['fields'];
}
/** A diff document as tools report it. */
export type DiffDocument = EcadDiff;
export {};

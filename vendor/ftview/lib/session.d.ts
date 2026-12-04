/**
 * Open ME export folders for one chat.
 *
 * A folder is scanned once when opened; later calls read the same application
 * model. Handles belong to the calling chat and are bounded, so an abandoned
 * conversation does not retain export trees.
 *
 * @module dsh-engineering-ftview/session
 */
import { type ExecContext, type FsService } from './core.ts';
import { type Application } from './model.ts';
import { type FtviewStyleProfile } from './style.ts';
/** One opened export folder. */
export interface OpenView {
    readonly id: string;
    readonly app: Application;
}
/** The scanned export store, keyed by chat. */
export declare class ViewSession {
    readonly fs: FsService;
    private readonly maxFiles;
    private readonly maxViews;
    private readonly chats;
    private readonly detached;
    private readonly applied;
    private readonly rendered;
    /**
     * @param fs - Filesystem provider.
     * @param maxFiles - Most display and tag files one open may scan.
     * @param maxViews - Most export folders one chat retains.
     */
    constructor(fs: FsService, maxFiles: number, maxViews?: number);
    /**
     * Remember the files one apply wrote into a folder, so a retry can be told
     * apart from an attempt to merge into an unfamiliar folder.
     *
     * @param root - Resolved output folder.
     * @param files - Export-relative files that were written.
     */
    recordApplied(root: string, files: readonly string[]): void;
    /**
     * Remember that a display was drawn, so the import step can tell whether anyone looked.
     *
     * @param display - Display name as the export spells it.
     */
    private readonly snapshots;
    /** Remember the export folder this chat produced for one application. */
    recordSnapshot(application: string, root: string): void;
    /** The most recent export folder this chat produced for an application. */
    snapshotOf(application: string): string | undefined;
    recordRendered(display: string): void;
    /**
     * @param display - Display name as the export spells it.
     * @returns True when this chat drew that display.
     */
    wasRendered(display: string): boolean;
    /**
     * @param root - Resolved output folder.
     * @returns The files this chat wrote there, if it wrote any.
     */
    appliedAt(root: string): ReadonlySet<string> | undefined;
    /**
     * Resolve, check and scan one export folder for the calling chat.
     *
     * @param requestedRoot - Folder as the caller supplied it.
     * @param exec - Calling context: cancellation, workspace and chat identity.
     * @returns The retained view.
     */
    open(requestedRoot: string, exec?: ExecContext): Promise<OpenView>;
    /**
     * Re-read one open export in place, keeping its view id.
     *
     * @param viewId - Handle of the view to refresh.
     * @param exec - Calling context.
     * @returns The refreshed view, plus what changed since the last scan.
     */
    reload(viewId: string, exec?: ExecContext): Promise<{
        view: OpenView;
        displays: number;
        tags: number;
        added: readonly string[];
        removed: readonly string[];
    }>;
    /**
     * Read the house style of one open export.
     *
     * @param viewId - Explicit handle, or undefined to use the chat's only view.
     * @param exec - Calling context.
     * @returns The visual profile of the export.
     */
    styleProfile(viewId: string | undefined, exec?: ExecContext): FtviewStyleProfile;
    /**
     * Resolve the view a call applies to.
     *
     * @param viewId - Explicit handle, or undefined to use the chat's only view.
     * @param exec - Calling context.
     * @returns The open view.
     */
    require(viewId: string | undefined, exec?: ExecContext): OpenView;
    /** The view map for one calling chat. */
    private viewsOf;
}

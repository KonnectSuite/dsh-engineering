/**
 * Workspace and stage paths.
 *
 * MotionWorks work happens on a project inside the calling workspace. The stage
 * is the one writable location: `<workspace>/.motionworks/stage`.
 *
 * @module dsh-engineering-mwi/session/workspace
 */
/**
 * Set the workspace root from the product row's config.
 *
 * The host does not always pass the session cwd to tool calls (it is undefined
 * in the current desktop build), so the row carries the workspace explicitly.
 * An empty string clears it; with no config and no marker, the workspace-dependent
 * tools refuse with the instruction instead of scanning the process directory.
 *
 * @param root - Absolute workspace root, or an empty string.
 */
export declare function configureWorkspace(root: string | undefined): void;
/** One MotionWorks project found in the workspace. */
export interface FoundProject {
    /** Project name: the `.mwt` basename. */
    readonly name: string;
    /** Absolute path of the wrapper. */
    readonly mwt: string;
    /** Absolute path of the expanded project directory. */
    readonly directory: string;
    /** Absolute path of the staged copy, when one exists. */
    readonly staged: string | null;
}
/**
 * Resolve the caller's workspace, or refuse honestly when it cannot be known.
 *
 * The session cwd is the first choice; the row's configured root and the
 * `mwi.workspace` marker are the fallbacks. When none exists the old code
 * scanned `process.cwd()` — the server's profile directory on the desktop
 * build — and found nothing, which read as "no projects" instead of "I do not
 * know where the projects are". The refusal names the two ways to say.
 *
 * @param cwd - Working directory from the tool call.
 * @returns The absolute workspace root.
 * @throws {MwiError} `WORKSPACE_UNRESOLVED` when no workspace can be known.
 */
export declare function workspaceOf(cwd: string | undefined): string;
/**
 * Resolve the caller's workspace, or undefined when it cannot be known.
 *
 * For the tools that report the host rather than read a project (mw_ide_status):
 * an unresolved workspace is a fact to report, not a failure.
 *
 * @param cwd - Working directory from the tool call.
 * @returns The absolute workspace root, or undefined.
 */
export declare function workspaceOrNull(cwd: string | undefined): string | undefined;
/**
 * The stage root of one workspace.
 *
 * @param workspace - Absolute workspace root.
 * @returns `<workspace>/.motionworks/stage`.
 */
export declare function stageRootOf(workspace: string): string;
/**
 * Whether a path lies inside a directory.
 *
 * @param parent - Directory that must contain the path.
 * @param child - Path to test.
 * @returns True when `child` equals or lies below `parent`.
 */
export declare function isInside(parent: string, child: string): boolean;
/**
 * Find MotionWorks projects under a workspace.
 *
 * @param workspace - Absolute workspace root.
 * @param options - Optional name filter and result cap.
 * @returns Projects in stable path order.
 */
export declare function findProjects(workspace: string, options?: {
    filter?: string;
    limit?: number;
}): FoundProject[];

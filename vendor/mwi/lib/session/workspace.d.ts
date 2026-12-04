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
 * An empty string clears it and falls back to the marker / process directory.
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
 * Resolve the caller's workspace.
 *
 * @param cwd - Working directory from the tool call.
 * @returns The absolute workspace root.
 */
export declare function workspaceOf(cwd: string | undefined): string;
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

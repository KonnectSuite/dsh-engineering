/**
 * Resolve the project a read applies to.
 *
 * A read never stages or opens anything: it uses an explicit project inside the
 * workspace, or the single staged project when no project is named.
 *
 * @module dsh-engineering-mwi/session/project
 */
/** One project a read can address. */
export interface ProjectRef {
    /** Project name. */
    readonly name: string;
    /** Expanded project directory. */
    readonly directory: string;
    /** The `.mwt` wrapper. */
    readonly mwt: string;
    /** Whether the project is a staged copy. */
    readonly staged: boolean;
}
/**
 * Resolve one project path.
 *
 * @param workspace - Absolute workspace root.
 * @param requested - Project directory `.mwt` or name, relative to the workspace.
 * @returns The resolved project.
 */
export declare function resolveProject(workspace: string, requested: string): ProjectRef;
/**
 * Resolve the project a call means when it names none.
 *
 * An attached direct project wins over a stale staged copy: the direct
 * workflow has no stage, and a leftover stage must not make the call ambiguous.
 *
 * @param workspace - Absolute workspace root.
 * @returns The single attached or staged project.
 */
export declare function defaultProject(workspace: string): ProjectRef;

/**
 * Staging: copy one workspace project into `.motionworks/stage` and bind its wrapper.
 *
 * The source is never modified. A stage is refused when it already exists unless
 * the caller explicitly replaces it after review; the previous stage is moved to
 * `backups/stage-<id>` rather than discarded.
 *
 * @module dsh-engineering-mwi/session/stage
 */
import type { CodeEngine } from '../core/code-engine.ts';
/** Identity suffix, matching the legacy stage record. */
export declare const IDENTITY_SUFFIX = ".identity.json";
/** One staged project. */
export interface StageRecord {
    /** Project name (the `.mwt` basename). */
    readonly name: string;
    /** Original workspace `.mwt`. */
    readonly source: string;
    /** Original expanded project directory. */
    readonly source_directory: string;
    /** Workspace that owns the stage. */
    readonly workspace: string;
    /** Staged `.mwt`. */
    readonly staged_mwt: string;
    /** Staged expanded directory. */
    readonly staged_directory: string;
    /** Directory the wrapper was bound to. */
    readonly bound_to: string;
    /** The wrapper's previous embedded directory, when it named one. */
    readonly previous_embedded_path: string | null;
    /** When the stage was written. */
    readonly staged_at: string;
}
/** Options for one staging request. */
export interface StageOptions {
    /** Replace an existing stage after review; the previous stage is retained. */
    readonly replace?: boolean;
    /** Refuse when the current IDE project is inside the target stage. */
    readonly assertClosed?: () => Promise<void>;
}
/** The service that stages projects for one workspace. */
export declare class StageService {
    private readonly engine;
    private readonly workspace;
    /**
     * @param engine - Code engine that binds the wrapper.
     * @param workspace - Absolute workspace root.
     */
    constructor(engine: CodeEngine, workspace: string);
    /** The stage root of this workspace. */
    get stageRoot(): string;
    /**
     * Stage one project.
     *
     * @param sourceArg - `.mwt` or project directory inside the workspace.
     * @param options - Replacement and closed-project checks.
     * @returns The written stage record.
     */
    stage(sourceArg: string, options?: StageOptions): Promise<StageRecord>;
    /**
     * Read one identity record.
     *
     * @param name - Project name.
     * @returns The record, or undefined when the name was not staged.
     */
    identityOf(name: string): StageRecord | undefined;
    /**
     * The staged project whose `.mwt` or directory is `path`.
     *
     * @param path - Active or requested project path.
     * @returns Its identity record, or undefined.
     */
    stagedAt(path: string): StageRecord | undefined;
    /**
     * Refuse when the active IDE project is this stage.
     *
     * @param targetDir - Stage directory about to be replaced.
     * @param status - Bridge status document.
     */
    static assertClosed(targetDir: string, status: {
        is_project_open?: boolean;
        active_project?: string;
    }): void;
}

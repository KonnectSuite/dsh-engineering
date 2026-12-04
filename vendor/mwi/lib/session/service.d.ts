/**
 * One workspace's MotionWorks runtime: bridge, code engine, stage and the rows
 * that need them.
 *
 * Runtimes are cached per workspace so one chat reuses the bridge it started and
 * one workspace's mailbox never answers another's request.
 *
 * @module dsh-engineering-mwi/session/service
 */
import { type StageOptions, type StageRecord } from './stage.ts';
import { type BackupRecord } from './backup.ts';
import { ReadService } from '../read/service.ts';
/** The bridge directory shipped with this package. */
export declare const BRIDGE_DIR: string;
/** The code engine directory shipped with this package. */
export declare const CODE_DIR: string;
/** Vendored proven mutation helpers. */
export declare const LEGACY_DIR: string;
/** One open worksheet request. */
export interface WorksheetRequest {
    /** `code` or `variables`. */
    readonly kind: 'code' | 'variables';
    /** POU name for a code worksheet; omit for globals. */
    readonly pou?: string;
    /** Inspect the current editor instead of opening one. */
    readonly inspectOnly?: boolean;
}
/** What the session tools need from a workspace runtime. */
export interface SessionRuntime {
    /** IDE status from the bridge. */
    status(): Promise<Record<string, unknown>>;
    /** Live IDE state, including window and dialog state. */
    ideState(): Promise<Record<string, unknown>>;
    /** Stage one workspace project. */
    stage(source: string, options?: StageOptions): Promise<StageRecord>;
    /** Back up a real workspace project before the first write, or reuse its verified backup. */
    attach(path: string): BackupRecord;
    /** Open a staged or a real (backed-up) project. */
    open(path: string, options: {
        userApproved?: boolean;
        expectedProject?: string;
    }): Promise<Record<string, unknown>>;
    /** Start the IDE with a staged project. */
    start(project?: string): Promise<Record<string, unknown>>;
    /** Open one worksheet in the open project. */
    worksheet(request: WorksheetRequest): Promise<Record<string, unknown>>;
    /** Close the IDE project with consent. */
    close(options: {
        userApproved: boolean;
        expectedProject?: string;
    }): Promise<Record<string, unknown>>;
    /** The stage record for a path, when it is staged. */
    stagedAt(path: string): StageRecord | undefined;
    /** Saved-project reads over the code engine. */
    readonly reads: ReadService;
    /** Run Make, Build or read compile state for the open staged project. */
    compile(mode: 'make' | 'build' | 'state'): Promise<Record<string, unknown>>;
    /** Read one IDE output pane, with the compile verdict when available. */
    diagnostics(pane: string, limit: number): Promise<Record<string, unknown>>;
    /** Capture or compare one saved-source baseline. */
    verify(mode: 'baseline' | 'compare', baselineId?: string): Promise<Record<string, unknown>>;
    /** Replace one ST/IL body through the native ChangeCodeWS path. */
    editCode(input: {
        pou: string;
        changes?: readonly Record<string, unknown>[];
        body?: string;
        expectedBody?: string;
        expectedHash?: string;
    }): Promise<Record<string, unknown>>;
    /** Validate the current saved project before or after an edit. */
    validate(options: {
        pou?: string;
        body?: string;
    }): Promise<Record<string, unknown>>;
    /** Save the open staged project through the IDE. */
    apply(): Promise<Record<string, unknown>>;
    /** Insert one FB instance and its ST call into a POU. */
    insertBlock(input: Readonly<Record<string, unknown>>): Promise<Record<string, unknown>>;
    /** Export one POU to a workspace package, or import it into this project. */
    transferPou(input: Readonly<Record<string, unknown>>): Promise<Record<string, unknown>>;
    /** Add, edit or delete one native declaration. */
    editVariable(input: Readonly<Record<string, unknown>>): Promise<Record<string, unknown>>;
    /** Create, copy, rename, delete or assign one POU or task. */
    editStructure(input: Readonly<Record<string, unknown>>): Promise<Record<string, unknown>>;
    /** Insert one FB instance and its ST call into a POU. */
    insertBlock(input: Readonly<Record<string, unknown>>): Promise<Record<string, unknown>>;
}
/** A workspace runtime over the real bridge and engine. */
export declare class PowerShellSessionRuntime implements SessionRuntime {
    readonly workspace: string;
    private readonly bridge;
    private readonly engine;
    private readonly stages;
    /** Saved-project reads. */
    readonly reads: ReadService;
    /** Live POU-package receipts, bound to this runtime. */
    private readonly packages;
    /**
     * @param workspace - Absolute workspace root.
     */
    constructor(workspace: string);
    /** @returns The bridge's status document. */
    status(): Promise<Record<string, unknown>>;
    /** @returns The bridge's live state document. */
    ideState(): Promise<Record<string, unknown>>;
    /** @returns The open project path, or undefined when no IDE or no project is open. */
    private activeProject;
    /** @returns The written stage record. */
    stage(source: string, options?: StageOptions): Promise<StageRecord>;
    /** @returns The verified pre-edit backup record. */
    attach(path: string): BackupRecord;
    /** @returns The bridge's open result. */
    open(path: string, options: {
        userApproved?: boolean;
        expectedProject?: string;
    }): Promise<Record<string, unknown>>;
    /** @returns The bridge's start result. */
    start(project?: string): Promise<Record<string, unknown>>;
    /** @returns The bridge's worksheet result. */
    worksheet(request: WorksheetRequest): Promise<Record<string, unknown>>;
    /** @returns The bridge's close result. */
    close(options: {
        userApproved: boolean;
        expectedProject?: string;
    }): Promise<Record<string, unknown>>;
    /** @returns The stage record for a path, when it is staged or directly backed up. */
    stagedAt(path: string): StageRecord | undefined;
    /** @returns The bridge's compile result. */
    compile(mode: 'make' | 'build' | 'state'): Promise<Record<string, unknown>>;
    /** @returns The output pane and the compile verdict when readable. */
    diagnostics(pane: string, limit: number): Promise<Record<string, unknown>>;
    /** @returns A baseline receipt or a comparison against one. */
    verify(mode: 'baseline' | 'compare', baselineId?: string): Promise<Record<string, unknown>>;
    /** Export one POU to a workspace package, or import it into this project. */
    transferPou(input: Readonly<Record<string, unknown>>): Promise<Record<string, unknown>>;
    /** Insert one FB instance and its ST call into a POU. */
    insertBlock(input: Readonly<Record<string, unknown>>): Promise<Record<string, unknown>>;
    /** Add, edit or delete one native declaration. */
    editVariable(input: Readonly<Record<string, unknown>>): Promise<Record<string, unknown>>;
    /** Create, copy, rename, delete or assign one POU or task. */
    editStructure(input: Readonly<Record<string, unknown>>): Promise<Record<string, unknown>>;
    /** Validate the current saved project. */
    validate(options: {
        pou?: string;
        body?: string;
    }): Promise<Record<string, unknown>>;
    /** Save the open staged project through the IDE. */
    apply(): Promise<Record<string, unknown>>;
    /** Replace one ST/IL body through the proven native ChangeCodeWS path. */
    editCode(input: {
        pou: string;
        changes?: readonly Record<string, unknown>[];
        body?: string;
        expectedBody?: string;
        expectedHash?: string;
    }): Promise<Record<string, unknown>>;
    /** The open project must be a proven stage or a verified direct backup; every compile and verify depends on it. */
    private openStagedRecord;
    /** The only openable project, staged or backed up, or a refusal that explains the choice. */
    private singleStage;
    /** Resolve a requested project, taking a backup for a real workspace project. */
    private projectMwt;
}
/**
 * Resolve the runtime for one workspace.
 *
 * @param workspace - Absolute workspace root.
 * @returns The cached runtime.
 */
export declare function runtimeFor(workspace: string): PowerShellSessionRuntime;
/** Resolve a tool call's workspace. */
export declare function workspaceFrom(exec: {
    cwd?: string;
}): string;

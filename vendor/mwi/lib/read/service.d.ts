/**
 * Read the saved project through the code engine.
 *
 * These reads describe the saved project, not the loaded IDE instance. Anything
 * that needs the live object model says so in its coverage.
 *
 * @module dsh-engineering-mwi/read/service
 */
import type { EngineResult } from '../core/code-engine.ts';
import type { ProjectRef } from '../session/project.ts';
import { type HelpTopicDocument } from './help-tree.ts';
/** The engine surface the reads use; injectable for tests. */
export interface ReadEngine {
    run(verb: string, request: Readonly<Record<string, unknown>>, timeoutMs?: number, signal?: AbortSignal): Promise<EngineResult>;
}
/** One row in a listing. */
export interface ListRow {
    readonly name: string;
    readonly [field: string]: unknown;
}
/** One literal match in a POU body. */
export interface CodeMatch {
    readonly pou: string;
    readonly line: number;
    readonly text: string;
}
/** Kinds `mw_list` can enumerate. */
export declare const LIST_KINDS: readonly ["pou", "variable", "global", "type", "task", "library"];
/** Kinds `mw_get` can read. */
export declare const GET_KINDS: readonly ["pou", "type", "task", "block", "eip"];
/** The saved-project read service. */
export declare class ReadService {
    private readonly engine;
    private readonly nativeLibraries?;
    private readonly helpRoot;
    /**
     * @param engine - Code engine over the project files.
     * @param nativeLibraries - Live IDE library inventory, when the host has one.
     *   A block interface is decoded against the installed libraries as well as the
     *   saved project, so without it a vendor block cannot be resolved. Reads stay
     *   usable without an IDE: the provider returns nothing and the engine answers
     *   for the project's own registry alone.
     * @param helpRoot - Extracted help tree, when the host has one. It makes the
     *   `help` source readable without the IDE; without it the engine path answers
     *   with whatever help corpus the package carries.
     */
    constructor(engine: ReadEngine, nativeLibraries?: (() => Promise<readonly Record<string, unknown>[]>) | undefined, helpRoot?: string | undefined);
    /** Confirm the engine can read one project. */
    workflow(project: ProjectRef): Promise<EngineResult>;
    /**
     * List one kind.
     *
     * @param project - Project to read.
     * @param kind - Listing kind.
     * @param options - Filter, paging and the POU for variable reads.
     * @returns Rows and the total before paging.
     */
    list(project: ProjectRef, kind: string, options?: {
        filter?: string;
        offset?: number;
        limit?: number;
        pou?: string;
    }): Promise<{
        rows: ListRow[];
        total: number;
    }>;
    /**
     * Read one component by name.
     *
     * @param project - Project to read.
     * @param kind - Component kind.
     * @param name - Exact name.
     * @param library - Library name for a block interface.
     * @returns The component document.
     */
    get(project: ProjectRef, kind: string, name: string, library?: string): Promise<EngineResult>;
    /**
     * Search POU bodies for literal text.
     *
     * @param project - Project to read.
     * @param query - Case-insensitive literal text.
     * @param limit - Most matches.
     * @returns Matches in project order.
     */
    search(project: ProjectRef, query: string, limit?: number): Promise<{
        matches: CodeMatch[];
        truncated: boolean;
        scanned: number;
    }>;
    /**
     * Find a symbol in POU bodies.
     *
     * @param project - Project to read.
     * @param symbol - Declared or written symbol name.
     * @param limit - Most matches.
     * @returns Matches with the line that contains them.
     */
    references(project: ProjectRef, symbol: string, limit?: number): Promise<{
        matches: CodeMatch[];
        truncated: boolean;
        scanned: number;
    }>;
    /**
     * Run the static review surface.
     *
     * @param project - Project to read.
     * @param options - Optional POU and proposed body.
     * @returns Workflow, validation, unsupported-construct and program-review results.
     */
    review(project: ProjectRef, options?: {
        pou?: string;
        body?: string;
    }): Promise<Record<string, unknown>>;
    /**
     * Search help and reviewed references.
     *
     * @param project - Project used for the workspace cache.
     * @param source - Help source: help, manual, reference or pattern.
     * @param query - Search term; omitted lists what is available.
     * @param limit - Most rows.
     * @returns The engine document with its source named.
     */
    help(project: ProjectRef, source: string, query: string | undefined, limit?: number): Promise<EngineResult>;
    /**
     * Read one extracted help topic by id, without the IDE.
     *
     * @param id - Topic id returned by a `help` search.
     * @returns The topic with plain text.
     */
    helpTopic(id: string): Promise<HelpTopicDocument>;
    /** Read every POU body, capped. */
    private bodies;
    /** Map one kind to rows. */
    private rows;
}

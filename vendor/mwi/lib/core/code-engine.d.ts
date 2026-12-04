/**
 * The Python code engine.
 *
 * The engine owns the saved-project work the COM bridge does not: binding a
 * staged `.mwt` wrapper to its new directory, reading saved declarations and
 * validating native containers. It is stdlib-only and speaks a file protocol:
 * one request JSON in, one response JSON out.
 *
 * @module dsh-engineering-mwi/core/code-engine
 */
import { MwiError } from './errors.ts';
/** Where the engine lives and which workspace it serves. */
export interface CodeEngineOptions {
    /** Absolute workspace root. */
    readonly workspace: string;
    /** The only stage root the engine accepts. */
    readonly stageRoot: string;
    /** Directory holding `mw_code.py` and `engine/`; defaults to the package's `code/`. */
    readonly codeDir: string;
    /** Python interpreter; defaults to MW_PYTHON, the Arya interpreter, then `python`. */
    readonly python?: string;
}
/** One engine response after a successful call. */
export type EngineResult = Readonly<Record<string, unknown>>;
/** Resolve the first usable Python 3 interpreter. */
export declare function findPython(): string;
/**
 * Translate one engine refusal into the failure the caller should act on.
 *
 * The engine guard is shared with the retired staging flow, so its refusal says
 * "stage a copy". In this bundle a real workspace project is opened directly, and
 * the identity record that an open writes is exactly what the guard accepts: point
 * at the open instead of letting the caller loop back into staging.
 *
 * @param message - The refusal text the engine wrote.
 * @returns The error to throw.
 */
export declare function engineFailure(message: string): MwiError;
/** The typed engine client. */
export declare class CodeEngine {
    private readonly options;
    private readonly python;
    /**
     * @param options - Engine location and workspace authorization.
     */
    constructor(options: CodeEngineOptions);
    /**
     * Run one engine verb.
     *
     * @param verb - Engine verb, for example `bind_mwt`.
     * @param request - Verb arguments.
     * @param timeoutMs - Hard budget; the engine writes a response file.
     * @param signal - Cancellation owned by the caller.
     * @returns The response body after `ok`.
     * @throws MwiError when the engine refuses or is unavailable.
     */
    run(verb: string, request: Readonly<Record<string, unknown>>, timeoutMs?: number, signal?: AbortSignal): Promise<EngineResult>;
    /** Read the response file, tolerating a partial write. */
    private readResponse;
}

/**
 * Failures the model can repair from.
 *
 * Every expected failure carries the next call, because a refused tool call is
 * a turn the reader has to spend. An unexpected failure is a plugin defect and
 * says so instead of pretending to be a project problem.
 *
 * @module dsh-engineering-l5x/core/errors
 */
/** One expected failure, with everything the reader needs to recover. */
export declare class L5xError extends Error {
    readonly code: string;
    readonly fix: string;
    readonly candidates: readonly string[];
    /**
     * @param code - Stable identifier for tests and logs.
     * @param message - What failed, in the reader's terms.
     * @param fix - The exact next call or check.
     * @param candidates - Valid names when the request named something absent or ambiguous.
     */
    constructor(code: string, message: string, fix: string, candidates?: readonly string[]);
}
/** The model-facing failure document. */
export interface ErrorEnvelope {
    readonly error: {
        readonly code: string;
        readonly message: string;
        readonly fix: string;
        readonly candidates: readonly string[];
    };
}
/**
 * Convert a thrown value into the failure document.
 *
 * @param error - Whatever the tool body threw.
 * @returns The failure document; never throws.
 */
export declare function errorEnvelope(error: unknown): ErrorEnvelope;

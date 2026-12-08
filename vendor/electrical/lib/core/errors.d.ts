/**
 * Failures the model can repair from, and the one document every tool returns.
 *
 * @module dsh-engineering-electrical/core/errors
 */
/** One expected failure with the exact next step. */
export declare class EcadError extends Error {
    readonly code: string;
    readonly fix: string;
    readonly candidates: readonly string[];
    readonly details?: Readonly<Record<string, unknown>> | undefined;
    constructor(code: string, message: string, fix: string, candidates?: readonly string[], details?: Readonly<Record<string, unknown>> | undefined);
}
/** The model-facing failure document. */
export interface FailureDocument {
    readonly ok: false;
    readonly error: {
        readonly code: string;
        readonly message: string;
        readonly fix: string;
        readonly candidates: readonly string[];
        readonly details?: Readonly<Record<string, unknown>>;
    };
}
/** Convert a thrown value into the failure document; never throws. */
export declare function failure(error: unknown): FailureDocument;

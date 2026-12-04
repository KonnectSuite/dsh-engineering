/**
 * Failures the model can repair from.
 *
 * Every expected failure carries the next call. An unexpected failure is a
 * plugin defect and says so instead of pretending to be a project condition.
 *
 * @module dsh-engineering-mwi/core/errors
 */
/** One expected failure, with everything the reader needs to recover. */
export class MwiError extends Error {
    code;
    fix;
    candidates;
    /**
     * @param code - Stable identifier for tests and logs.
     * @param message - What failed, in the reader's terms.
     * @param fix - The exact next call or check.
     * @param candidates - Valid names when the request named something absent or ambiguous.
     */
    constructor(code, message, fix, candidates = []) {
        super(message);
        this.code = code;
        this.fix = fix;
        this.candidates = candidates;
        this.name = 'MwiError';
    }
}
/**
 * Convert a thrown value into the failure document.
 *
 * @param error - Whatever the tool body threw.
 * @returns The failure document; never throws.
 */
export function errorEnvelope(error) {
    if (error instanceof MwiError) {
        return { error: { code: error.code, message: error.message, fix: error.fix, candidates: error.candidates } };
    }
    const message = error instanceof Error ? error.message : String(error);
    return {
        error: {
            code: 'INTERNAL',
            message,
            fix: 'This is a plugin defect, not a project condition. Report it with the arguments used, then retry.',
            candidates: [],
        },
    };
}

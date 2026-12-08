/**
 * Failures the model can repair from, and the one document every tool returns.
 *
 * @module dsh-engineering-electrical/core/errors
 */
/** One expected failure with the exact next step. */
export class EcadError extends Error {
    code;
    fix;
    candidates;
    details;
    constructor(code, message, fix, candidates = [], details) {
        super(message);
        this.code = code;
        this.fix = fix;
        this.candidates = candidates;
        this.details = details;
        this.name = 'EcadError';
    }
}
/** Convert a thrown value into the failure document; never throws. */
export function failure(error) {
    if (error instanceof EcadError) {
        return {
            ok: false,
            error: {
                code: error.code,
                message: error.message,
                fix: error.fix,
                candidates: [...error.candidates],
                ...(error.details === undefined ? {} : { details: error.details }),
            },
        };
    }
    if (error instanceof Error && 'code' in error && typeof error.code === 'string') {
        const code = error.code;
        const fix = 'fix' in error && typeof error.fix === 'string'
            ? error.fix
            : 'Report the call shape; the failure named no repair step.';
        return { ok: false, error: { code, message: error.message, fix, candidates: [] } };
    }
    const message = error instanceof Error ? error.message : String(error);
    return {
        ok: false,
        error: {
            code: 'INTERNAL',
            message,
            fix: 'This is a bundle defect, not a drawing condition. Report the arguments and the OpenCAD Studio build, then retry once.',
            candidates: [],
        },
    };
}

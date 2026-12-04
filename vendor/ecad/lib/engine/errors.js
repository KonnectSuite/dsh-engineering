/**
 * Typed engine failure.
 *
 * Every rejection from the ECAD engine carries a code a caller can branch on and
 * a `fix` sentence a person can act on, so a failed tool call never leaves the
 * caller guessing whether the file was wrong, too big, or unsupported.
 *
 * @module dsh-engineering-ecad/engine/errors
 */
/** Error thrown by every engine entry point that can reject. */
export class EcadError extends Error {
    /** Machine-readable failure class. */
    code;
    /** One sentence telling the caller what to do about it. */
    fix;
    /**
     * @param code - failure class.
     * @param message - what went wrong, naming the file and the observation.
     * @param fix - what to do instead.
     */
    constructor(code, message, fix) {
        super(message);
        this.name = 'EcadError';
        this.code = code;
        this.fix = fix;
    }
    /** JSON shape for a tool result or a log line. */
    toJSON() {
        return { code: this.code, message: this.message, fix: this.fix };
    }
}
/**
 * True when a value is an {@link EcadError}.
 *
 * @param value - anything caught.
 */
export function isEcadError(value) {
    return value instanceof EcadError;
}

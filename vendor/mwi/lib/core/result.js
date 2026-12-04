/**
 * The model-facing success document.
 *
 * Every tool answers with a summary first and concrete next calls last, as in
 * the other engineering products.
 *
 * @module dsh-engineering-mwi/core/result
 */
/**
 * Build a success document.
 *
 * @param summary - One sentence naming what was read.
 * @param data - Tool-specific payload.
 * @param next - Concrete next calls; may be empty when the answer is terminal.
 * @param coverage - Limits of the answer, when it has any.
 * @returns The document the tool returns.
 */
export function success(summary, data, next = [], coverage) {
    return coverage === undefined ? { summary, data, next } : { summary, data, coverage, next };
}

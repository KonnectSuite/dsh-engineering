/**
 * Writing the drawing back out and proving what the write carried.
 *
 * `dxfBytes` serialises at the version the drawing was opened at. `verifyWritten`
 * then re-reads those bytes, rebuilds the model and compares it with the base
 * model plus the op counters the draft expected. It reports what it measured —
 * added/removed/changed primitives, unsupported types the writer dropped — and
 * never asserts fidelity it did not read back.
 *
 * @module dsh-engineering-ecad/engine/dxf
 */
import type { EcadSheetModel, EcadVerification } from './types.ts';
import type { OpenedSheet } from './parse.ts';
/** What the caller expects the write to contain. */
export interface VerifyExpected {
    /** Per operation kind, the number of changes the applied draft reported. */
    readonly changes: Readonly<Record<string, number>>;
    /** The model the draft was staged against. */
    readonly baseModel: EcadSheetModel;
}
/** Options of {@link verifyWritten}. */
export interface VerifyOptions {
    /** Cap on compared diff rows. Defaults to 200000. */
    readonly maxChanges?: number;
    /** Tolerance for geometry comparison. Defaults to 0.001. */
    readonly tolerance?: number;
}
/**
 * Serialise the opened drawing to DXF bytes at its own version.
 *
 * @param opened - the opened (possibly edited) drawing.
 * @returns ASCII DXF bytes.
 * @throws EcadError `WRITE_FAILED` when the writer does not produce bytes.
 */
export declare function dxfBytes(opened: OpenedSheet): Uint8Array;
/**
 * Re-read written bytes and compare the result with the base model and the
 * expected operation counters.
 *
 * @param opened - the drawing the bytes were written from (used for path and version context).
 * @param bytes - the written DXF bytes.
 * @param expected - expected op counters and the base model.
 * @param options - diff cap and tolerance.
 * @returns the verification with `ok`, counters, dropped types, problems and notes.
 */
export declare function verifyWritten(opened: OpenedSheet, bytes: Uint8Array, expected: VerifyExpected, options?: VerifyOptions): Promise<EcadVerification>;
/**
 * Convenience: write the edited drawing and verify it in one step.
 *
 * @param opened - the edited drawing.
 * @param expected - expected op counters and the base model.
 * @param options - verify options.
 */
export declare function writeAndVerify(opened: OpenedSheet, expected: VerifyExpected, options?: VerifyOptions): Promise<{
    bytes: Uint8Array;
    verification: EcadVerification;
}>;

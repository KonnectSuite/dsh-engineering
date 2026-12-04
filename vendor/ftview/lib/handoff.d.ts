/**
 * Prove that what Studio imported is what we authored.
 *
 * An export is the vendor's own view of an application. Comparing a fresh
 * export against the prepared draft, object by object, is the only evidence
 * that the import took: file hashes would say nothing about what the engine
 * kept, normalised or rejected.
 *
 * @module dsh-engineering-ftview/handoff
 */
import type { FsService } from './core.ts';
/** One object as it exists in a display. */
export interface ObjectSignature {
    /** Element type, e.g. `momentaryButton`. */
    readonly type: string;
    /** Object name when it has one. */
    readonly name?: string;
    /** Attributes, decoded, sorted by name. */
    readonly attributes: Readonly<Record<string, string>>;
    /** Nested objects, in document order. */
    readonly children: readonly ObjectSignature[];
}
/** One difference between intended and imported. */
export interface SignatureDifference {
    /** Where the difference sits, e.g. `Main Screen > StartButton > caption`. */
    readonly path: string;
    /** What the draft had. */
    readonly expected?: string;
    /** What the import produced. */
    readonly actual?: string;
}
/** Compare one display's intended and imported trees. */
export interface DisplayVerification {
    /** Export-relative display file. */
    readonly file: string;
    /** True when the trees are identical after ignoring vendor defaults the draft did not set. */
    readonly matched: boolean;
    /** Differences, capped by the caller. */
    readonly differences: readonly SignatureDifference[];
    /** Attributes or elements the vendor import added; normalisation, not a mismatch. */
    readonly normalised?: readonly SignatureDifference[];
}
/**
 * Signature of one display document: its objects, nested, without layout noise.
 *
 * @param xml - Display XML.
 * @returns Root signature.
 */
export declare function signatureOf(xml: string): ObjectSignature;
/**
 * Compare the prepared draft's displays with a fresh export.
 *
 * @param fs - Filesystem provider.
 * @param root - Export folder produced by the vendor after the import.
 * @param expected - Export-relative file to intended XML.
 * @returns One verification per display.
 */
export declare function verifyDisplays(fs: FsService, root: string, expected: ReadonlyMap<string, string>): Promise<readonly DisplayVerification[]>;
/** Whether every verification matched. */
export declare function allMatched(results: readonly DisplayVerification[]): boolean;

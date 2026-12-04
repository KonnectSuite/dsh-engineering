/**
 * Compare a legacy RSLogix 500 project with the Logix `.L5X` a migration
 * produced.
 *
 * The comparison is structural on purpose: file to routine, rung to rung,
 * symbol to tag, data file to tag prefix. It does not claim the logic behaves
 * the same — only that the shapes line up, where they do not, and which
 * differences a migration always produces.
 *
 * The `.L5X` side is read with a small text reader rather than the L5X package:
 * this row is assembled on its own, so it cannot import another component's
 * engine at runtime.
 *
 * @module dsh-engineering-migration/engine/compare
 */
/** One program file as the legacy reader saw it. */
export interface LegacyFile {
    readonly name: string;
    readonly rungs: number;
    /** The text of the last rung, when the reader captured it; an `END` rung is terminal. */
    readonly lastRung?: string;
}
/** One address/symbol record the legacy database holds. */
export interface LegacySymbol {
    readonly address: string;
    readonly symbol: string;
    readonly description: string;
}
/** One legacy data file. */
export interface LegacyDataFile {
    readonly number: number;
    readonly type: string;
    readonly name: string;
    readonly elements: number;
}
/** The legacy side of a comparison. */
export interface LegacySide {
    readonly project: string;
    readonly controller: string;
    readonly files: readonly LegacyFile[];
    readonly totalRungs: number;
    readonly symbols: readonly LegacySymbol[];
    readonly symbolCount: number;
    readonly dataFiles: readonly LegacyDataFile[];
    readonly dataFileCount: number;
}
/** One routine in the Logix export. */
export interface LogixRoutine {
    readonly name: string;
    readonly type: string;
    readonly rungs: number;
    readonly texts: readonly string[];
}
/** The Logix side of a comparison. */
export interface LogixSide {
    readonly controller: string;
    readonly processor: string;
    readonly revision: number | undefined;
    readonly routines: readonly LogixRoutine[];
    readonly tags: readonly string[];
    readonly rungCount: number;
    readonly moduleCount: number;
    readonly aoiCount: number;
}
/** One pair of file and routine that name the same logic. */
export interface MatchedRoutine {
    readonly file: string;
    readonly routine: string;
    readonly legacyRungs: number;
    readonly logixRungs: number;
    readonly delta: number;
}
/** A difference, sorted by how much it matters. */
export interface Difference {
    readonly kind: 'expected' | 'real' | 'cosmetic';
    readonly rule: string;
    readonly detail: string;
    readonly count: number;
}
/** What the comparison found. */
export interface Comparison {
    readonly matched: readonly MatchedRoutine[];
    readonly missingInLogix: readonly string[];
    readonly extraRoutines: readonly string[];
    readonly rungTotals: {
        readonly legacy: number;
        readonly matchedLegacy: number;
        readonly logix: number;
    };
    readonly symbols: {
        readonly count: number;
        readonly mapped: number;
        readonly missing: readonly string[];
    };
    readonly dataFiles: {
        readonly count: number;
        readonly mapped: number;
        readonly missing: readonly string[];
    };
    readonly indirectReferencesInLogix: number;
    readonly differences: readonly Difference[];
}
/** Read the Logix side from the text of an `.L5X` export. */
export declare function readLogix(text: string): LogixSide;
/** Match one legacy file name to a routine name: exact, then suffix, then contains. */
export declare function matchRoutine(file: string, routines: readonly LogixRoutine[]): LogixRoutine | undefined;
/**
 * Compare the two sides.
 *
 * @param legacy - facts from `slc_read`.
 * @param logix - facts from `readLogix`.
 * @returns the pairs, the gaps and the classified differences.
 */
export declare function compareSides(legacy: LegacySide, logix: LogixSide): Comparison;

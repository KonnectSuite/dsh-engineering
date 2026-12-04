/**
 * Resolve the program conversion errors a legacy migration leaves behind.
 *
 * The migration wizard marks every place it could not carry over with a
 * `PCE(code,label)` instruction, and leaves a `?` where an operand had no Logix
 * form. A marker on its own says nothing an engineer can act on: it does not say
 * which legacy instruction is missing or what the replacement should be.
 *
 * This module pairs each marked rung with the legacy rung it came from, reads
 * the legacy construct out of that rung, and answers with the work the rung
 * needs â€” classified `mechanical` when the answer follows from the two rung
 * texts, `review` when a decision is the engineer's.
 *
 * It reads text only: no Studio, no controller, and no claim that a repaired
 * rung behaves like the original until it is built.
 *
 * @module dsh-engineering-migration/engine/pce
 */
import { type LogixRoutine } from './compare.ts';
/** One rung text as the headless legacy reader reported it. */
export interface LegacyRungRef {
    readonly file: string;
    readonly rung: number;
    readonly text: string;
}
/** How a marker or an unknown operand can be answered. */
export type ResolutionKind = 'delete-marker' | 'timer-operands' | 'counter-operands' | 'loop-index' | 'message-config' | 'status-word' | 'unknown-operand' | 'wizard_artifact' | 'review';
/** What to do about one item, and whether that is engineering judgement. */
export interface Resolution {
    readonly kind: ResolutionKind;
    /** `mechanical` when the answer follows from the rung texts; `review` when it needs a decision. */
    readonly work: 'mechanical' | 'review';
    readonly advice: string;
    /** Replacement rung text, when the answer is a rewrite the caller can stage. */
    readonly proposed?: string;
}
/** One `PCE(code,label)` occurrence, with the legacy rung behind it. */
export interface MarkerSite {
    readonly routine: string;
    readonly rung: number;
    readonly code: number;
    readonly label: string;
    readonly legacy: string;
    readonly migrated: string;
    readonly resolution: Resolution;
}
/** One `?` operand, with the legacy instruction behind it. */
export interface OperandSite {
    readonly routine: string;
    readonly rung: number;
    readonly instruction: string;
    readonly legacy: string;
    readonly migrated: string;
    readonly resolution: Resolution;
    /** Whole rung text with every unknown operand filled in, when all of them are. */
    readonly rungText?: string;
}
/** What the resolver found across a project. */
export interface PceReport {
    readonly markers: readonly MarkerSite[];
    readonly operands: readonly OperandSite[];
    readonly counts: {
        readonly markers: number;
        readonly operands: number;
        readonly mechanical: number;
        readonly review: number;
        readonly byCode: readonly {
            readonly code: number;
            readonly count: number;
        }[];
    };
    /** Legacy ladder files that a routine was found for. */
    readonly matchedFiles: readonly string[];
    /** Marked rungs whose legacy file had no routine to pair with. */
    readonly unmatchedRungs: readonly string[];
    /** Legacy instruction â†’ Logix instruction, where a marker stands for a translation. */
    readonly translated: readonly {
        readonly routine: string;
        readonly rung: number;
        readonly legacy: string;
        readonly logix: string;
    }[];
}
/** One instruction call in legacy text: `NAME{ operand, operand }`. */
interface LegacyCall {
    readonly name: string;
    readonly operands: readonly string[];
}
/** One instruction call in Logix text: `NAME(arg, arg)`. */
interface LogixCall {
    readonly name: string;
    readonly args: readonly string[];
    readonly start: number;
}
/** Read the `NAME{ â€¦ }` calls of a legacy rung, in order. */
export declare function legacyCalls(text: string): LegacyCall[];
/** Read the `NAME( â€¦ )` calls of a Logix rung, in order, matching nested parentheses. */
export declare function logixCalls(text: string): LogixCall[];
/** Remove every `PCE(code,label)` call, leaving a rung a caller can stage. */
export declare function stripMarkers(text: string): string;
/**
 * Fill the operands the wizard could not translate, from the legacy rung.
 *
 * @param legacy - calls of the legacy rung.
 * @param text - a marker-free migrated rung.
 * @returns the repaired rung text and the instructions that stayed unknown.
 */
export declare function repairOperands(legacy: readonly LegacyCall[], text: string): {
    text: string;
    unresolved: string[];
};
/**
 * Pair a legacy rung list with the routines of a Logix export.
 *
 * @param legacyRungs - rung texts from the headless legacy read.
 * @param routines - routines from `readLogix`.
 * @returns the paired rungs and the files that found no routine.
 */
export declare function pairRungs(legacyRungs: readonly LegacyRungRef[], routines: readonly LogixRoutine[]): {
    pairs: {
        routine: string;
        rung: number;
        legacy: string;
        migrated: string;
    }[];
    unmatched: string[];
};
/**
 * Turn every marker and unknown operand into a work item.
 *
 * @param legacyRungs - rung texts from the headless legacy read.
 * @param routines - routines from `readLogix`.
 * @returns the worklist, its counts, and the legacy constructs a marker stands for.
 */
export declare function resolvePces(legacyRungs: readonly LegacyRungRef[], routines: readonly LogixRoutine[]): PceReport;
export {};

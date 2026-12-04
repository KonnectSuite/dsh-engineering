/** Bind bounded live samples to source evidence; only simple series BOOL contacts are evaluated. */
import { type Evidence } from './analysis.ts';
import { type ProjectSnapshot } from '../session.ts';
import type { LiveWatchTag } from './studio-sdk.ts';
/** A sweep returned by the SDK with per-tag quality and actual timestamps. */
export interface LogicSample {
    elapsed_ms: number;
    sweep_ms: number;
    values: {
        tag: string;
        value: string | number | boolean | null;
        quality: string;
        observed_at: string;
        error?: string;
    }[];
}
/** Choose controller scalar tags referenced by exactly one selected routine.
 * @param project - verified export snapshot.
 * @param program - exact program name.
 * @param routine - exact routine name.
 * @param selected - optional explicit subset of tag names.
 * @returns bounded watch candidates and unresolved evidence; never truncates a watch silently.
 */
export declare function logicWatch(project: ProjectSnapshot, program: string, routine: string, selected?: readonly string[]): {
    program: string;
    routine: string;
    language: string;
    tags: LiveWatchTag[];
    unresolved: Evidence[];
    evidence: Evidence[];
    sampling_available: boolean;
    next_step: string;
};
/** Explain only supported series contacts; sequential reads cannot establish runtime causality.
 * @param project - source export.
 * @param program - selected program.
 * @param routine - selected routine.
 * @param samples - timestamped SDK sweeps.
 * @returns contacts failing their observed conditions and explicit unresolved rungs.
 */
export declare function explainLogicSamples(project: ProjectSnapshot, program: string, routine: string, samples: readonly LogicSample[]): object;

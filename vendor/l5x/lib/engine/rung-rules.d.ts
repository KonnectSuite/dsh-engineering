/**
 * Ladder rungs that Studio refuses, found in an export that already contains them.
 *
 * `l5x_compose_rung` cannot emit either of these, because it builds the rung and
 * checks it before staging. An export, a hand edit or an import has no such
 * guard: the export states no rule, so a rung that drives nothing looks like a
 * rung that does.
 *
 * Only rules this model can prove are here. A rung whose tail is an instruction
 * that reads the condition and never drives the right rail — `XIC`, `XIO`,
 * `EQU`, `ONS` and the rest of that set — cannot be built, whatever the rest of
 * the rung says. A rung whose tail is some other instruction is left alone,
 * because deciding whether it drives the rail needs the instruction's pin model,
 * and a guess there would be noise on a project that compiles.
 *
 * @module dsh-engineering-l5x/engine/rung-rules
 */
import type { L5xRoutine } from '../model/types.ts';
/** One rung-shaped problem. */
export interface RungFinding {
    /** Stable rule id. */
    readonly rule: string;
    /** How firmly the rule applies. */
    readonly severity: 'info' | 'warning' | 'critical';
    /** What is wrong, in the reader's terms. */
    readonly message: string;
    /** The rung the finding is about. */
    readonly evidence: unknown;
    /** How sure the structural check is. */
    readonly confidence: 'high' | 'medium' | 'low';
}
/**
 * Check one ladder routine's rungs for structure Studio refuses.
 *
 * @param routine - A routine whose body has already been decoded as `RLL`.
 * @returns One finding per broken rung, in rung order.
 */
export declare function rungFindings(routine: L5xRoutine, options?: {
    readonly processorType?: string;
}): readonly RungFinding[];

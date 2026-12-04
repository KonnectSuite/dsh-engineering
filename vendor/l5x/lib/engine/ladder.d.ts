/**
 * Compose one ladder rung from a structure, never from prose.
 *
 * The composer is the generation half of the pair: the caller decides the logic,
 * this module decides the NeutralText. Every instruction is checked against the
 * catalog (or a declared AOI), every operand against the export, and the emitted
 * text is re-parsed by the same parser `l5x_draft_rung` uses. A rung that fails any
 * of those never reaches a draft.
 *
 * @module dsh-engineering-l5x/engine/ladder
 */
import type { ProjectSnapshot } from '../session.ts';
import { type LadderNode } from './logic-syntax.ts';
/** One instruction node. */
export interface InstructionNode {
    /** Instruction mnemonic, for example `XIC`. */
    readonly instr: string;
    /** Operands in written order. */
    readonly args?: readonly string[];
}
/** A left-to-right sequence of nodes. */
export interface SeriesNode {
    /** Nodes evaluated in series. */
    readonly series: readonly LadderNodeSpec[];
}
/** Parallel paths, each a left-to-right sequence. */
export interface ParallelNode {
    /** One entry per path. */
    readonly parallel: readonly (readonly LadderNodeSpec[])[];
}
/** One node of the composition tree. */
export type LadderNodeSpec = InstructionNode | SeriesNode | ParallelNode;
/** One operand, with what the export says about it. */
export interface ComposedOperand {
    /** Operand text as emitted. */
    readonly text: string;
    /** Whether the export declares it (false for numeric literals). */
    readonly resolved: boolean;
    /** Canonical declaration when it resolves. */
    readonly canonical?: string;
    /** Declared data type when it resolves. */
    readonly data_type?: string;
    /** Declared array dimensions when the operand resolves to an array declaration. */
    readonly dimensions?: readonly number[];
}
/** One composed rung. */
export interface ComposedRung {
    /** NeutralText, ready for `l5x_draft_rung`. */
    readonly neutral_text: string;
    /** Instruction count. */
    readonly instructions: number;
    /** Operands in written order. */
    readonly operands: readonly ComposedOperand[];
    /** Where the instruction grammar came from. */
    readonly grounding: 'catalog' | 'aoi' | 'mixed';
}
/** A composition result: one rung, or a pattern's pair. */
export interface ComposedRungs {
    /** Rungs in evaluation order. */
    readonly rungs: readonly ComposedRung[];
    /** Pattern name, when a pattern produced them. */
    readonly pattern?: string;
}
/** Named patterns the composer can expand. */
export declare const PATTERNS: readonly ["start_stop_latch", "fault_latch", "ton_delay", "interlock", "analog_scale", "totalizer", "run_hour_meter"];
/** One pattern name. */
export type PatternName = (typeof PATTERNS)[number];
/**
 * Resolve every tag an existing rung names, so a raw NeutralText insert fails the same way the
 * composer does. Only catalogued instructions are checked: an AOI call's pins are not in the
 * catalogue, and slot kinds that are not tags (expression, routine, label, keyword) are skipped.
 *
 * @param project - The open project, with the composing program when known.
 * @param nodes - Parsed rung nodes.
 */
export declare function validateRungTags(project: ProjectSnapshot, nodes: readonly LadderNode[]): void;
/** A pattern's named tags, expanded to one or two rungs. */
export declare function composePattern(project: ProjectSnapshot, pattern: PatternName, args: Readonly<Record<string, unknown>>): ComposedRungs;
/**
 * Compose one rung, naming every undefined tag when the first one fails.
 *
 * The composer stops emitting at the first unresolved operand, which is right for the text but
 * leaves a caller fixing three typos over three calls. Only a genuine TAG_NOT_FOUND is enriched,
 * so every other refusal keeps its own precedence and message.
 */
export declare function composeRung(project: ProjectSnapshot, spec: LadderNodeSpec): ComposedRung;

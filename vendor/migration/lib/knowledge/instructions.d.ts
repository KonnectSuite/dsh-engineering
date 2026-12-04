/**
 * The legacy instruction set, as data.
 *
 * One row per mnemonic an RSLogix 500 or RSLogix 5 program can contain, saying
 * what it becomes in Logix, how its operands move, and whether the change is
 * mechanical or needs a person. The resolver, the assessment risk report and the
 * corpus page all read this table, so a session asks instead of researching.
 *
 * **Provenance rule.** Every row names the manual and the *instruction section* it
 * was derived from. The sections are citation, not text: this table restates
 * behaviour in this bundle's own words and never reproduces a page of a vendor
 * manual. Where a row rests on something a manual does not state — what the
 * conversion wizard actually emitted — `basis` says `observed` and names the
 * export it was seen in, so a reader can check the artifact instead.
 *
 * The publication numbers below are the manuals, not links:
 *
 * - SLC 500: *SLC 500 Instruction Set Reference Manual*, 1747-RM001.
 * - PLC-5: *PLC-5 Instruction Set Reference*, 1785-6.1.
 * - Logix: *Logix 5000 Controllers General Instructions Reference Manual*,
 *   1756-RM003; current revision 1756-RM018A (Sep 2025).
 *
 * @module dsh-engineering-migration/knowledge/instructions
 */
/** Which legacy family carries the mnemonic. */
export type InstructionFamily = 'slc' | 'plc5' | 'both';
/** Whether the replacement is a rewrite or a judgement call. */
export type InstructionWork = 'mechanical' | 'review';
/** One legacy instruction. */
export interface InstructionRow {
    /** The legacy mnemonic, as the legacy rung spells it. */
    readonly legacy: string;
    /** The family whose instruction set defines it. */
    readonly family: InstructionFamily;
    /** The Logix instruction, or `null` when Logix has no direct equivalent. */
    readonly logix: string | null;
    /** How the operands move, in one line. */
    readonly operands: string;
    /** Mechanical when the rung text decides it; review when a person must. */
    readonly work: InstructionWork;
    /** What to do, and what to check afterwards. */
    readonly advice: string;
    /** Manual and instruction section, or `observed` with the export it was seen in. */
    readonly basis: string;
}
/** Every row, ordered by family then mnemonic. */
export declare const INSTRUCTIONS: readonly InstructionRow[];
/**
 * Find one legacy instruction.
 *
 * @param mnemonic - The mnemonic as written in the legacy rung.
 * @returns The row, or `undefined` when the table does not cover it.
 */
export declare function lookupInstruction(mnemonic: string): InstructionRow | undefined;
/**
 * One sentence of advice for an instruction, with its basis.
 *
 * @param mnemonic - The mnemonic as written in the legacy rung.
 * @returns Advice plus basis, or `undefined` when the table does not cover it.
 */
export declare function instructionAdvice(mnemonic: string): string | undefined;
/** The mnemonics the table covers, for coverage checks and the corpus page. */
export declare function coveredMnemonics(): readonly string[];

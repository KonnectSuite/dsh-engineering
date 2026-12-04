/**
 * The rest of the Logix Designer ladder instruction set, written compactly.
 *
 * Each row is `CATEGORY` and a space separated list of `NAME=codes`, where the codes are the operand
 * slots in written order: A/B source A/B, S source, D destination, L length, P position, T timer,
 * C counter, K control, X expression, B BOOL tag, R routine name. The viewer labels a block from
 * these slots, and the composer builds a legal rung from them, so one table serves both.
 *
 * A mnemonic appears once in the catalog: an entry that instructions.ts already declares
 * with named slots (SQR, BSL, BSR) is not repeated here.
 */
import type { OperandKind } from './instructions.ts';
/** One catalogued instruction: mnemonic, category, and its operand slots in written order. */
export interface MoreInstruction {
    readonly name: string;
    readonly category: string;
    readonly slots: readonly {
        readonly name: string;
        readonly kind: OperandKind;
        readonly writable?: boolean;
        readonly tagOnly?: boolean;
        readonly types?: readonly string[];
    }[];
}
export declare const MORE_INSTRUCTIONS: readonly MoreInstruction[];

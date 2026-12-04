/**
 * I/O address census over the neutral-text ladder.
 *
 * The SLC 500 addresses I/O by slot: `I:1/0` is bit 0 of the input word in
 * slot 1, `O:0/5` bit 5 of the output word in slot 0. MicroLogix can carry a
 * second word width (`I:1.0/3`); the census keeps the word qualifier distinct
 * from the bit so both forms are counted from the same rungs. No module type is
 * inferred from an address: a slot is reported as referenced, nothing more.
 *
 * @module dsh-engineering-slc/engine/census
 */
import type { SlcProject } from './slc-text.ts';
/** One reference to an I/O address found in rung text. */
export interface IoReference {
    address: string;
    kind: 'I' | 'O';
    slot: number;
    word: number | undefined;
    bit: number | undefined;
    file: string;
    rung: number;
}
/** References grouped by slot and kind. */
export interface IoCell {
    kind: 'I' | 'O';
    slot: number;
    words: number[];
    bits: number[];
    references: number;
    highestBit: number | undefined;
    firstReference: {
        file: string;
        rung: number;
    } | undefined;
}
/** The census result. */
export interface IoCensus {
    cells: IoCell[];
    references: IoReference[];
    /** Text that looked like an I/O address but did not parse; reported, not guessed. */
    unparsed: string[];
}
/** Census the I/O references of one project's ladder. */
export declare function censusIo(project: SlcProject): IoCensus;
/** One line per referenced slot, in slot order, for the console answer. */
export declare function censusLines(census: IoCensus): string[];

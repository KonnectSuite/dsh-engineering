/**
 * The I/O footprint a PLC-5 program actually references.
 *
 * The program's rung text carries every chassis address it touches —
 * `I:104/7`, `O:012/15`, word/group form and, when wired, bit form
 * `I:104/7.3`. Reducing those references to rack/slot cells gives the
 * hardware footprint: which racks the program addresses, which slots it
 * writes, and the highest bit seen per cell.
 *
 * This is a census of the PROGRAM's references, not of the installed cards:
 * the project's I/O configuration covers only the configured chassis, and a
 * block-transfer machine can address far more racks than it configures.
 */
/** One rack/slot cell the program references. */
export interface IoCell {
    readonly type: 'I' | 'O';
    readonly rack: number;
    readonly slot: number;
    readonly refs: number;
    readonly bitRefs: number;
    readonly maxBit: number | undefined;
}
/** The footprint scan of a set of rung texts. */
export interface IoCensus {
    readonly references: number;
    readonly cells: readonly IoCell[];
    readonly racks: readonly number[];
    readonly inputCells: number;
    readonly outputCells: number;
}
/**
 * Scan rung texts for chassis references and reduce them to rack/slot cells.
 *
 * @param rungs - the rung texts, each with its program-file name.
 * @returns the reference count, the cells sorted by type/rack/slot, and the rack list.
 */
export declare function scanIoFootprint(rungs: readonly {
    readonly file: string;
    readonly rung: number;
    readonly text: string;
}[]): IoCensus;
/**
 * Which referenced cells sit inside a configured chassis.
 *
 * @param census - the program's footprint scan.
 * @param chassis - the configured chassis from the I/O configuration.
 * @returns the coverage split: configured racks versus program-only racks.
 */
export declare function coverageAgainst(census: IoCensus, chassis: readonly {
    readonly startingRack: number;
    readonly endingRack: number;
}[]): {
    readonly configuredRacks: readonly number[];
    readonly programOnlyRacks: readonly number[];
};

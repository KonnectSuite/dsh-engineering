/**
 * Reader for the RSLogix 500 project text export we document.
 *
 * The vendor `.SLC` section grammar is not published; this reader accepts the
 * documented subset the authored corpus describes (`[PROJECT]`, `[PROCESSOR]`,
 * `[FILES]`, `[DATA FILES]`, `[LADDER <file>]`, `[DATA <file>]`, `[IO]`,
 * `[SYMBOLS]`) and reports every line it did not understand as a warning rather
 * than guessing. The subset is pinned by committed fixtures; a vendor export
 * that carries other sections loses those sections, not the whole answer.
 *
 * @module dsh-engineering-slc/engine/slc-text
 */
/** One rung of neutral-text ladder. */
export interface SlcRung {
    file: string;
    rung: number;
    text: string;
}
/** One program file and the rungs read under it. */
export interface SlcFile {
    name: string;
    /** The file title the export declares, when it carries one. */
    title?: string;
    /** The rung count the export declares, or the parsed count when it declares none. */
    declaredRungs: number;
    rungs: SlcRung[];
}
/** One data file: a name such as `N7`, its type letter, and the values the export carries. */
export interface SlcDataFile {
    name: string;
    typeLetter: string;
    values: Map<number, string>;
}
/** One symbol row: an address, the symbol, and its description. */
export interface SlcSymbol {
    address: string;
    symbol: string;
    description: string;
}
/** One configured I/O module row. */
export interface SlcIoModule {
    slot: number;
    module: string;
}
/** The processor identity the export records. */
export interface SlcProcessorIdentity {
    type: string;
    family: string;
    series: string;
    firmware: string;
    memoryWords: number | undefined;
}
/** A parsed project text export. */
export interface SlcProject {
    path: string;
    name: string;
    processor: SlcProcessorIdentity;
    files: SlcFile[];
    dataFiles: SlcDataFile[];
    symbols: SlcSymbol[];
    ioModules: SlcIoModule[];
    warnings: string[];
}
/** The failure a text parser reports: a code, a message and a fix. */
export declare class SlcTextError extends Error {
    readonly code: string;
    readonly fix: string;
    constructor(code: string, message: string, fix: string);
}
/** Decode a text export; NUL bytes mean this is not the text format. */
export declare function decodeSlcText(bytes: Uint8Array): string;
/** Parse one project text export. */
export declare function parseSlcText(text: string, path: string): SlcProject;
/** The rungs of a file that count as logic: a terminal END is not included. */
export declare function logicRungs(file: SlcFile): readonly SlcRung[];
/** The total rung count the export declares, falling back to the parsed count. */
export declare function totalRungs(project: SlcProject): number;
/** Case-insensitive file lookup by the name the user typed (`LAD 2`, `lad2`). */
export declare function programFileByName(project: SlcProject, name: string): SlcFile | undefined;
/** Case-insensitive data-file lookup by name (`N7`, `n7`). */
export declare function dataFileByName(project: SlcProject, name: string): SlcDataFile | undefined;

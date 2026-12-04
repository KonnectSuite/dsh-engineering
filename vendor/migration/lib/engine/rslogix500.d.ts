/**
 * Read an RSLogix 500 `.RSS`/`.ACH` or RSLogix 5 `.RSP` project headlessly.
 *
 * Both products expose a 32-bit COM automation server (`RSLogix500.Application`
 * and `RSLogix5.Application`). A 64-bit process cannot activate either, so this
 * module starts the 32-bit Windows PowerShell, opens the project hidden, walks
 * `ProgramFiles` and asks each ladder file for its rung text, then quits. No
 * window is shown and nothing is saved.
 *
 * Read-only by design: `SaveAs` and the insert methods exist, but a migration is
 * proved by reading the old program and comparing it with the new one, and a
 * headless save was observed to block on a dialog.
 */
/** One program file in the legacy project. */
export interface SlcFile {
    readonly number: number;
    readonly name: string;
    /** The RSLogix 500 file type; 1 is a ladder file. */
    readonly type: number;
    readonly rungs: number;
    /**
     * The text of the last rung, when the read asked for rungs.
     *
     * SLC ladder files end in a terminal `END` rung that the migration does not
     * reproduce, so counting it as a lost rung would be a false alarm.
     */
    readonly lastRung?: string;
}
/** One rung read from a ladder file. */
export interface SlcRung {
    readonly file: string;
    readonly rung: number;
    readonly text: string;
}
/** One address/symbol record from the RSLogix 500 database. */
export interface SlcSymbol {
    readonly address: string;
    readonly symbol: string;
    readonly description: string;
    readonly scope: number;
}
/** One integer, timer, counter, control, bit, float or I/O data file. */
export interface SlcDataFile {
    readonly number: number;
    readonly type: string;
    readonly name: string;
    readonly elements: number;
}
/** What a headless read returned. */
export interface SlcProject {
    readonly path: string;
    readonly version: string;
    readonly product: string;
    readonly projectName: string;
    readonly revision: number | undefined;
    readonly files: readonly SlcFile[];
    readonly totalRungs: number;
    readonly rungs: readonly SlcRung[];
    /** How many address/symbol records the database holds, whether or not they were read. */
    readonly symbolCount: number;
    readonly symbols: readonly SlcSymbol[];
    /** How many data files the project declares, whether or not they were read. */
    readonly dataFileCount: number;
    readonly dataFiles: readonly SlcDataFile[];
    /** True when the rung limit stopped the walk before every requested rung. */
    readonly truncated: boolean;
}
/** A failure with a code and a fix, like every other tool in this bundle. */
export declare class SlcError extends Error {
    readonly code: string;
    readonly fix: string;
    constructor(code: string, message: string, fix: string);
}
/**
 * Read a legacy RSLogix 500 project headlessly.
 *
 * @param path - absolute path to the `.RSS` or `.ACH` file.
 * @param options - rung budget and timeout.
 * @returns the project summary and the requested rung text.
 * @throws SlcError when the host, the project or the answer is unusable.
 */
export declare function readSlcProject(path: string, options?: {
    readonly rungs?: number;
    readonly symbols?: number;
    readonly dataFiles?: boolean;
    readonly timeoutMs?: number;
}): Promise<SlcProject>;
/**
 * Read an RSLogix 500 `.SLC` text export (Save As → Text) headlessly.
 *
 * The text export lists ladder files as `LADDER n:` sections, each rung as a
 * `%Rung:` block ending at `NXT`, and data files as `DATA N7:`-style headers.
 * It carries no symbol table, so symbols are reported as zero and a caller
 * must present the census as reduced coverage.
 *
 * @param path - path the export was read from, for the report header.
 * @param text - decoded export text.
 * @returns a project census shaped like the COM reader's, from the sections alone.
 */
export declare function readSlcText(path: string, text: string): SlcProject;

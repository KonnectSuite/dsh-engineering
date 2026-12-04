/**
 * Read an RSLogix 5 (PLC-5) `.RSP` project headlessly through the vendor's
 * own automation server.
 *
 * RSLogix 5 exposes a COM automation server (`RSLogix5.Application`) registered
 * as an out-of-process LocalServer32. The server is driven from the 32-bit
 * Windows PowerShell: the project opens hidden, the walk reads the object model
 * — `ProgramFiles`, `NumberOfRungs()`, `GetRungAsNeutralText(i)` for mnemonic
 * ladder text, `AddrSymRecords` for the symbol table, `DataFiles` for the data
 * table, `Channels`/`GetChannelViaIndex`/`GetChassis` for the I/O
 * configuration, and `Processor` for the controller identity — and the app
 * quits with `Quit(0, …)`, the do-not-save flag, so nothing is ever written.
 *
 * Read-only by design: a headless save was observed to block on a dialog, and
 * PLC-5 is a legacy platform — the engineering answer is to read the old
 * program with evidence, not to edit it blind.
 */
/**
 * Drop repeated chassis rows.
 *
 * `Channel.ChassisCount` can promise one more chassis than `GetChassis` returns,
 * and the index fallback in the read script then reads the last chassis a second
 * time (observed on channel `7` of `F00607.RSP`: `Chassis_14` appeared twice).
 * A row is the same chassis only when every recorded attribute agrees.
 *
 * @param rows - the chassis rows as the server enumerated them.
 * @returns the rows with repeats removed, in their original order.
 */
export declare function dedupeChassis(rows: readonly Plc5Chassis[]): Plc5Chassis[];
/** One program file in the PLC-5 project. */
export interface Plc5File {
    readonly number: number;
    readonly name: string;
    /** The RSLogix 5 file type; 1 is a ladder file. */
    readonly type: number;
    readonly rungs: number;
    /** The text of the last rung, when the read asked for rungs. */
    readonly lastRung?: string;
}
/** One rung read from a ladder file, in neutral (mnemonic) text. */
export interface Plc5Rung {
    readonly file: string;
    readonly rung: number;
    readonly text: string;
}
/** One address/symbol record from the PLC-5 database. */
export interface Plc5Symbol {
    readonly address: string;
    readonly symbol: string;
    readonly description: string;
    readonly scope: number;
}
/** One integer, float, binary, timer, counter, control, structured or I/O data file. */
export interface Plc5DataFile {
    readonly number: number;
    readonly type: string;
    readonly name: string;
    readonly elements: number;
}
/** One chassis in the I/O configuration, with its adapter part number. */
export interface Plc5Chassis {
    readonly name: string;
    readonly part: string;
    readonly slots: number;
    readonly startingRack: number;
    readonly endingRack: number;
    readonly startingGroup: number;
    readonly endingGroup: number;
    readonly adapter: number;
    readonly channel: string;
}
/** What the processor object reports. */
export interface Plc5Processor {
    readonly typeCode: number;
    readonly series: number;
    readonly memoryWords: number;
    readonly driverName: string;
    readonly online: boolean;
    readonly faulted: boolean;
    readonly editsPresent: boolean;
    readonly passwordPrivileges: boolean;
}
/** What a headless read returned. */
export interface Plc5Project {
    readonly path: string;
    readonly appVersion: string;
    readonly projectName: string;
    readonly revision: number | undefined;
    readonly files: readonly Plc5File[];
    readonly totalRungs: number;
    readonly rungs: readonly Plc5Rung[];
    /** How many address/symbol records the database holds, whether or not they were read. */
    readonly symbolCount: number;
    readonly symbols: readonly Plc5Symbol[];
    /** How many data files the project declares, whether or not they were read. */
    readonly dataFileCount: number;
    readonly dataFiles: readonly Plc5DataFile[];
    readonly chassis: readonly Plc5Chassis[];
    readonly processor: Plc5Processor | undefined;
    /** True when a requested limit stopped the walk before the end. */
    readonly truncated: boolean;
}
/** A failure with a code and a fix, like every other tool in this bundle. */
export declare class Plc5Error extends Error {
    readonly code: string;
    readonly fix: string;
    constructor(code: string, message: string, fix: string);
}
/**
 * Read an RSLogix 5 (PLC-5) `.RSP` project headlessly.
 *
 * @param path - absolute path to the `.RSP` file.
 * @param options - what to walk: rung text budget, symbol budget, data table,
 * I/O configuration, processor properties.
 * @returns the project census with the requested detail.
 * @throws Plc5Error when the host, the project or the answer is unusable.
 */
export declare function readPlc5Project(path: string, options?: {
    readonly rungs?: number;
    readonly symbols?: number;
    readonly dataFiles?: boolean;
    readonly io?: boolean;
    readonly processor?: boolean;
    readonly timeoutMs?: number;
}): Promise<Plc5Project>;

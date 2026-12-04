/** One named stream in the container. */
export interface CfbfStream {
    readonly index: number;
    /** The slash-separated path from the container root, e.g. `PROJECT/RUNG DATA`. */
    readonly path: string;
    /** The last path component. */
    readonly name: string;
    /** The stored size, which for a packed stream is the packed size. */
    readonly size: number;
    /** True when the payload is packed and this reader unpacked it. */
    readonly packed: boolean;
    /** The unpacked size, when the payload was packed and unpacked. */
    readonly unpackedSize: number | undefined;
}
/** A parsed `.RSP` container. */
export interface CfbfFile {
    readonly sectorSize: number;
    readonly streams: readonly CfbfStream[];
    /** Read one stream's bytes, unpacked when it was packed; undefined when the path is absent. */
    read(path: string): Uint8Array | undefined;
    /** Read one stream's bytes exactly as stored, packed header included. */
    raw(path: string): Uint8Array | undefined;
}
/** A PLC-5 container parse failure. */
export declare class CfbfError extends Error {
    readonly code: string;
    readonly fix: string;
    constructor(code: string, message: string, fix: string);
}
/**
 * Parse a CFBF (`.RSP`) container and list every stream in its directory tree.
 *
 * @param bytes - the whole file.
 * @returns the stream census and a reader for the stored bytes.
 * @throws CfbfError when the file is not structured storage.
 */
export declare function parseCfbf(bytes: Uint8Array): CfbfFile;
/** The identity an RSLogix 5 project records about its controller. */
export interface Plc5ContainerIdentity {
    /** The project name the file records, for example `F00607`. */
    readonly projectName: string;
    readonly processorType: string;
    readonly author: string;
    readonly ip: string;
    readonly route: string;
    /** The ladder program files the project names, in file order. */
    readonly programFiles: readonly string[];
    readonly revisionNotes: string;
}
/**
 * Pull the processor identity and program-file names out of the container.
 *
 * The container is the only view that needs no vendor product. RSLogix 5 keeps
 * each subsystem in a storage, and the payload in that storage's single
 * `ObjectData` stream: `PROCESSOR/ObjectData` carries the type string
 * (`MML10PF3PX3R9`), the project name, the author string and the RSWho route
 * (`045_VIM\10.164.108.113\Backplane\1\CH A\1`); `PROGRAM FILES/ObjectData`
 * names the ladder program files in order. Those payloads are plain, but the
 * reader unpacks any stream that is packed, because the same codec is used
 * across the file.
 *
 * @param bytes - the whole `.RSP` file.
 * @returns what the container itself says.
 */
export declare function readContainerIdentity(bytes: Uint8Array): Plc5ContainerIdentity;

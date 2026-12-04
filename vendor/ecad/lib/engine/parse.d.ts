/**
 * Opening a DXF file into the `@mlightcad/data-model` drawing database.
 *
 * This is the only module allowed to read bytes into a database: every other
 * engine entry point takes an {@link OpenedSheet}, so a caller cannot half-open a
 * drawing and no parser error is ever reported as a review finding.
 *
 * @module dsh-engineering-ecad/engine/parse
 */
import { AcDbDatabase } from '@mlightcad/data-model';
/** Default ceiling for one drawing: the owner's largest print is 6.4 MB. */
export declare const DEFAULT_MAX_FILE_BYTES: number;
/** A parsed drawing plus the facts a caller needs before building a model. */
export interface OpenedSheet {
    /** Path as the caller supplied it (workspace-relative or absolute). */
    readonly path: string;
    /** SHA-256 of the exact bytes that produced {@link db}. */
    readonly sha256: string;
    /** DXF version name, for example `AC1032`. */
    readonly dxfVersion: string;
    /** Drawing units from `$INSUNITS`; `0` means the file does not declare them. */
    readonly units: number;
    /** The writable drawing database the model and the edit operations read. */
    readonly db: AcDbDatabase;
}
/** Arguments of {@link openSheet}. */
export interface OpenSheetInput {
    /** Path as the caller names it; used for messages and for filename fallbacks. */
    readonly path: string;
    /** Raw file bytes. */
    readonly bytes: Uint8Array;
    /** Reject larger files before parsing. Defaults to {@link DEFAULT_MAX_FILE_BYTES}. */
    readonly maxFileBytes?: number;
}
/**
 * SHA-256 of a byte sequence as lower-case hex.
 *
 * @param bytes - file bytes.
 */
export declare function sha256(bytes: Uint8Array): string;
/**
 * True when the bytes look like a DXF drawing (ASCII or binary).
 *
 * This is a cheap magic check, not validation: it refuses an image, a ZIP or a
 * PDF before the parser spends a second on it, and it refuses a text file whose
 * first kilobyte carries no section marker.
 *
 * @param bytes - candidate file bytes.
 */
export declare function isDxfBytes(bytes: Uint8Array): boolean;
/**
 * A file name without its directory or extension, for filename-based fallbacks.
 *
 * @param path - caller-supplied path.
 */
export declare function fileStem(path: string): string;
/**
 * True when an ASCII DXF file ends with the `0 / EOF` terminator.
 *
 * A truncated copy still parses into a database — the parser stops where the
 * data stops — so this is the one cheap check that a drawing arrived whole. All
 * 34 sheets of the owner's set carry the terminator.
 *
 * @param bytes - candidate file bytes.
 */
export declare function hasDxfEof(bytes: Uint8Array): boolean;
/**
 * Open one DXF drawing.
 *
 * Rejects with an {@link EcadError} when the bytes are not DXF (`NON_DXF`), are
 * over the limit (`TOO_LARGE`) or the parser refuses them (`PARSE_FAILED`).
 *
 * @param input - path, bytes and optional size limit.
 * @returns the opened sheet, its hash, version and units.
 */
export declare function openSheet(input: OpenSheetInput): Promise<OpenedSheet>;
/**
 * Message text of an unknown thrown value.
 *
 * @param error - anything caught.
 */
export declare function messageOf(error: unknown): string;
/**
 * A finite number or a fallback.
 *
 * @param value - candidate number.
 * @param fallback - value to use when the candidate is not finite.
 */
export declare function numberOr(value: unknown, fallback: number): number;

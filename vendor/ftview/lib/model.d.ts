/**
 * FactoryTalk View ME export scanning and parsing.
 *
 * Only documented text exports are read: display XML and the semicolon-separated
 * HMI tag CSV. Native MER/MED databases are not decoded or rewritten. A display
 * contributes its root identity and its named objects; the tag CSV contributes
 * typed rows, and its structural problems are reported rather than hidden.
 *
 * @module dsh-engineering-ftview/model
 */
import { type FsService, type FsTarget } from './core.ts';
/** One row of the HMI tag CSV, keyed by its canonical columns. */
export interface TagRow {
    readonly name: string;
    readonly description: string;
    readonly type: string;
    readonly raw: Readonly<Record<string, string>>;
}
/** One named object inside a display. */
export interface DisplayObject {
    readonly type: string;
    readonly name?: string;
    readonly attributes: Readonly<Record<string, string>>;
    /** Connection name to expression, as ME writes it (Value, Indicator, Display). */
    readonly connections?: Readonly<Record<string, string>>;
}
/**
 * Child element names the parser surfaces as objects but which are bookkeeping,
 * not controls: connection rows, captions, state faces, animation bags and the
 * display settings block. {@link collectObjects} records them faithfully, so any
 * consumer that counts or draws real controls must skip them. The renderer skips
 * them (it draws nothing), and {@link findingsOf} skips them so a `Value` or
 * `Indicator` connection row is never mistaken for a duplicated object name.
 */
export declare const STRUCTURAL_ELEMENTS: ReadonlySet<string>;
/** One parsed display file. */
export interface DisplayFile {
    readonly file: string;
    readonly name: string;
    readonly objects: readonly DisplayObject[];
    readonly parseError?: string;
    /**
     * True when the file is the ME alarm setup (`<alarms>` root) rather than a
     * display. The alarm setup is a legitimate part of an export, so the scan
     * records it instead of reporting an unparsed display.
     */
    readonly alarmSetup?: true;
    /**
     * True when the file is a Studio graphics-import batch manifest (`<gfxImport>`
     * root). Studio writes it beside the displays it imports, so a folder this
     * plugin applied contains one; it is not a display and not a defect.
     */
    readonly importManifest?: true;
}
/** One file the scan read, with its content hash. */
export interface ScannedFile {
    readonly file: string;
    readonly bytes: number;
    readonly sha256: string;
}
/** One export folder, scanned once and read by every later call. */
export interface Application {
    readonly root: string;
    readonly name: string;
    readonly displays: readonly DisplayFile[];
    readonly tags: readonly TagRow[];
    readonly tagFiles: readonly string[];
    readonly tagErrors: readonly string[];
    /** The ME alarm setup files (`<alarms>` root), which are part of an export but not displays. */
    readonly alarmFiles: readonly string[];
    /** Studio graphics-import batch manifests (`<gfxImport>` root) found beside the displays. */
    readonly manifestFiles: readonly string[];
    readonly diagnostics: readonly string[];
    readonly files: readonly ScannedFile[];
    /** File names inside `Images/`; the walker does not read their bytes. */
    readonly images?: readonly string[];
}
/** Parsed tag CSV: rows plus the structural errors found while reading it. */
export interface TagCsv {
    readonly rows: readonly TagRow[];
    readonly errors: readonly string[];
}
/**
 * Pick the field separator of one line.
 *
 * A Studio ME tag export is comma-separated and uses a leading `;` as a comment
 * prefix; older/semicolon exports exist too. Splitting on a fixed `;` turned every
 * real row into one cell, so a genuine export parsed as zero tags.
 */
export declare function delimiterOf(line: string): ',' | ';';
/** Split one CSV line, honouring double quotes and the line's own separator. */
export declare function splitCsv(line: string): string[];
/** Decode bytes as UTF-8 or UTF-16, dropping a byte-order mark. */
export declare function decodeText(bytes: Uint8Array): string;
/**
 * Parse the HMI tag CSV.
 *
 * The ME export writes an optional header first, then a `###002` version line, then
 * `;` comment/section lines and the data rows. Earlier builds assumed the header
 * followed the version line and treated `;Folders Section` as the header, so a real
 * export parsed as zero tags.
 *
 * @param text - Whole CSV file.
 * @returns Rows plus structural errors; a file with no `###002` marker yields no rows.
 */
export declare function parseTagCsv(text: string): TagCsv;
/** Decode the character references ME leaves in caption and text values. */
export declare function decodeEntities(value: string): string;
/**
 * Parse one display XML file.
 *
 * @param file - Relative path inside the export folder.
 * @param text - Whole XML file.
 * @returns The display, or the parse error with a synthetic entry.
 */
export declare function parseDisplay(file: string, text: string): DisplayFile;
/**
 * Scan one export folder.
 *
 * @param fs - Filesystem provider.
 * @param root - Resolved export folder.
 * @param signal - Cancellation.
 * @param maxFiles - Largest number of display/tag files accepted.
 * @returns The scanned application.
 */
export declare function scanApplication(fs: FsService, root: string | FsTarget, signal: AbortSignal | undefined, maxFiles: number): Promise<Application>;

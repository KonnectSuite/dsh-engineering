/**
 * The one place a drawing is read or written.
 *
 * Every tool and the open-sheet cache go through this module, so the format
 * rules live here instead of being repeated as `.dxf` checks across the tools:
 * a path's extension decides the format, the format decides what the engine
 * parses, and a write publishes bytes back in the drawing's own format.
 *
 * **DWG is converted here, not parsed.** A DWG read is converted to DXF bytes by
 * the embedded converter (`./dwg`, acadrust 0.6.8 as WASM) and then parsed by the
 * same MIT engine; a DWG write converts the engine's DXF bytes back to DWG and
 * only then publishes them, still create-only. The conversion detail (converter,
 * source version, warnings) travels with the read/write so a result can quote it.
 *
 * @module dsh-engineering-ecad/drawings
 */
import { EngineeringError } from './core.ts';
import type { FsService, FsTarget, SandboxPolicy } from './core.ts';
/** The drawing formats this build can name. */
export type DrawingFormat = 'dxf' | 'dwg';
/**
 * Formats that are read and written end to end.
 *
 * This is the single list a discovery filter or an output-extension check reads.
 */
export declare const SUPPORTED_EXTENSIONS: readonly string[];
/**
 * Formats the tools recognise by name.
 *
 * Kept separate from {@link SUPPORTED_EXTENSIONS} so a build can report a format
 * it recognises but cannot convert instead of silently ignoring the file.
 */
export declare const RECOGNISED_EXTENSIONS: readonly string[];
/** What one conversion did, when a format other than DXF had to be converted. */
export interface ConversionInfo {
    /** Converter identity, for example `acadrust/<version>`. */
    readonly converter: string;
    /** Source format version the converter reported, when it reports one. */
    readonly sourceVersion?: string;
    /** Non-fatal conversion observations worth quoting. */
    readonly warnings: readonly string[];
}
/** One drawing as read from the filesystem. */
export interface ReadDrawing {
    /** Resolved display path of the source file. */
    readonly displayPath: string;
    /** Source bytes exactly as they were read (the identity a draft stages against). */
    readonly bytes: Uint8Array;
    /** DXF bytes the engine parses (identical to {@link bytes} for a DXF file). */
    readonly dxfBytes: Uint8Array;
    /** Format read from the path extension. */
    readonly format: DrawingFormat;
    /** Size of {@link bytes}. */
    readonly sourceBytes: number;
    /** Conversion detail for a DWG source, absent for DXF. */
    readonly conversion?: ConversionInfo;
}
/** Lower-case extension of one path, including the dot, or `''`. */
export declare function extensionOf(path: string): string;
/**
 * The drawing format a path names, when the extension is one this build knows.
 *
 * @param path - drawing path as the caller supplied it.
 */
export declare function formatOfPath(path: string): DrawingFormat | undefined;
/**
 * True when this path is a drawing the tools can read and write end to end.
 *
 * @param path - drawing path.
 */
export declare function isSupportedDrawingPath(path: string): boolean;
/**
 * True when this path names a drawing format at all, even one that is refused.
 *
 * @param path - drawing path.
 */
export declare function isRecognisedDrawingPath(path: string): boolean;
/**
 * The typed refusal for a drawing format this build cannot convert.
 *
 * @param path - the file that was refused.
 * @param format - the format read from its extension.
 */
export declare function unsupportedDrawingFormat(path: string, format: DrawingFormat): EngineeringError;
/** Options of {@link readDrawing}. */
export interface ReadDrawingOptions {
    /** Largest source file to read. */
    readonly maxFileBytes: number;
    /** Cancellation for this read and any conversion. */
    readonly signal?: AbortSignal;
}
/**
 * Read one drawing and return the bytes the engine parses.
 *
 * A DXF file is returned unchanged. A DWG file is converted to DXF bytes by the
 * embedded converter first; {@link ReadDrawing.conversion} carries the converter
 * identity, the source version and any reader warnings.
 *
 * @param fs - filesystem provider.
 * @param target - resolved file target.
 * @param displayPath - path used in messages and for the extension rule.
 * @param options - byte cap and cancellation.
 * @returns the source bytes, the DXF bytes to parse, and the format.
 */
export declare function readDrawing(fs: FsService, target: FsTarget, displayPath: string, options: ReadDrawingOptions): Promise<ReadDrawing>;
/** The bytes and format one write publishes. */
export interface DrawingOutput {
    /** Bytes to publish. A DXF output is DXF bytes; a DWG output is DXF bytes to convert. */
    readonly bytes: Uint8Array;
    /** Format the destination should have. */
    readonly format: DrawingFormat;
    /** Target DXF/DWG version, when the caller knows the source version. */
    readonly targetVersion?: string;
}
/** Options of {@link writeDrawing}. */
export interface WriteDrawingOptions {
    readonly signal?: AbortSignal;
    /** Per-call sandbox policy for the provider. */
    readonly sandboxPolicy?: SandboxPolicy;
}
/** One drawing as published. */
export interface WrittenDrawing {
    /** Resolved display path of the written file. */
    readonly displayPath: string;
    /** Bytes actually published in the destination format. */
    readonly bytes: Uint8Array;
    /** Published format. */
    readonly format: DrawingFormat;
    /** Conversion detail when the destination format is not the input format. */
    readonly conversion?: ConversionInfo;
}
/**
 * Publish one drawing to a target, in the format its path names.
 *
 * The destination is guarded with `createIfAbsent`: this function never
 * overwrites a customer drawing. A DWG destination converts the engine's DXF
 * bytes to DWG first and publishes those bytes through the same create-only
 * guard; the conversion note quotes the version and warnings.
 *
 * @param fs - filesystem provider.
 * @param target - resolved destination target.
 * @param output - bytes, destination format and target version.
 * @param options - cancellation and sandbox policy.
 * @returns what was actually published.
 */
export declare function writeDrawing(fs: FsService, target: FsTarget, output: DrawingOutput, options?: WriteDrawingOptions): Promise<WrittenDrawing>;
/** The format the backup and documentation tools name in their output. */
export declare function formatLabel(format: DrawingFormat): string;

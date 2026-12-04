/**
 * DWG support for the ECAD engine: a byte-in/byte-out DWG↔DXF converter.
 *
 * The converter is `acadrust` 0.6.8 (MPL-2.0), compiled from
 * `packages/ecad/rust` into `packages/ecad/assets/acadrust.wasm` (the shipping
 * transport) or `packages/ecad/bin/dsh-ecad-dwg[.exe]` (the native fallback).
 * This module is the only entry point a caller needs: it picks a transport,
 * keeps it warm, and reports every failure as a {@link DwgError} with a code and
 * a fix sentence.
 *
 * Nothing here takes a path. A caller reads bytes with the workspace file
 * service, converts, and writes the result where it needs it; that is what keeps
 * the converter usable from a tool, the panel service and a test alike.
 *
 * ```ts
 * import { dwgToDxf, isDwg } from './dwg/index.ts'
 *
 * const dwg = await fs.readFile(path)
 * if (isDwg(dwg)) {
 *   const { dxf, version, warnings } = await dwgToDxf(dwg)
 *   // `dxf` is a DXF drawing the engine's openSheet() can read.
 * }
 * ```
 *
 * @module dsh-engineering-ecad/dwg
 */
import { type DwgConverterKind } from './backend.ts';
export { DEFAULT_MAX_CONVERT_BYTES, isDwgBytes } from './backend.ts';
export type { DwgConverterKind } from './backend.ts';
export { DwgError, isDwgError } from './errors.ts';
export type { DwgErrorCode } from './errors.ts';
/** Which converter is installed, and what it can read and write. */
export interface DwgConverterInfo {
    /** Transport that answered, or `unavailable` when nothing is installed. */
    kind: DwgConverterKind;
    /** `acadrust` version, for example `"0.6.8"`; empty when unavailable. */
    version: string;
    /** Supported `AC10xx` version codes; empty when unavailable. */
    versions: readonly string[];
}
/** Options shared by both conversion directions. */
export interface DwgConvertOptions {
    /**
     * Limit in bytes applied to the input and to the produced drawing.
     * Defaults to {@link DEFAULT_MAX_CONVERT_BYTES} (64 MiB).
     */
    maxBytes?: number;
}
/** Options for {@link dxfToDwg}. */
export interface DxfToDwgOptions extends DwgConvertOptions {
    /**
     * `AC10xx` code the DWG is written in. Defaults to the DXF document's own
     * `$ACADVER`, which is what makes a round trip keep the source version.
     */
    targetVersion?: string;
}
/** Result of {@link dwgToDxf}. */
export interface DwgToDxfResult {
    /** DXF bytes the engine can open. */
    dxf: Uint8Array;
    /** `AC10xx` version of the source DWG (and of the produced DXF). */
    version: string;
    /** Reader warnings, one sentence each; empty when the read was clean. */
    warnings: readonly string[];
}
/** Result of {@link dxfToDwg}. */
export interface DxfToDwgResult {
    /** DWG bytes. */
    dwg: Uint8Array;
    /** `AC10xx` version the DWG was written in. */
    version: string;
    /** Reader warnings, one sentence each; empty when the read was clean. */
    warnings: readonly string[];
}
/**
 * True when the bytes open with a DWG `AC10xx` version marker.
 *
 * Cheap and synchronous: no converter is loaded, so a caller can route a file
 * before paying for the wasm instance.
 *
 * @param bytes - candidate file bytes.
 */
export declare function isDwg(bytes: Uint8Array): boolean;
/**
 * Report which converter is installed without converting anything.
 *
 * Loads the wasm module when the asset is present (it answers from the module's
 * own version statics) and never spawns the native binary unless that binary is
 * what is installed.
 */
export declare function converterInfo(): Promise<DwgConverterInfo>;
/**
 * Convert DWG bytes to DXF bytes.
 *
 * @param bytes - the `.dwg` file bytes.
 * @param options - byte limit for the call.
 * @returns the DXF bytes, the source `AC10xx` version and reader warnings.
 * @throws DwgError `DWG_UNSUPPORTED` when the bytes are not a DWG,
 * `DWG_TOO_LARGE` over the limit, `DWG_READ_FAILED` when the reader refuses the
 * drawing, `DWG_WRITE_FAILED` when the DXF cannot be produced, and
 * `DWG_CONVERTER_MISSING` when no converter is installed.
 */
export declare function dwgToDxf(bytes: Uint8Array, options?: DwgConvertOptions): Promise<DwgToDxfResult>;
/**
 * Convert DXF bytes to DWG bytes.
 *
 * @param bytes - the `.dxf` file bytes.
 * @param options - target `AC10xx` version and the byte limit for the call.
 * @returns the DWG bytes, the version written and reader warnings.
 * @throws DwgError `DWG_UNSUPPORTED` for a non-DXF or an unknown target version,
 * `DWG_TOO_LARGE` over the limit, `DWG_READ_FAILED` when the DXF cannot be
 * read, `DWG_WRITE_FAILED` when the DWG cannot be produced, and
 * `DWG_CONVERTER_MISSING` when no converter is installed.
 */
export declare function dxfToDwg(bytes: Uint8Array, options?: DxfToDwgOptions): Promise<DxfToDwgResult>;

/**
 * The transport contract both converter backends implement.
 *
 * `wasm.ts` and `sidecar.ts` each turn the same raw ABI into a
 * {@link DwgBackend}, so `index.ts` never branches on the transport for
 * anything except which one loaded. Byte-in/byte-out only: no backend takes or
 * returns a path.
 *
 * @module dsh-engineering-ecad/dwg/backend
 */
/** Default conversion limit: the engine's own file limit, 64 MiB. */
export const DEFAULT_MAX_CONVERT_BYTES = 64 * 1024 * 1024;
/** The six-byte DWG version marker every DWG file starts with. */
const DWG_MAGIC = /^AC10\d\d$/;
/**
 * True when the bytes open with a DWG `AC10xx` version marker.
 *
 * A cheap magic check, not validation: it refuses a DXF, a PNG or a ZIP before
 * the converter is loaded, and it is what lets the engine route a file to the
 * DWG path without parsing it twice.
 *
 * @param bytes - candidate file bytes.
 */
export function isDwgBytes(bytes) {
    if (!bytes || bytes.byteLength < 6)
        return false;
    return DWG_MAGIC.test(new TextDecoder('latin1').decode(bytes.subarray(0, 6)));
}

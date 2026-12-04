/**
 * The live-values route for the display preview.
 *
 * `GET /engineering/ftview/live?root=<export>&ip=<controller>&slot=<n>&tags=A,B`
 *
 * The export folder is read to map each HMI tag to its controller tag (the same
 * `Address` column `ftview_live_map` reports). Only those controller tags are
 * read; an HMI memory tag is reported as not-live instead of being given a
 * value. The route is read-only and needs an explicit controller address and
 * slot on every request.
 *
 * @module dsh-engineering-ftview/live-route
 */
import { type LiveReader } from './live-read.ts';
/** What the route needs to answer. */
export interface LiveRouteDeps {
    /** Performs the controller read; injectable for tests. */
    readonly read?: LiveReader;
    /** Most HMI tags one request may ask for. Defaults to 64. */
    readonly maxTags?: number;
    /** Optional IPv4 allowlist; empty permits any explicit address. */
    readonly allowedAddresses?: readonly string[];
}
/** One route answer. */
export interface LiveRouteAnswer {
    readonly status: number;
    readonly body: Readonly<Record<string, unknown>>;
}
/**
 * Answer one live-values request.
 *
 * @param url - The request URL, query included.
 * @param deps - Reader and limits.
 * @returns Status and JSON body.
 */
export declare function liveRoute(url: URL, deps?: LiveRouteDeps): Promise<LiveRouteAnswer>;
/** One display file answer. */
export interface DisplayAnswer {
    readonly status: number;
    readonly body: string;
    readonly contentType: string;
}
/**
 * Read one display file from an export, for preview navigation.
 *
 * The name is restricted to a display-file name so the route cannot reach
 * outside `Displays/`.
 *
 * @param url - Request URL with `root` and `name`.
 * @returns The XML, or a short error.
 */
export declare function displayRoute(url: URL): DisplayAnswer;
/** An answer that may carry binary image data. */
export interface BinaryAnswer {
    readonly status: number;
    readonly body: string | Uint8Array;
    readonly contentType: string;
}
/**
 * Serve the Global Objects files beside an export.
 *
 * Reference objects (`isReferenceObject="true"`) inherit states, captions and
 * children from a global object; without these files a preview draws only the
 * local placement, which is exactly the header/footer that goes missing.
 *
 * @param url - Request URL with `root`.
 * @returns JSON `{ files: [{ name, xml }] }`.
 */
export declare function globalsRoute(url: URL): DisplayAnswer;
/**
 * Serve one bitmap from the export's `Images/` folder.
 *
 * @param url - Request URL with `root` and `name`.
 * @returns The image bytes, or a short error.
 */
export declare function imageRoute(url: URL): BinaryAnswer;

/**
 * Which HMI tags actually come from a controller.
 *
 * The full export server never carries the tag database, so the CSV the tool
 * copies is a snapshot; this module answers the narrower question a live viewer
 * needs: of the tags the application declares, which ones name a controller tag
 * that can be read over EtherNet/IP, and which are HMI memory.
 *
 * The mapping is read from the export's own CSV: the `Address` column holds
 * `::[<topic>]<tag>` for a controller-backed tag, and the `Data Source` column
 * names the HMI device. A tag with no address is memory and is never invented.
 *
 * @module dsh-engineering-ftview/live
 */
import type { Application } from './model.ts';
/** One tag, with the controller reference the CSV states. */
export interface LiveTag {
    /** HMI tag name. */
    readonly hmi: string;
    /** HMI tag type as the CSV writes it (D, A, S, …). */
    readonly type: string;
    /** HMI device from the `Data Source` column, when named. */
    readonly device?: string;
    /** Raw address text, when the row has one. */
    readonly address?: string;
    /** Controller topic (`Laminator`, `PLC`, …). */
    readonly topic?: string;
    /** Controller tag name inside that topic. */
    readonly plcTag?: string;
    /** True when the tag can be read from a controller. */
    readonly live: boolean;
    /** Why it cannot be read, when it cannot. */
    readonly reason?: 'memory' | 'direct-address';
}
/** The mapping for one application. */
export interface LiveMap {
    readonly application: string;
    readonly tags: readonly LiveTag[];
    readonly totals: {
        readonly all: number;
        readonly live: number;
        readonly memory: number;
        readonly direct: number;
    };
    /** Controller topics named by the live tags. */
    readonly topics: readonly string[];
    /** HMI devices named by the CSV. */
    readonly devices: readonly string[];
}
/** A parsed `::[topic]tag` reference. */
export interface TagReference {
    readonly topic?: string;
    readonly tag: string;
}
/**
 * Parse a FactoryTalk View tag address.
 *
 * `::[Laminator]In_ABPower_IsOn` names the topic `Laminator` and the tag
 * `In_ABPower_IsOn`. A bare `::Tag` names a tag on the default topic. Anything
 * else (a direct PLC address such as `N7:0`) is not a symbolic tag read.
 *
 * @param value - The CSV `Address` cell.
 * @returns The reference, or undefined when the cell is not a tag address.
 */
export declare function parseAddress(value: string): TagReference | undefined;
/**
 * Map every tag the application declares.
 *
 * @param app - The scanned export.
 * @returns The mapping and its coverage totals.
 */
export declare function liveMapOf(app: Application): LiveMap;

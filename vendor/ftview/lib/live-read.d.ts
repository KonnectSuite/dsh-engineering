/**
 * Read controller tags for a live display preview.
 *
 * The preview asks for the controller tags an HMI tag maps to (the export's
 * `Address` column), and this module reads them with the same EtherNet/IP driver
 * the L5X live row uses. It is read-only: no writes, no forcing, no session
 * state on the controller. Every failure is reported per tag rather than
 * substituted with a value, because a preview must never show invented data.
 *
 * @module dsh-engineering-ftview/live-read
 */
/** One tag read result. */
export interface LiveValue {
    /** The value the controller returned. */
    readonly value?: string | number | boolean;
    /** `good` when read, `bad` when the read failed. */
    readonly quality: 'good' | 'bad';
    /** Why the read failed, when it did. */
    readonly error?: string;
}
/** One read sweep. */
export interface LiveRead {
    /** Values keyed by controller tag name. */
    readonly values: Readonly<Record<string, LiveValue>>;
    /** Controller identity, when the driver reported it. */
    readonly controller?: {
        readonly product_name?: string;
        readonly revision?: string;
    };
    /** ISO timestamp of the sweep. */
    readonly read_at: string;
}
/** Performs one read sweep; injectable for tests. */
export type LiveReader = (ip: string, slot: number, tags: readonly string[], timeoutMs: number) => Promise<LiveRead>;
/** A tag name the driver accepts. */
export declare const TAG_NAME: RegExp;
/** Read tags with `st-ethernet-ip`, the driver the L5X live row already uses. */
export declare const readFromController: LiveReader;

/**
 * One-shot EtherNet/IP transactions: batch reads, identity/clock, writes and
 * discovery, each in its own worker so a hung socket cannot hold the host.
 *
 * Reads are the normal case. Writes are only ever reached through a tool that
 * has already asked a human for this exact operation, and every write result is
 * the readback the controller returned, never an assumption that it worked.
 *
 * @module dsh-engineering-l5x/engine/cip-transaction
 */
/** One observed value from a batch read. */
export interface CipValue {
    tag: string;
    data_type: string;
    actual_data_type?: string;
    value: boolean | number | null;
    quality: 'good' | 'bad';
    observed_at: string;
    error?: string;
}
/** Controller identity as CIP reports it. */
export interface CipIdentity {
    product_name: string;
    serial_number: number;
    revision: string;
    status: number;
}
/** Result of the batch read. */
export interface CipReadResult {
    controller: CipIdentity;
    request_count: number;
    observed_at: string;
    values: CipValue[];
}
/** Result of the clock read. */
export interface CipClockResult {
    controller: CipIdentity;
    supported: boolean;
    controller_time?: string;
    host_time: string;
    reason?: string;
}
/** Result of one tag write. */
export interface CipWriteResult {
    tag: string;
    declared_data_type: string;
    actual_data_type?: string;
    previous_value: boolean | number | null;
    requested_value: boolean | number;
    readback: boolean | number | null;
    verified: boolean;
    written_at: string;
}
/** Result of a wall-clock write. */
export interface CipWriteClockResult {
    requested_time: string;
    readback: string;
    verified: boolean;
}
/** One discovered device. */
export interface CipDevice {
    ip_address: string;
    product_name: string;
    revision: string;
    serial_number: string;
    vendor_id: number;
    device_type: number;
    status: number;
}
/** Result of discovery. */
export interface CipDiscoverResult {
    seconds: number;
    devices: CipDevice[];
}
/** Validate a batch-read result. */
export declare function decodeReadResult(value: unknown): CipReadResult;
/** Validate a clock result. */
export declare function decodeClockResult(value: unknown): CipClockResult;
/** Validate a write result. */
export declare function decodeWriteResult(value: unknown): CipWriteResult;
/** Validate a wall-clock write result. */
export declare function decodeWriteClockResult(value: unknown): CipWriteClockResult;
/** Validate a discovery result. */
export declare function decodeDiscoverResult(value: unknown): CipDiscoverResult;
/** Bounds shared with the polling engine. */
export interface TransactionLimits {
    /** Per-request driver timeout, in milliseconds. */
    timeout: number;
    /** Most simultaneous transactions. */
    maxConcurrent: number;
}
/**
 * Run one worker transaction and enforce its deadline.
 *
 * The worker emits exactly one message: `{ ok: true, value }` or
 * `{ ok: false, message }`. Anything else, or a worker that outlives the
 * deadline, fails the call rather than returning a partial answer.
 */
export declare class CipTransactions {
    private readonly workerPath;
    private readonly limits;
    private active;
    private disposed;
    constructor(workerPath: string, limits: TransactionLimits);
    /**
     * Run one operation.
     * @param spec - Worker request, already validated by the caller.
     * @param signal - Optional lifetime, aborted by the calling turn.
     * @param extraMs - Deadline beyond the driver timeout (discovery needs its window).
     * @returns The raw `value` of the worker's reply.
     */
    run(spec: Readonly<Record<string, unknown>>, signal?: AbortSignal, extraMs?: number): Promise<unknown>;
    /** Refuse new work and let running transactions finish. */
    dispose(): Promise<void>;
}

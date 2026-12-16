import { type ProjectSnapshot } from '../session.ts';
import type { LogicSample } from './observations.ts';
/** Deployment limits for SDK-independent controller reads. */
export interface PollingConfig {
    enabled: boolean;
    minIntervalMs: number;
    defaultIntervalMs: number;
    maxTags: number;
    maxSamples: number;
    maxDurationMs: number;
    requestTimeoutMs: number;
    maxConcurrent: number;
    allowedAddresses: readonly string[];
}
/** Explicit scalar operand and its project scope. */
export interface PollTag {
    name: string;
    program?: string;
    data_type: 'BOOL' | 'INT' | 'DINT' | 'REAL';
}
/** Resolved request passed to the isolated driver. */
export interface PollRequest {
    ip: string;
    slot: number;
    tags: PollTag[];
    samples: number;
    interval: number;
    timeout: number;
}
/** Complete sampled sweep; bad values remain gaps. */
export interface PollSample extends LogicSample {
    index: number;
    overrun: boolean;
}
/** Controller identity is observed over CIP, never inferred from an export. */
export interface PollIdentity {
    product_name: string;
    serial_number: number;
    revision: string;
    status: number;
}
/** Validated frames retained or forwarded by the owning host. */
export type PollFrame = {
    type: 'identity';
    controller: PollIdentity;
} | ({
    type: 'sample';
} & PollSample);
/** One worker's lifetime, cancelled only by its owner. */
export interface PollHandle {
    cancel(): void;
    done: Promise<PollFrame[]>;
}
/** One tag's compact view of a polled series. */
export interface TagSeriesSummary {
    readonly tag: string;
    readonly sweeps: number;
    readonly good: number;
    readonly bad: number;
    readonly first: string | number | boolean | null;
    readonly last: string | number | boolean | null;
    readonly min?: number;
    readonly max?: number;
    readonly mean?: number;
    readonly true_sweeps?: number;
}
/**
 * A per-tag compact view of a polled series: range, drift and quality — what a diagnosis
 * reads — without the full sweep list. A 16-tag, 300-sweep poll is tens of kilobytes of
 * frames; a chat should not pay for sweeps it will not read. The full series stays behind
 * the tool's explicit flag.
 */
export declare function summarizeSamples(samples: readonly PollSample[]): TagSeriesSummary[];
/**
 * The one address shape the live read surface accepts: a declared tag, one scalar member
 * path (`Timer.PRE`), or one array element of a scalar array (`F8[39]`, up to three
 * dimensions — the shape the CIP driver's own tag parser splits on). The workers re-check
 * this; keep the two regexes in step.
 */
export declare const POLL_NAME: RegExp;
/** The bracket suffix of one array-element address, when present. */
export declare const ELEMENT_SUFFIX: RegExp;
/** The declared tag name an address hangs off: brackets and member path stripped. */
export declare const baseNameOf: (name: string) => string;
/**
 * Resolve declared scalar tags and bounds before making any network connection.
 * @param project - Fresh export snapshot.
 * @param input - Model arguments.
 * @param config - Resolved deployment limits.
 * @returns Worker request and source-linked operand evidence.
 */
export declare function pollingRequest(project: ProjectSnapshot, input: Readonly<Record<string, unknown>>, config: PollingConfig): {
    request: PollRequest;
    evidence: {
        tag: string;
        scope: string;
        references: import("./analysis.ts").Evidence[];
        reference_completeness: string;
    }[];
};
/** Validate frames crossing the worker boundary. @param value - Worker message. @returns A bounded scalar frame. */
export declare function decodePollFrame(value: unknown): PollFrame;
/** Own isolated connections across chats and await worker exit during disposal. */
export declare class DirectPolling {
    private readonly workerPath;
    readonly config: PollingConfig;
    private readonly active;
    private disposed;
    constructor(workerPath: string, config: PollingConfig);
    /**
     * Start one bounded read window; repeated sweeps reuse its connection.
     * @param request - Validated request.
     * @param onFrame - Synchronous logged-output consumer.
     * @param signal - Optional foreground lifetime.
     * @returns Owned cancellation and quiescent completion.
     */
    start(request: PollRequest, onFrame: (frame: PollFrame) => void, signal?: AbortSignal): PollHandle;
    /** Stop only owned workers and await all exits. @returns Quiescent disposal. */
    dispose(): Promise<void>;
}

/**
 * Validation for one-shot controller transactions.
 *
 * Nothing here opens a socket. Every argument is resolved against the open
 * export first, so a mistyped tag, an alias, an array or a type-mismatched write
 * is refused before the controller is contacted.
 *
 * @module dsh-engineering-l5x/engine/cip-request
 */
import { type ProjectSnapshot } from '../session.ts';
import type { PollingConfig } from './direct-polling.ts';
/** Scalar types this surface can read and write. */
declare const SCALARS: readonly ["BOOL", "INT", "DINT", "REAL"];
type Scalar = (typeof SCALARS)[number];
/** One resolved scalar address. */
export interface ScalarTag {
    name: string;
    program?: string;
    data_type: Scalar;
    alias_for?: string;
}
/**
 * Resolve the controller address and slot both read and write share.
 * @param input - Tool arguments.
 * @param config - Resolved deployment limits.
 * @returns The validated target.
 */
export declare function controllerTarget(input: Readonly<Record<string, unknown>>, config: PollingConfig): {
    ip: string;
    slot: number;
    timeout: number;
};
/**
 * Resolve declared scalar tags for a batch read, then bound the batch.
 * @param project - Fresh export snapshot.
 * @param input - Tool arguments carrying `tags`.
 * @param config - Resolved deployment limits.
 * @param maxBatch - Largest accepted batch.
 * @returns Worker request and operand evidence.
 */
export declare function batchReadRequest(project: ProjectSnapshot, input: Readonly<Record<string, unknown>>, config: PollingConfig, maxBatch: number): {
    request: {
        tags: ScalarTag[];
        ip: string;
        slot: number;
        timeout: number;
        op: string;
    };
    evidence: {
        tag: string;
        scope: string;
        references: import("./analysis.ts").Evidence[];
        reference_completeness: string;
    }[];
};
/**
 * Resolve one writable scalar and check the value against its declared type.
 * @param project - Fresh export snapshot.
 * @param input - Tool arguments carrying `name`, optional `program`, and `value`.
 * @param config - Resolved deployment limits.
 * @returns The validated worker request.
 */
export declare function writableTagRequest(project: ProjectSnapshot, input: Readonly<Record<string, unknown>>, config: PollingConfig): {
    request: {
        tag: ScalarTag;
        value: number | boolean;
        ip: string;
        slot: number;
        timeout: number;
        op: string;
    };
};
/**
 * Bound a discovery window.
 * @param input - Tool arguments carrying optional `duration_seconds`.
 * @param config - Resolved deployment limits.
 * @returns Worker request with the window in milliseconds.
 */
export declare function discoverRequest(input: Readonly<Record<string, unknown>>, config: PollingConfig): {
    request: {
        op: string;
        duration: number;
        timeout: number;
    };
};
export {};

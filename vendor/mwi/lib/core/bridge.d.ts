/**
 * The typed boundary to the 32-bit COM bridge.
 *
 * The bridge is implementation: it owns the PowerShell process and the vendor
 * automation components, while the tools speak this request/response contract.
 * Phase 0 defines the contract; the PowerShell transport lands with the session
 * row.
 *
 * @module dsh-engineering-mwi/core/bridge
 */
/** One operation the bridge understands. */
export interface BridgeRequest {
    /** Operation name, for example `ide-status` or `pou-read`. */
    readonly operation: string;
    /** Operation arguments; the bridge validates them. */
    readonly arguments: Readonly<Record<string, unknown>>;
}
/** The bridge's answer. */
export interface BridgeResponse {
    /** Whether the operation completed. */
    readonly ok: boolean;
    /** Operation result when `ok` is true. */
    readonly result?: unknown;
    /** Failure when `ok` is false. */
    readonly error?: {
        readonly code: string;
        readonly message: string;
        readonly details?: string;
    };
}
/** The process boundary the client is built over. */
export interface BridgeTransport {
    /**
     * Send one request and read one response.
     *
     * @param request - Operation and arguments.
     * @param timeoutMs - Hard operation budget.
     * @param signal - Cancellation owned by the caller.
     * @returns The bridge's answer.
     */
    send(request: BridgeRequest, timeoutMs: number, signal?: AbortSignal): Promise<BridgeResponse>;
}
/** Default operation budget; IDE compile operations are allowed to override it. */
export declare const DEFAULT_TIMEOUT_MS = 120000;
/** The typed client the tools call. */
export declare class Bridge {
    private readonly transport;
    private readonly timeoutMs;
    /**
     * @param transport - Process boundary that speaks to the PowerShell bridge.
     * @param timeoutMs - Default operation budget.
     */
    constructor(transport: BridgeTransport, timeoutMs?: number);
    /**
     * Run one bridge operation.
     *
     * @param operation - Operation name.
     * @param args - Operation arguments.
     * @param timeoutMs - Operation budget; defaults to the client budget.
     * @param signal - Cancellation owned by the caller.
     * @returns The operation result.
     * @throws MwiError when the operation fails or the bridge refuses it.
     */
    run(operation: string, args?: Readonly<Record<string, unknown>>, timeoutMs?: number, signal?: AbortSignal): Promise<unknown>;
}
/**
 * Refuse on a host that cannot run the MotionWorks IDE.
 *
 * @param platform - Host platform; defaults to the running process.
 */
export declare function assertSupportedPlatform(platform?: NodeJS.Platform): void;

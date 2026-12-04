/**
 * The PowerShell transport for the MotionWorks COM bridge.
 *
 * The bridge is a 32-bit PowerShell process that polls a request file and writes
 * one response file. Files, not stdio: a confined harness cannot open named
 * pipes, and `Mwt.exe` is a 32-bit LocalServer32 that a 64-bit client cannot
 * instantiate at all.
 *
 * This client owns the mailbox, serializes requests, starts the bridge once and
 * maps the bridge's answer onto the typed bridge contract.
 *
 * @module dsh-engineering-mwi/core/ps-bridge
 */
import type { BridgeRequest, BridgeResponse, BridgeTransport } from './bridge.ts';
/** Where the bridge lives and which workspace it may act on. */
export interface PowerShellBridgeOptions {
    /** Directory containing `start_bridge.cmd` and `mw_bridge.ps1`. */
    readonly bridgeDir: string;
    /** Absolute workspace the bridge may touch. */
    readonly workspace: string;
    /** The only stage root the bridge accepts: `<workspace>/.motionworks/stage`. */
    readonly stageRoot: string;
    /** Mailbox directory; defaults to a private temp directory. */
    readonly ipcDir?: string;
    /** Startup budget before the bridge must answer. Defaults to 12 s. */
    readonly startupMs?: number;
}
/**
 * A serialized client over the file mailbox, matching the legacy bridge protocol.
 */
export declare class PowerShellBridgeTransport implements BridgeTransport {
    private readonly options;
    private readonly ipcDir;
    private readonly requestPath;
    private readonly responsePath;
    private readonly startupMs;
    private spawned;
    private queue;
    /**
     * @param options - Bridge location and workspace authorization.
     */
    constructor(options: PowerShellBridgeOptions);
    /** The mailbox this client owns; exposed for diagnostics. */
    get mailbox(): string;
    /**
     * Send one request and wait for its response.
     *
     * @param request - Operation and arguments.
     * @param timeoutMs - Hard operation budget.
     * @param signal - Cancellation owned by the caller.
     * @returns The bridge's answer.
     */
    send(request: BridgeRequest, timeoutMs: number, signal?: AbortSignal): Promise<BridgeResponse>;
    /** Run one request after the previous one settled. */
    private exchange;
    /** Read the current response file, ignoring partial or malformed writes. */
    private readResponse;
    /** Map a bridge refusal to a stable code the model can act on. */
    private codeOf;
    /** Start the 32-bit bridge once per client. */
    private spawnBridge;
}

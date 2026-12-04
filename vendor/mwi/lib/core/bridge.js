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
import { MwiError } from "./errors.js";
/** Default operation budget; IDE compile operations are allowed to override it. */
export const DEFAULT_TIMEOUT_MS = 120_000;
/** The typed client the tools call. */
export class Bridge {
    transport;
    timeoutMs;
    /**
     * @param transport - Process boundary that speaks to the PowerShell bridge.
     * @param timeoutMs - Default operation budget.
     */
    constructor(transport, timeoutMs = DEFAULT_TIMEOUT_MS) {
        this.transport = transport;
        this.timeoutMs = timeoutMs;
    }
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
    async run(operation, args = {}, timeoutMs = this.timeoutMs, signal) {
        const response = await this.transport.send({ operation, arguments: args }, timeoutMs, signal);
        if (!response.ok) {
            throw new MwiError(response.error?.code ?? 'BRIDGE_FAILED', response.error?.message ?? `The MotionWorks bridge refused ${operation}.`, 'Call mw_ide_status, resolve any modal dialog, then retry. If it repeats, restart the IDE and the bridge.');
        }
        return response.result;
    }
}
/**
 * Refuse on a host that cannot run the MotionWorks IDE.
 *
 * @param platform - Host platform; defaults to the running process.
 */
export function assertSupportedPlatform(platform = process.platform) {
    if (platform !== 'win32') {
        throw new MwiError('PLATFORM_UNSUPPORTED', `MotionWorks IEC 3 Pro is a Windows application; this host is ${platform}.`, 'Enable the MotionWorks rows only on a Windows host with the IDE installed.');
    }
}

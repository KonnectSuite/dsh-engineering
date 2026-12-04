/**
 * The `mwi-verify` entry: compile, diagnostics and verification.
 *
 * @module dsh-engineering-mwi/verify
 */
import { verifyTools } from "./tools/verify.js";
/** Plugin name in a composition. */
export const name = 'mwi-verify';
/** Services this plugin cannot register without. */
export const inject = ['tools'];
/**
 * Register the verify tools.
 *
 * @param ctx - Plugin context with the tool registry.
 */
export function apply(ctx) {
    if (process.platform !== 'win32') {
        try {
            ctx.logger?.info?.(`mwi-verify: skipped because this host is ${process.platform}; MotionWorks IEC requires Windows.`);
        }
        catch {
            // A logger that refuses must not turn an unsupported host into a crash.
        }
        return;
    }
    for (const definition of verifyTools())
        ctx.tools.register(definition);
}
export { verifyTools } from "./tools/verify.js";

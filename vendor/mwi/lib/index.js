/**
 * The `mwi-session` entry: project discovery and IDE lifecycle.
 *
 * The row registers on Windows only; the IDE is a Windows application and the
 * bridge cannot exist elsewhere.
 *
 * @module dsh-engineering-mwi
 */
import { sessionTools } from "./tools/session.js";
/** Plugin name in a composition. */
export const name = 'mwi-session';
/** Services this plugin cannot register without. */
export const inject = ['tools'];
/**
 * Register the session tools.
 *
 * @param ctx - Plugin context with the tool registry.
 */
export function apply(ctx) {
    if (process.platform !== 'win32') {
        try {
            ctx.logger?.info?.(`mwi-session: skipped because this host is ${process.platform}; MotionWorks IEC requires Windows.`);
        }
        catch {
            // A logger that refuses must not turn an unsupported host into a crash.
        }
        return;
    }
    for (const definition of sessionTools())
        ctx.tools.register(definition);
}
export { sessionTools } from "./tools/session.js";
export { PowerShellSessionRuntime, runtimeFor } from "./session/service.js";
export { MWI_KNOWN_VERSIONS, MWI_LATEST_KNOWN_VERSION, MWI_PRODUCT, MWI_VERSION_LINE, MWI_VERSION_TABLE, MwiEngineHost, MwiHostAdapter, createStubEngine, mwiProbeStub, normalizeMwiVersion, probeMwiHost, } from "./core/host.js";
export { HELP_TREE_ENV, HELP_TREE_FORMAT, helpTreeRootFromEnv, probeHelpTree, readHelpTopic, searchHelpTopics, writeHelpTree, } from "./read/help-tree.js";
export { GET_KINDS, LIST_KINDS, ReadService } from "./read/service.js";
export { readTools } from "./tools/read.js";
export { verifyTools } from "./tools/verify.js";

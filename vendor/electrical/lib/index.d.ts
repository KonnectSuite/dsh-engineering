/**
 * The Electrical Designer row.
 *
 * One row, twenty-one tools and five skills. It drives a running OpenCAD Studio
 * through the editor's own MCP server and the OpenCadElectrical plugin; it
 * never installs or bundles the editor, and it never promises a feature the
 * live probe cannot see.
 *
 * @module dsh-engineering-electrical
 */
import type { PluginContext } from './core/tool.ts';
/** The row name the bundle mounts. */
export declare const name = "engineering-electrical";
/** The host services the row injects. */
export declare const inject: readonly ["tools"];
/** Per-tool switches, so an operator can narrow the row without editing it. */
export interface Config {
    /** Absolute path to OpenCADStudio.exe; empty means discover. */
    exe?: string;
    /** Extra arguments to the editor; `--mcp` by default. */
    args?: string[];
    /** Project folder managed mode confines file writes to. Empty disables it. */
    workFolder?: string;
    /** Force managed mode on/off (default on when a work folder is set). */
    managed?: boolean;
    /** Per-request MCP timeout in milliseconds. */
    timeoutMs?: number;
    /** Let the first call start the editor's MCP server (default true). */
    allowLaunch?: boolean;
    /** Mount the eight CAD tools (default true). */
    cad?: boolean;
    /** Mount the electrical tools (default true). */
    electrical?: boolean;
    /** Name one skill to register alone; omitted registers all five. */
    skill?: string;
}
/** Mount the row: register the tools the config keeps, then the skills. */
export declare function apply(ctx: PluginContext, config?: Config): void;
export { allTools, electricalTools, cadTools } from './tools/index.ts';
export { SKILL, SKILLS } from './skill.ts';
export { discoverEditor, McpClient, withEditor } from './mcp.ts';
export { compareVersions, drift, FEATURES, featureState, SNAPSHOT } from './contract.ts';
export { profileDrawing, inferProfile } from './profile.ts';

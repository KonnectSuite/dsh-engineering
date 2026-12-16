/**
 * The dependency board: one manifest of what this machine needs for the
 * bundle's tools to work, one report that both the `engineering_dependencies`
 * tool and the resources row's settings board read, and the install actions
 * behind the board's buttons.
 *
 * Why this lives in the resources row: the board is cross-product, the slot
 * that renders a row's settings is keyed by a declared row, and the resources
 * component's admission gate already spans every product skill — so a plant
 * session that loaded any one product skill could see this tool without a new
 * row, a new namespace or a new activation entry. The Optix row keeps its own
 * Toolchain panel; the overlap on dotnet, Tesseract and the companion service
 * is deliberate — same bundled installers, same state, one cross-product view.
 *
 * The probes are deliberately triage-grade: path and command lookups that
 * answer "is it here at all", with the detail naming what was found and the
 * per-product status tool to call for depth (`l5x_studio_sdk_status`,
 * `ftview_studio_status`, `ecad_status`, the Optix Toolchain panel). The board
 * never disagrees with a refusal because it installs through the same bundled
 * scripts the Optix Toolchain uses, and a licensed product is never installed
 * from here — a guided row says so instead of offering a button that cannot
 * work.
 *
 * The package stays on node built-ins: the installers are the Optix payload's
 * own PowerShell scripts, resolved by relative path in both trees (packages/
 * and vendor/), so this module imports nothing from a sibling package.
 *
 * @module dsh-engineering-resources/dependencies
 */
/** The one host route the resources row's settings board reads and posts to. */
export declare const DEPENDENCIES_ROUTE = "/engineering/dependencies";
/** The states a dependency can be in. The board shows the word, never colour alone. */
export type NeedState = 'ready' | 'missing' | 'not_installed' | 'stopped' | 'bundle_native' | 'manual';
/** One row of the board, with the fields the settings page renders and the tool returns. */
export interface NeedRow {
    id: string;
    product: string;
    title: string;
    required: boolean;
    /** Status-only rows (informational) never demand an install. */
    info: boolean;
    state: NeedState;
    version: string;
    /** Which tools this dependency unblocks, in plain words. */
    enables: string;
    /** Whether a button can install it: `winget`, this bundle's `script`, or `none`. */
    installable: boolean;
    method: string;
    uninstallable: boolean;
    action: string;
    command: string;
    caveat: string;
    detail: string;
    /** What a person does for a licensed piece — guidance text, never an installer. */
    guidance: string;
}
/** A capability that works on this machine with nothing installed. */
export interface CapabilityRow {
    title: string;
    enables: string;
    note: string;
}
/** One product's section of the board. */
export interface GroupRow {
    product: string;
    title: string;
    needs: NeedRow[];
}
/** The whole board: grouped dependencies, the native capabilities, and the verdict. */
export interface BoardReport {
    environment: Record<string, string>;
    groups: GroupRow[];
    capabilities: CapabilityRow[];
    ready: boolean;
    missing_required: string[];
    missing_optional: string[];
    next: string;
}
/** A probe's answer. */
interface ProbeResult {
    state: NeedState;
    version?: string;
    detail?: string;
}
/** The manifest entry: what the board knows about one dependency. */
interface NeedSpec {
    id: string;
    product: string;
    title: string;
    required: boolean;
    info?: boolean;
    enables: string;
    guidance: string;
    probe: () => Promise<ProbeResult> | ProbeResult;
    /** winget package id, when one exists and winget is the preferred path. */
    wingetId?: string;
    /** Bundled installer file name under the Optix toolchain scripts. */
    script?: string;
    uninstallable?: boolean;
    order: number;
}
/**
 * Whether an executable is reachable the way a spawned child would find it.
 *
 * Mirrors the Optix toolchain's probe, including the winget alias under the
 * per-user WindowsApps folder that a scrubbed environment may not name.
 * @param name - Executable name without an extension.
 * @param env - Environment to search.
 * @returns The absolute path, or an empty string.
 */
export declare function commandOnPath(name: string, env?: NodeJS.ProcessEnv): string;
/**
 * The manifest: every dependency the bundle's tools declare, grouped by the
 * product that needs it. `enables` names the tools in plain words; `guidance`
 * is what a person does for a licensed piece.
 */
export declare const MANIFEST: readonly NeedSpec[];
/** The capabilities that work on this machine with nothing installed. */
export declare const CAPABILITIES: readonly CapabilityRow[];
/**
 * Read the whole board: every manifest entry probed, grouped by product, with
 * the native capabilities and the verdict.
 *
 * `probe` exists so the tests can answer without touching this machine; the
 * real probes are the lookups above, so the board cannot disagree with what an
 * install would find.
 * @param options - `{ signal, probe }`, where probe maps id to a stub.
 * @returns The grouped report.
 */
export declare function dependenciesReport(options?: {
    signal?: AbortSignal;
    probe?: Record<string, () => Promise<ProbeResult> | ProbeResult>;
}): Promise<BoardReport>;
/** The result of one install/uninstall action. */
export interface ActionResult {
    ok: boolean;
    need: string;
    action: string;
    state: string;
    method: string;
    command: string;
    output_tail: string;
    caveat: string;
    next: string;
}
/**
 * Run one board action: install or uninstall a dependency, or refuse honestly.
 *
 * A licensed piece is never installed from here — the answer is the guidance
 * text and the state `manual`. A bundled installer runs the same script the
 * Optix Toolchain runs, so the two surfaces cannot drift.
 * @param need - The dependency id.
 * @param action - `install` or `uninstall`.
 * @param options - `{ signal }`.
 * @returns The action result.
 */
export declare function dependenciesAction(need: string, action: string, options?: {
    signal?: AbortSignal;
}): Promise<ActionResult>;
/**
 * The `engineering_dependencies` tool definition.
 *
 * One operation, two callers: this tool and the resources row's settings board
 * read the same report and run the same actions, so neither can disagree with
 * the other.
 * @returns The tool definition.
 */
export declare function dependenciesTool(): {
    name: string;
    description: string;
    parameters: {
        type: string;
        properties: {
            action: {
                type: string;
                enum: string[];
                description: string;
            };
            need: {
                type: string;
                description: string;
            };
        };
        additionalProperties: boolean;
        required: never[];
    };
    output: {
        schema: {
            type: string;
            additionalProperties: boolean;
        };
        render: (_args: unknown, value: unknown) => Array<{
            type: "text";
            text: string;
        }>;
    };
    presentCall: () => {
        card: string;
        title: string;
        kind: "read";
    };
    execute(args?: Readonly<Record<string, unknown>>, exec?: {
        signal?: AbortSignal;
    }): Promise<unknown>;
};
/**
 * Mount the settings board's host route.
 *
 * GET returns the report and a single-use token; POST needs that token and is
 * same-origin only. A host without a web server leaves the board to answer
 * "call engineering_dependencies instead", exactly like the Optix panel.
 * @param ctx - The row's context (gated or plain).
 * @param options - `{ signal }`.
 */
export declare function mountDependenciesRoutes(ctx: {
    inject?: (names: string[], callback: (scope: unknown) => unknown) => unknown;
}, options?: {
    signal?: AbortSignal;
}): void;
export {};

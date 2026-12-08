/**
 * What this row expects of the editor and the plugin, and how it notices drift.
 *
 * The plugin ships daily. Behaviour is therefore never chosen by a version
 * string: a feature is available when the live probe says the plugin is at or
 * above its floor and the host exposes the tools it needs. The snapshot below
 * exists to *describe* the pair this row was written against, to classify what
 * changed, and to give `ecad_status` something truthful to compare.
 *
 * @module dsh-engineering-electrical/contract
 */
/**
 * The pair this row was authored against.
 *
 * The plugin is pinned by TAG, not by branch: `main` lagged the newest tag by
 * two minor releases when this snapshot was taken, so the tag and its commit
 * are the only stable reference. `tested` lists every tag whose surface this
 * row has actually been checked against.
 */
export declare const SNAPSHOT: {
    readonly plugin: "0.11.0";
    readonly pluginTag: "v0.11.0";
    readonly pluginCommit: "3f96e348dff2868936d21d7900d939b68620d4db";
    readonly host: "2026.49";
    readonly hostApi: 46;
    readonly hostCommit: "e71c5e253321a2f7d36e971672cb2a57b26a0ee5";
    readonly captured: "2026-12-08";
};
/** Every plugin tag this row's surface was checked against, oldest first. */
export declare const TESTED_VERSIONS: readonly ["0.9.0", "0.10.0", "0.10.1", "0.11.0"];
/** The module classes shipped in `content/modules` at the pinned tag. */
export declare const MODULE_CLASSES: readonly [{
    readonly id: "PLC_DI16";
    readonly positions: 32;
    readonly note: "16-channel PLC input card, 32 terminals.";
}, {
    readonly id: "VFD_6P";
    readonly positions: 6;
    readonly note: "Drive power section, six positions.";
}];
/** The drawing templates shipped in `content/templates` at the pinned tag. */
export declare const TEMPLATES: readonly ["FC-ANSI-A", "FC-ANSI-A-portrait", "FC-ANSI-B", "FC-ANSI-B-portrait", "FC-ANSI-C", "FC-ANSI-D", "FC-ISO-A3", "FC-ISO-A4"];
/** The host MCP tools the row relies on. */
export declare const HOST_TOOLS: readonly ["ocs_sessions", "ocs_read", "ocs_execute", "ocs_capture", "ocs_inspect", "ocs_query", "ocs_find_text", "ocs_run", "ocs_new", "ocs_open", "ocs_save", "ocs_save_verified", "ocs_select", "ocs_cancel", "ocs_undo", "ocs_redo", "ocs_audit", "ocs_commands", "ocs_measure", "ocs_render"];
/** The plugin tools the row prefers when they exist. */
export declare const PLUGIN_TOOLS: readonly ["insert_symbol", "wire_tag"];
/** The plugin commands the row can build. */
export declare const OCE_COMMANDS: readonly ["ECAD_ABOUT", "ECAD_SYMS", "ECAD_CIRCUIT", "ECAD_CIRCUIT_SAVE", "ECAD_AT", "ECAD_INSERT", "ECAD_INSERT_MULTI", "ECAD_TERMINAL", "ECAD_TERMINAL_AT", "ECAD_WIRE", "ECAD_WIRE_DRAW", "ECAD_WIRE_NEAREST", "ECAD_WIRE_TAG", "ECAD_WIRE_NUM", "ECAD_RATE", "ECAD_ASSOC", "ECAD_RECOMPUTE", "ECAD_EDIT_PICK", "ECAD_EDIT_COMP", "ECAD_DEV_TAG", "ECAD_PLACE", "ECAD_MODULE", "ECAD_SELPROBE", "ECAD_PROJ", "ECAD_REPORT", "ECAD_REPORT_TERM", "ECAD_REPORT_WIRE", "ECAD_REPORT_CSV", "ECAD_SB_NEW", "ECAD_SB_LINE", "ECAD_SB_TERM", "ECAD_SB_CHECK", "ECAD_SB_SAVE", "ECAD_SB_HARVEST", "ECAD_SB_CANCEL", "ECAD_SB_CIRCLE", "ECAD_LIST", "ECAD_FAMILY", "ECAD_SYMBOLS"];
/** Commands the manifest may expose that this row deliberately does not build. */
export declare const UNCLAIMED_COMMANDS: readonly ["ECAD_PLACE", "ECAD_SELPROBE", "ECAD_FAMILY", "ECAD_SYMBOLS", "ECAD_SB_NEW", "ECAD_SB_LINE", "ECAD_SB_TERM", "ECAD_SB_CHECK", "ECAD_SB_SAVE", "ECAD_SB_CANCEL"];
/** One feature the skills promise, with the plugin floor that can keep it. */
export interface Feature {
    readonly label: string;
    /** Lowest plugin version that implements it. */
    readonly minPlugin: string;
    /** Lowest host API that implements it, when the host, not the plugin, gates it. */
    readonly minHostApi?: number;
    /** Commands that must appear in the live manifest before the feature is used. */
    readonly commands?: readonly string[];
    /** Plugin AI tools that must appear in `read op:"plugins"` before it is used. */
    readonly pluginTools?: readonly string[];
    /** Why the floor exists, in the plugin's own terms. */
    readonly note: string;
}
/** The feature gates this row applies. */
export declare const FEATURES: Readonly<Record<string, Feature>>;
/** One drift finding. */
export interface DriftFinding {
    readonly kind: 'missing' | 'unexpected' | 'changed';
    readonly subject: string;
    readonly message: string;
    readonly fix: string;
}
/** What the live probe learned, in the shape the contract compares. */
export interface LiveState {
    readonly pluginId?: string;
    readonly pluginVersion?: string;
    readonly hostVersion?: string;
    readonly hostApi?: number;
    readonly pluginTools?: readonly string[];
    readonly commands?: readonly string[];
    readonly hostTools?: readonly string[];
}
/** Split a dotted version into comparable numbers. */
export declare function parseVersion(version: string | undefined): number[] | undefined;
/** Compare two dotted versions: negative when `a` is older. */
export declare function compareVersions(a: string, b: string): number;
/** The state of one feature against the live pair. */
export interface FeatureState {
    readonly feature: string;
    readonly label: string;
    readonly available: boolean;
    readonly reason: string;
}
/**
 * Decide whether one feature is available.
 *
 * An unknown plugin version is not a licence to guess: the feature is refused
 * with the version that would unlock it. A host API below the floor is refused
 * separately, so a 2026.48 host with a 0.9.0 build is reported as the mismatch
 * it is.
 */
export declare function featureState(feature: string, live: LiveState): FeatureState;
/**
 * Classify what differs between the snapshot and the live pair.
 *
 * Findings never block the row by themselves; they tell the model which
 * promises to soften and which surprises to report. A feature gate is the only
 * thing that refuses work.
 */
export declare function drift(live: LiveState): DriftFinding[];
/** One line for the status summary. */
export declare function describePair(live: LiveState): string;

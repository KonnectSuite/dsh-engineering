/**
 * The guidance half of the L5X port.
 *
 * `src/index.ts` registers the read tools; this module registers the
 * `rockwell-l5x` skill that tells a model how to use them. They are separate
 * loader entries, so a profile can run the tools without the guidance or the
 * guidance without the tools.
 *
 * @module dsh-engineering-l5x/skill
 */
/** Plugin name in a composition. */
export declare const name = "l5x-skill";
/** Services this plugin cannot register without. */
export declare const inject: readonly ["skills"];
/** The plugin context this module needs. */
export interface SkillContext {
    get(name: string): unknown;
}
/** Registration metadata, kept here so a test can assert it without the file. */
export declare const SKILL: {
    readonly name: "rockwell-l5x";
    readonly description: "Read and review Studio 5000 L5X exports: open a project, list and read components, find references, trace dependencies, resolve addresses, map bit usage, run checks, and compare exports.";
    readonly whenToUse: "Use when the user asks about a Studio 5000 L5X export, Logix tags, routines, UDTs, AOIs, I/O modules, references, dependency tracing, checks, or comparison between exports.";
};
/**
 * Register the Rockwell L5X skill.
 *
 * @param ctx - Plugin context whose skill registry receives the registration.
 */
export declare function apply(ctx: SkillContext): void;

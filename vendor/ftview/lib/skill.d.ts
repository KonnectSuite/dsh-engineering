/**
 * The guidance half of the FTView port.
 *
 * Registers the `factorytalk-view` skill from SKILL.md. It is a separate loader
 * entry, so a profile can run the tools without the guidance or the guidance
 * without the tools.
 *
 * @module dsh-engineering-ftview/skill
 */
/** Plugin name in a composition. */
export declare const name = "ftview-read-skill";
/** Services this plugin cannot register without. */
export declare const inject: readonly ["skills"];
/** The plugin context this module needs. */
export interface SkillContext {
    get(name: string): unknown;
}
/** Registration metadata, kept here so a test can assert it without the file. */
export declare const SKILL: {
    readonly name: "factorytalk-view";
    readonly description: "Design and support FactoryTalk View ME and PanelView Plus applications from documented text exports: displays, HMI tags, structural checks and export comparison.";
    readonly whenToUse: "Use when the user asks about FactoryTalk View ME, PanelView Plus, ME display exports, HMI tags, or comparing ME exports. Route FactoryTalk View SE and Optix to their own surfaces.";
};
/**
 * Register the FactoryTalk View skill.
 *
 * @param ctx - Plugin context whose skill registry receives the registration.
 */
export declare function apply(ctx: SkillContext): void;

/**
 * The guidance half of the MotionWorks IEC redesign.
 *
 * The tools land in the row entries; this module registers the
 * `motionworks-iec` skill that tells a model how to use them. It is a separate
 * loader entry, so a profile can run the tools without the guidance or the
 * guidance without the tools.
 *
 * @module dsh-engineering-mwi/skill
 */
/** Plugin name in a composition. */
export declare const name = "mwi-skill";
/** Services this plugin cannot register without. */
export declare const inject: readonly ["skills"];
/** The plugin context this module needs. */
export interface SkillContext {
    get(name: string): unknown;
    logger?: {
        info?(message: string): void;
    };
}
/** Registration metadata, kept here so a test can assert it without the file. */
export declare const SKILL: {
    readonly name: "motionworks-iec";
    readonly description: "Operate a running Yaskawa MotionWorks IEC 3 Pro IDE on the real project files — find and open a workspace project (one verified backup first), read the live object model and POU code, edit declarations and code, compile, read diagnostics, and verify the change.";
    readonly whenToUse: "The user has MotionWorks IEC 3 Pro open or asks for work in it — a build or compile verdict, the live project model, reading or changing POU code, variable declarations, tasks, or the IDE error list. Also use when a MotionWorks project is mentioned: find which project is in the workspace before answering. For a question about a project outside the workspace, say it cannot be opened.";
};
/**
 * Register the MotionWorks IEC skill.
 *
 * The IDE is a Windows application, so a host elsewhere skips registration
 * instead of offering guidance no tool can follow.
 *
 * @param ctx - Plugin context whose skill registry receives the registration.
 */
export declare function apply(ctx: SkillContext): void;

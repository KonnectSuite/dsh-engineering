/**
 * The guidance half of the Electrical Designer row: five skills.
 *
 * The tools land through the row entry; this module registers the skills that
 * tell a model how to use them. It is a separate loader entry, so a profile can
 * run the tools without the guidance or the guidance without the tools.
 *
 * @module dsh-engineering-electrical/skill
 */
/** Plugin name in a composition. */
export declare const name = "electrical-skill";
/** Services this plugin cannot register without. */
export declare const inject: readonly ["skills"];
/** One registered skill. */
export interface SkillSpec {
    readonly name: string;
    readonly description: string;
    readonly whenToUse: string;
    readonly file: string;
}
/** The primary skill, named in components.json. */
export declare const SKILL: {
    name: string;
    description: string;
    whenToUse: string;
    file: string;
};
/** The five skills, with the metadata the catalog shows. */
export declare const SKILLS: readonly SkillSpec[];
/** The plugin context this module needs. */
export interface SkillContext {
    get(name: string): unknown;
    logger?: {
        info?(message: string): void;
    };
}
/** Read one skill body, stripping the frontmatter. */
export declare function bodyOf(spec: SkillSpec): {
    content: string;
    path: string;
};
/**
 * Register the skills. The editor is a Windows application, so a host elsewhere
 * skips registration instead of offering guidance no tool can follow.
 */
export declare function apply(ctx: SkillContext, only?: string): void;

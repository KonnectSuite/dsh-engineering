/**
 * The rslogix-5 skill, mounted as its own plugin.
 *
 * It tells a model to read PLC-5 projects headlessly and read-only, to
 * separate what the project records from what only an online read or the
 * physical racks can answer, and to never claim a card part number the file
 * does not carry.
 *
 * @module dsh-engineering-plc5/skill
 */
/** Plugin name in a composition. */
export declare const name = "engineering-plc5-skill";
/** The host must offer the skills service before this plugin activates. */
export declare const inject: string[];
/** The skill metadata. */
export declare const SKILL: {
    name: string;
    description: string;
    whenToUse: string;
};
/** The skill file, in the built package or the source tree. */
export declare function skillPath(): string | undefined;
/** Strip the YAML frontmatter; the body is what the host injects. */
export declare function skillBody(raw: string): string;
/** The registration shape the skills service accepts. */
interface SkillRegistry {
    register(definition: unknown): void;
}
/**
 * Register the skill with the host's skills service.
 *
 * @param skills - the skills service from the composition.
 */
export declare function registerSkill(skills: SkillRegistry): void;
/** The plugin context this row needs. */
interface SkillContext {
    get?(service: string): unknown;
    logger?: {
        warn?(message: string): void;
    };
}
/**
 * Mount the skill when the composition already offers the skills service.
 *
 * @param ctx - plugin context.
 */
export declare function apply(ctx: SkillContext): void;
export {};

/**
 * The engineering-standards skill, mounted as its own plugin.
 *
 * The first version registered the skill inside the resources row's `apply`,
 * which meant it ran only if the skills service already existed at that moment.
 * The resources row mounts before the Optix row, and the skill silently
 * disappeared from the catalog when the service was not up yet. Declaring
 * `inject: ['skills']` lets the host activate this plugin when the service
 * exists, exactly like the product skill plugins.
 *
 * @module dsh-engineering-resources/skill
 */
/** Plugin name in a composition. */
export declare const name = "engineering-resources-skill";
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
/** The skill body, with any front matter removed. */
export declare function skillContent(path: string): string;
/**
 * Register the skill in one skills service.
 *
 * @param service - The host's skills service.
 * @returns True when it was registered; false when the file is missing.
 */
export declare function registerSkill(service: {
    register?(definition: unknown): void;
}): boolean;
/**
 * Activate the skill plugin.
 *
 * @param ctx - Plugin context, with the skills service present by injection.
 */
export declare function apply(ctx: {
    get?: (name: string) => unknown;
    logger?: {
        warn?(message: string): void;
    };
}): void;

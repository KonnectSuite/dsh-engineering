/**
 * The engineering resources row: a local standards corpus, a house-style profile
 * and the `engineering-standards` skill that tells a model to read both before
 * authoring.
 *
 * The corpus is generated data (`index.json`, `SOURCE.json`) over authored
 * Markdown; the profile is produced by whichever product package has a project
 * open. This entry wires them to the tool registry and mounts the skill as a
 * sub-plugin that waits for the skills service, so row order cannot drop it.
 *
 * @module dsh-engineering-resources
 */
import type { StyleProfile } from './profile.ts';
/** Plugin name in a composition. */
export declare const name = "engineering-resources";
/** The tools need the registry; the skill is a sub-plugin with its own injection. */
export declare const inject: string[];
/** The service name a generation tool can inject to read a profile by handle. */
export declare const PROFILES_SERVICE = "engineeringProfiles";
/** Configuration for the row. */
export interface Config {
    /** Whether the reference and profile tools are registered. Defaults to true. */
    reference?: boolean;
}
/** The service exposed to other rows. */
export interface ProfilesService {
    /** The profile for one handle, when it is still in memory. */
    get(id: string): StyleProfile | undefined;
}
/** The plugin context shape this row needs. */
interface RowContext {
    tools: {
        register(definition: unknown): void;
    };
    get?: (name: string) => unknown;
    provide?: (name: string, value: unknown) => void;
    plugin?: (plugin: unknown) => void;
    /** The dependency board's route waits for the host's web server through it. */
    inject?: (names: string[], callback: (scope: unknown) => unknown) => unknown;
    logger?: {
        warn?(message: string): void;
        error?(message: string): void;
    };
}
/**
 * Register the resource tools, the dependency board's tool and route, and mount
 * the standards skill.
 *
 * @param ctx - Plugin context with the tool registry and optional services.
 * @param config - Row configuration.
 */
export declare function apply(ctx: RowContext, config?: Config): void;
export { getProfile } from './store.ts';
export { validateProfile, profileId } from './profile.ts';
export type { StyleProfile } from './profile.ts';
export { resourceTools, referenceTool, profileTool } from './tools.ts';
export { SKILL } from './skill.ts';
export { dependenciesReport, dependenciesAction, dependenciesTool, mountDependenciesRoutes, commandOnPath, MANIFEST, CAPABILITIES, DEPENDENCIES_ROUTE, } from './dependencies.ts';
export type { NeedRow, CapabilityRow, GroupRow, BoardReport, ActionResult, NeedState } from './dependencies.ts';

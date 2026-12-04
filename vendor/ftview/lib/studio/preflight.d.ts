/**
 * Preflight and handoff for a manual FactoryTalk View Studio import.
 *
 * This entry never runs a vendor utility. Preflight reports what a Studio
 * import would touch and which prerequisites are missing; handoff returns the
 * ordered manual steps. Automation through `SEAddComponent.exe` is deliberately
 * absent until it can be validated in a licensed environment.
 *
 * @module dsh-engineering-ftview/studio/preflight
 */
import type { Application } from '../model.ts';
import type { StudioDiscovery } from './discover.ts';
/** The result of checking one change set for Studio. */
export interface StudioCheck {
    readonly changed: readonly string[];
    readonly blockers: readonly string[];
    readonly warnings: readonly string[];
    readonly ready: boolean;
    readonly utility_available: boolean;
}
/** One manual step. */
export interface HandoffStep {
    readonly step: number;
    readonly action: string;
    readonly files?: readonly string[];
}
/** The manual plan. */
export interface HandoffPlan {
    readonly application: string;
    readonly changed: readonly string[];
    readonly steps: readonly HandoffStep[];
    readonly utility_available: boolean;
}
/**
 * Compare two exports and check whether the changed displays can be imported.
 *
 * @param before - The earlier export.
 * @param after - The edited export.
 * @param discovery - Studio tooling that was found.
 * @returns Changed files, blockers, warnings and readiness.
 */
export declare function studioPreflight(before: Application, after: Application, discovery: StudioDiscovery): StudioCheck;
/**
 * Produce the ordered manual import plan.
 *
 * @param before - The earlier export.
 * @param after - The edited export.
 * @param discovery - Studio tooling that was found.
 * @returns The plan.
 */
export declare function handoffPlan(before: Application, after: Application, discovery: StudioDiscovery): HandoffPlan;

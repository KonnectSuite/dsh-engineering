import type { ProjectSnapshot } from '../session.ts';
export interface Change {
    readonly kind: 'added' | 'removed' | 'changed';
    readonly component: string;
    readonly key: string;
    readonly before?: unknown;
    readonly after?: unknown;
}
/** Compare parsed engineering content; timestamps and XML presentation never enter the comparison. */
export declare function compareProjects(before: ProjectSnapshot, after: ProjectSnapshot): object;
/** Every rule the checks can emit; a filter outside this set would silently return nothing. */
export declare const FINDING_RULES: readonly string[];
export interface Finding {
    readonly rule: string;
    readonly severity: 'info' | 'warning' | 'critical';
    readonly message: string;
    readonly evidence: unknown;
    readonly confidence: 'high' | 'medium' | 'low';
    /** One line saying what to change, when the rule has a known remedy. */
    readonly fix?: string;
}
/** Field-level summary of one change, when both sides are records. */
export declare function changedFields(change: {
    readonly before?: unknown;
    readonly after?: unknown;
}, limit?: number): string[];
export declare function runChecks(project: ProjectSnapshot, baseline?: ProjectSnapshot): object;
/** The remedy for a rule, when the map has one. */
export declare function remedyFor(rule: string): string | undefined;

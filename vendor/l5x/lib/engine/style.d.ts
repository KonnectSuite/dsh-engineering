/**
 * Infer the house style of one L5X project.
 *
 * Every number here is counted from the export, and the shape is deliberately
 * the bundle-wide profile schema (`packages/resources/src/profile.ts`) rather
 * than an L5X-specific one, so the resources row can validate and store it.
 * Nothing is inferred from fewer than a handful of samples, and the confidence
 * field says how much of the project the inference actually saw.
 *
 * @module dsh-engineering-l5x/engine/style
 */
import type { ProjectSnapshot } from '../session.ts';
/** One counted value. */
interface Counted {
    readonly value: string;
    readonly count: number;
}
/** Evidence for one claim. */
interface Evidence {
    readonly file?: string;
    readonly line?: number;
    readonly count?: number;
    readonly note: string;
}
/** The profile, structurally compatible with the resources schema. */
export interface L5xStyleProfile {
    readonly schema: 1;
    readonly source: {
        readonly kind: 'l5x';
        readonly path: string;
        readonly sha256: string;
    };
    readonly naming: {
        readonly tags: {
            readonly prefixes: readonly Counted[];
            readonly case: string;
        };
        readonly routines: {
            readonly case: string;
            readonly examples: readonly string[];
        };
    };
    readonly idioms: {
        readonly sealIn: {
            readonly count: number;
            readonly form: string;
        };
        readonly latch: {
            readonly count: number;
        };
    };
    readonly comments: {
        readonly total: number;
        readonly commented: number;
        readonly ratio: number;
    };
    readonly evidence: readonly Evidence[];
    readonly confidence: 'low' | 'medium' | 'high';
}
/**
 * Read the style of one project.
 *
 * @param project - Snapshot the session opened.
 * @returns The profile.
 */
export declare function styleProfileOf(project: ProjectSnapshot): L5xStyleProfile;
export {};

/**
 * Infer the visual style of one FactoryTalk View ME export.
 *
 * Counts only what the export states: colours, fonts, button geometry,
 * navigation and popup usage. Group screens inherited from another project and
 * a two-display export are reported as low confidence rather than dressed up as
 * a standard.
 *
 * @module dsh-engineering-ftview/style
 */
import type { Application } from './model.ts';
/** One counted value. */
interface Counted {
    readonly value: string;
    readonly count: number;
}
/** Evidence for one claim. */
interface Evidence {
    readonly file?: string;
    readonly count?: number;
    readonly note: string;
}
/** The profile, structurally compatible with the resources schema. */
export interface FtviewStyleProfile {
    readonly schema: 1;
    readonly source: {
        readonly kind: 'ftview';
        readonly path: string;
        readonly sha256: string;
    };
    readonly naming: {
        readonly displays: {
            readonly case: string;
            readonly examples: readonly string[];
        };
    };
    readonly hmi: {
        readonly palette: readonly Counted[];
        readonly fonts: readonly Counted[];
        readonly button: readonly Counted[];
        readonly navigation: {
            readonly displaysWithNav: number;
            readonly displays: number;
        };
        readonly popups: {
            readonly onTop: number;
            readonly replace: number;
        };
    };
    readonly evidence: readonly Evidence[];
    readonly confidence: 'low' | 'medium' | 'high';
}
/**
 * Read the style of one export.
 *
 * @param app - The scanned export.
 * @returns The profile.
 */
export declare function styleProfileOf(app: Application): FtviewStyleProfile;
export {};

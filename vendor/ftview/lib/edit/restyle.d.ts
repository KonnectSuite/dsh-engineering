import type { DisplayFile } from '../model.ts';
import { type ScaffoldTheme } from './scaffold.ts';
/** Restyling palette; defaults to the AryaCode house theme. */
export type RestyleTheme = ScaffoldTheme;
/** One attribute change the restyle would make. */
export interface RestyleChange {
    readonly object: string;
    readonly type: string;
    readonly attributes: Readonly<Record<string, string>>;
}
/** Restyle output: changes to stage, and what was left alone. */
export interface RestyleResult {
    /** Display-level settings to stage with ftview_draft_display_set. */
    readonly settings: Readonly<Record<string, string>>;
    readonly changes: readonly RestyleChange[];
    readonly skipped: readonly {
        readonly object: string;
        readonly type: string;
        readonly reason: string;
    }[];
}
/** Collect the attribute changes that repaint one display in the theme. */
export declare function restyleDisplay(display: DisplayFile, theme?: RestyleTheme): RestyleResult;

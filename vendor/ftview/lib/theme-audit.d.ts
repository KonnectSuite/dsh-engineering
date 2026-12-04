import type { Application } from './model.ts';
import { type ScaffoldTheme } from './edit/scaffold.ts';
import type { Finding } from './checks.ts';
/** One display's conformance to the house theme. */
export interface ThemeRow {
    readonly display: string;
    readonly backdrop: string;
    readonly backdropMatch: boolean;
    readonly header: boolean;
    readonly footer: boolean;
    readonly paletteShare: number;
    readonly conforming: boolean;
}
/** Audit result: per-display rows plus the headline counts. */
export interface ThemeAudit {
    readonly rows: readonly ThemeRow[];
    readonly conforming: number;
    readonly total: number;
    readonly findings: readonly Finding[];
}
/**
 * Audit every display against the house theme.
 *
 * A display conforms when its backdrop is the theme backdrop and it has both a
 * top and a bottom band in palette colours; `paletteShare` is reported for the
 * in-between state, where a screen was partly restyled.
 *
 * @param app - The scanned application.
 * @param theme - Palette to audit against; defaults to the house theme.
 * @returns Rows, counts and one info finding per non-conforming display.
 */
export declare function themeAudit(app: Application, theme?: ScaffoldTheme): ThemeAudit;

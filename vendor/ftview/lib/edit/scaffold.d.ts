/**
 * Layout scaffold for a new ME display.
 *
 * The expensive part of a hand-authored screen is geometry: the model invents
 * coordinates, then a revision round fixes overlaps and drift. This module emits
 * the chrome every screen shares - backdrop, header bar, title, content surface
 * and footer - and reports the free rectangles that remain, so objects are placed
 * into known boxes instead of guessed ones.
 *
 * @module dsh-engineering-ftview/edit/scaffold
 */
/** One rectangle in display pixels. */
export interface Slot {
    readonly left: number;
    readonly top: number;
    readonly width: number;
    readonly height: number;
}
/** Palette for the scaffold chrome. */
export interface ScaffoldTheme {
    readonly backdrop: string;
    readonly header: string;
    readonly surface: string;
    readonly footer: string;
    readonly titleColor: string;
    readonly footerColor: string;
}
/** AryaCode house palette: deep backdrop, one bright accent bar. */
export declare const SCAFFOLD_THEME: ScaffoldTheme;
/** What the scaffold needs to lay out one display. */
export interface ScaffoldOptions {
    readonly width: number;
    readonly height: number;
    readonly title: string;
    readonly subtitle?: string;
    readonly footer?: string;
    readonly theme?: Partial<ScaffoldTheme>;
}
/** One object the scaffold draws, in z-order. */
export interface ScaffoldObject {
    readonly type: string;
    readonly name: string;
    readonly attributes: Readonly<Record<string, string>>;
    readonly caption?: string;
}
/** Scaffold output: the objects to stage and the slots the user fills. */
export interface ScaffoldLayout {
    readonly objects: readonly ScaffoldObject[];
    readonly slots: {
        readonly header: Slot;
        readonly title: Slot;
        readonly subtitle: Slot | undefined;
        readonly body: Slot;
        readonly footer: Slot;
        readonly footerText: Slot;
    };
    readonly theme: ScaffoldTheme;
}
/**
 * Lay out the chrome for one display.
 *
 * @param options - Display size, title text and optional subtitle and footer.
 * @returns Objects in z-order and the slots left free.
 */
export declare function scaffoldLayout(options: ScaffoldOptions): ScaffoldLayout;

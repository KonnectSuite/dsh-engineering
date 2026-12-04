/**
 * A whole display from one description.
 *
 * Scaffolding fixed the chrome, but a screen still costs one call per object and
 * a review round per geometry mistake: the field session spent 43 `draft_object_*`
 * calls and 28 PowerShell patches on screens like these. This module expands a
 * short screen description - cards of label/value and label/lamp rows plus a
 * navigation row - into every object the display needs, using the scaffold's
 * slots so nothing is placed by guesswork.
 *
 * @module dsh-engineering-ftview/edit/screen
 */
import { type ScaffoldTheme, type Slot } from './scaffold.ts';
/** One row inside a card: a value readout or a state lamp. */
export type ScreenRow = {
    readonly kind: 'value';
    readonly label: string;
    readonly tag: string;
} | {
    readonly kind: 'lamp';
    readonly label: string;
    readonly tag: string;
};
/** One card: a titled box holding rows. */
export interface ScreenCard {
    readonly title: string;
    readonly rows: readonly ScreenRow[];
}
/** One navigation button. */
export interface ScreenNav {
    readonly label: string;
    readonly display: string;
}
/** What a screen description must provide. */
export interface ScreenSpec {
    readonly width: number;
    readonly height: number;
    readonly title: string;
    readonly subtitle?: string;
    readonly footer?: string;
    readonly cards?: readonly ScreenCard[];
    readonly nav?: readonly ScreenNav[];
    readonly theme?: Partial<ScaffoldTheme>;
}
/** One object to stage, in z-order. */
export interface ScreenObject {
    readonly type: string;
    readonly name: string;
    readonly attributes: Readonly<Record<string, string>>;
    readonly caption?: string;
    readonly connections?: Readonly<Record<string, string>>;
    readonly states?: readonly {
        readonly stateId: string;
        readonly backColor: string;
        readonly caption?: string;
    }[];
}
/** A laid-out screen: every object, and the boxes the caller may still use. */
export interface ScreenLayout {
    readonly objects: readonly ScreenObject[];
    readonly slots: {
        readonly body: Slot;
        readonly cards: readonly Slot[];
        readonly nav: Slot | undefined;
        readonly navButtons: readonly Slot[];
    };
}
/** Most cards one screen may describe. */
export declare const MAX_CARDS = 4;
/** Most navigation buttons one row may hold. */
export declare const MAX_NAV = 4;
/**
 * Lay out a whole screen.
 *
 * @param spec - The screen description.
 * @returns Every object in z-order plus the free boxes.
 * @throws Error when the description cannot fit the display.
 */
export declare function screenLayout(spec: ScreenSpec): ScreenLayout;

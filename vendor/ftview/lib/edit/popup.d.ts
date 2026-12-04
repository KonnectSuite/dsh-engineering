/**
 * Compose a modal popup: size, message, and its buttons.
 *
 * Real Machine Edition popups are small `onTop` displays with a wrapped message
 * and a row of buttons; this lays one out so nothing has to be positioned by hand.
 *
 * @module dsh-engineering-ftview/edit/popup
 */
/** One button on the popup. */
export interface PopupButton {
    /** Caption shown on the button, for example "YES". */
    readonly label: string;
    /** What the button does; defaults to closing the popup. */
    readonly action?: 'close' | 'goto';
    /** Display to open when `action` is `goto`. */
    readonly display?: string;
    /** Button colour, for example "#B91C1C". */
    readonly backColor?: string;
}
/** One popup to build. */
export interface PopupSpec {
    /** Optional heading above the message. */
    readonly title?: string;
    /** Message text; `\n` starts a new line. */
    readonly message: string;
    /** One to three buttons. */
    readonly buttons: readonly PopupButton[];
    /** Popup width in pixels; defaults to 395. */
    readonly width?: number;
    /** Popup height in pixels; defaults to 190. */
    readonly height?: number;
    /** Screen position when it opens. */
    readonly positionX?: number;
    /** Screen position when it opens. */
    readonly positionY?: number;
    /** Background colour; defaults to the Machine Edition grey. */
    readonly backColor?: string;
    /** Draw a frame panel behind the content. */
    readonly frame?: boolean;
}
/** One object the popup needs. */
export interface PopupObject {
    readonly type: string;
    readonly name: string;
    readonly attributes: Readonly<Record<string, string>>;
    readonly caption?: string;
    readonly connections?: Readonly<Record<string, string>>;
}
/** Everything the popup needs on the display and inside it. */
export interface PopupLayout {
    readonly width: number;
    readonly height: number;
    /** Display settings beyond size and colour. */
    readonly settings: Readonly<Record<string, string>>;
    readonly objects: readonly PopupObject[];
}
/** Popup defaults taken from the exports this plugin has seen. */
export declare const POPUP: {
    readonly width: 395;
    readonly height: 190;
    readonly margin: 12;
    readonly gap: 10;
    readonly button: 40;
    readonly titleHeight: 24;
    readonly backColor: "#A0A0A4";
    readonly titleColor: "#111827";
    readonly messageColor: "#1F2937";
    readonly buttonColor: "#1E3A5F";
    readonly maxButtons: 3;
};
/**
 * Lay out one popup.
 *
 * @param spec - Message, buttons and optional geometry.
 * @returns Size, extra display settings, and the objects to add.
 */
export declare function popupLayout(spec: PopupSpec): PopupLayout;

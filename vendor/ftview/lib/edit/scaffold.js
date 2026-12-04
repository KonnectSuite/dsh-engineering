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
/** AryaCode house palette: deep backdrop, one bright accent bar. */
export const SCAFFOLD_THEME = {
    backdrop: '#0E1A24',
    header: '#0088C8',
    surface: '#13232F',
    footer: '#143243',
    titleColor: '#FFFFFF',
    footerColor: '#CFE0EA',
};
/** Padding between the display edge and content. */
const PAD = 24;
/** Header bar height, in pixels. */
const HEADER = 88;
/** Footer bar height, in pixels. */
const FOOTER = 56;
/** Convert a slot to the attribute map the export writes. */
function box(slot) {
    return {
        left: String(Math.round(slot.left)),
        top: String(Math.round(slot.top)),
        width: String(Math.round(slot.width)),
        height: String(Math.round(slot.height)),
    };
}
/**
 * Lay out the chrome for one display.
 *
 * @param options - Display size, title text and optional subtitle and footer.
 * @returns Objects in z-order and the slots left free.
 */
export function scaffoldLayout(options) {
    const width = Math.round(options.width);
    const height = Math.round(options.height);
    if (!Number.isFinite(width) || !Number.isFinite(height) || width < 200 || height < 150) {
        throw new Error(`display size ${width}x${height} is too small for a scaffold`);
    }
    const theme = { ...SCAFFOLD_THEME, ...options.theme };
    const inner = width - PAD * 2;
    const title = { left: PAD, top: 16, width: inner, height: 34 };
    const subtitle = options.subtitle === undefined
        ? undefined
        : { left: PAD, top: 52, width: inner, height: 22 };
    const header = { left: 0, top: 0, width, height: HEADER };
    const body = { left: PAD, top: HEADER + PAD, width: inner, height: height - HEADER - FOOTER - PAD * 2 };
    const footer = { left: 0, top: height - FOOTER, width, height: FOOTER };
    const footerText = { left: PAD, top: height - FOOTER + 16, width: inner, height: 24 };
    if (body.height < 60)
        throw new Error(`display ${width}x${height} leaves no room for content below the header and footer`);
    const textChrome = (color) => ({
        visible: 'true',
        wallpaper: 'false',
        isReferenceObject: 'false',
        backStyle: 'transparent',
        foreColor: color,
        wordWrap: 'true',
        sizeToFit: 'false',
        alignment: 'middleLeft',
    });
    const objects = [
        { type: 'panel', name: 'Backdrop', attributes: { ...box({ left: 0, top: 0, width, height }), backColor: theme.backdrop, borderStyle: 'none' } },
        { type: 'panel', name: 'HeaderBar', attributes: { ...box(header), backColor: theme.header, borderStyle: 'none' } },
        { type: 'text', name: 'Title', attributes: { ...box(title), ...textChrome(theme.titleColor), fontFamily: 'Arial Unicode MS', fontSize: '22', bold: 'true', caption: options.title } },
    ];
    if (subtitle !== undefined && options.subtitle !== undefined) {
        objects.push({ type: 'text', name: 'Subtitle', attributes: { ...box(subtitle), ...textChrome(theme.footerColor), fontFamily: 'Arial Unicode MS', fontSize: '12', caption: options.subtitle } });
    }
    objects.push({ type: 'panel', name: 'ContentSurface', attributes: { ...box(body), backColor: theme.surface, borderStyle: 'none' } });
    objects.push({ type: 'panel', name: 'FooterBar', attributes: { ...box(footer), backColor: theme.footer, borderStyle: 'none' } });
    objects.push({ type: 'text', name: 'FooterText', attributes: { ...box(footerText), ...textChrome(theme.footerColor), fontFamily: 'Arial Unicode MS', fontSize: '11', caption: options.footer ?? 'AryaCode · FactoryTalk View ME' } });
    return {
        objects,
        slots: {
            header,
            title,
            subtitle,
            body,
            footer,
            footerText,
        },
        theme,
    };
}

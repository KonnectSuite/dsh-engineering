/**
 * Help-page HTML -> readable text.
 *
 * The installed help these tools read ships in two shapes: Oxygen WebHelp for
 * Studio 5000 / FactoryTalk View and CHM topics for the older tools. Both wrap
 * the topic in navigation chrome, both declare the topic body under the same
 * `wh_topic_body` marker, and both escape their text. This module owns the one
 * generic conversion so every product adapter gets the same readable page:
 * cut to the topic body when the page names one, decode entities, keep
 * paragraph breaks, collapse everything else.
 *
 * Product adapters may clean their own vendor pages further; nothing here
 * knows a product name.
 *
 * @module dsh-engineering-knowledge/html
 */
/** Options for {@link htmlToText}. */
export interface HtmlTextOptions {
    /** Cut to `wh_topic_body` when the page carries it. Defaults to true. */
    readonly cutAtTopicBody?: boolean;
    /** Hard cap on the returned characters; a cut here is not marked. */
    readonly maxChars?: number;
}
/**
 * Decode the HTML character references vendor help uses.
 *
 * Numeric references are decoded as code points; named references are decoded
 * from the table above. An unknown reference is left exactly as written, which
 * is what a reader would want from a page that honestly says `&foo;`.
 *
 * @param text - Text that may contain character references.
 * @returns The same text with known references decoded.
 */
export declare function decodeEntities(text: string): string;
/**
 * Remove every tag, joining the text they wrapped.
 *
 * Block boundaries must already have been turned into line breaks by the
 * caller: removing an inline tag such as `<b>` must not invent a space inside
 * the word it wrapped.
 *
 * @param html - Markup with comments and skipped elements already removed.
 * @returns The text between the tags.
 */
export declare function stripHtml(html: string): string;
/**
 * Collapse whitespace while keeping paragraph breaks.
 *
 * Runs of spaces and tabs become one space, trailing spaces leave each line,
 * and three or more line breaks become the two that mark one paragraph break.
 * Non-breaking and zero-width characters are normalised here because vendor
 * help uses them as layout.
 *
 * @param text - Text with arbitrary whitespace.
 * @returns The collapsed text, trimmed.
 */
export declare function collapseWhitespace(text: string): string;
/**
 * Whether a page's content carries markup worth converting.
 *
 * @param text - Page content as returned by an adapter.
 * @returns True when at least one tag is present.
 */
export declare function hasHtmlMarkup(text: string): boolean;
/**
 * Convert one vendor help page to readable text.
 *
 * The conversion is generic: script, style, head and template content is
 * dropped; the page is cut at the `wh_topic_body` container when present;
 * block elements become paragraph breaks; entities are decoded; everything
 * else is whitespace-collapsed. A plain-text page passes through the same
 * normalisation and comes out clean.
 *
 * @param html - Page content, HTML or plain text.
 * @param options - Whether to cut at the topic body, and a hard character cap.
 * @returns Readable text with paragraph breaks.
 */
export declare function htmlToText(html: string, options?: HtmlTextOptions): string;

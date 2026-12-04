/**
 * DXF text decoding: the `%%` control codes carried by TEXT and the inline
 * formatting codes carried by MTEXT.
 *
 * A title block label stored as `SHEET %%c NUMBER` has to compare equal to the
 * profile's `SHEET NUMBER` label, and a dimension text of `%%p0.05` has to read
 * as `±0.05`, so every consumer of a text value goes through this module. The
 * decoder is lossy on purpose: it returns the plain string a person reads, not a
 * styled run list.
 *
 * @module dsh-engineering-ecad/engine/text
 */
/**
 * Decode the DXF TEXT percent control codes.
 *
 * `%%d` → `°`, `%%p` → `±`, `%%c` → `Ø`, `%%%` → `%`, and the `%%u`/`%%o`
 * formatting toggles are removed. An unknown `%%x` is kept verbatim, because
 * dropping it would silently change a drawing's text.
 *
 * @param raw - the stored text, possibly with `%%` codes.
 * @returns the plain string a person reads.
 */
export declare function decodeDxfText(raw: string): string;
/**
 * Decode MTEXT contents into plain text.
 *
 * Handles the inline formatting the corpus and AutoCAD electrical templates
 * emit: `\P` paragraph break, `\~` non-breaking space, `\\` literal backslash,
 * `\{`/`\}` literal braces, `\A…;` alignment, `\C…;` colour, `\c…;` ACI colour,
 * `\f…;` font, `\H…;` height, `\W…;` width factor, `\Q…;` obliquing, `\T…;`
 * tracking, `\S…^…;` stacked fractions (rendered `a/b`), `\p…;` paragraph
 * settings, `\L`/`\l`/`\O`/`\o`/`\K`/`\k` toggles, and stray braces from
 * grouping. Paragraph breaks become `\n`.
 *
 * @param raw - the stored MTEXT contents.
 * @returns plain text with `\n` between paragraphs.
 */
export declare function decodeMText(raw: string): string;
/**
 * Plain text of any text-bearing entity.
 *
 * `TEXT`, `ATTDEF` and `ATTRIB` carry `textString`, `MTEXT` carries `contents`.
 * This is the one place that decision lives, so a caller never has to know which
 * entity it is looking at.
 *
 * @param value - `textString` or `contents` as the data model stores it.
 * @param kind - which family the value came from.
 */
export declare function decodeEntityText(value: string, kind: 'text' | 'mtext'): string;
/**
 * Normalise a label for comparison: decoded, upper-cased, and stripped of the
 * punctuation templates vary on (`:`, `.`, trailing spaces).
 *
 * @param value - label or heading text.
 */
export declare function normalizeLabel(value: string): string;
/**
 * Collapse decoded text to one comparison line: newlines and runs of whitespace
 * become single spaces.
 *
 * @param value - plain or raw text.
 */
export declare function singleLine(value: string): string;
/**
 * Visible width of a text run, in ems: the estimate every renderer and extents
 * calculation uses when the drawing carries no measured extents.
 *
 * @param text - plain text.
 */
export declare function textWidthEm(text: string): number;

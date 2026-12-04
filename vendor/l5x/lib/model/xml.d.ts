/**
 * The XML access layer the L5X readers navigate through.
 *
 * `fast-xml-parser` runs in preserved order, so a document is an array of
 * name-keyed nodes and the export's element order survives parsing. Nothing
 * outside this module touches that array: readers ask for children, an
 * attribute, or an element's text and get plain values back.
 *
 * Text follows the reference parser's ElementTree semantics, which is the
 * behavior the readers reproduce. An element's text is the concatenated
 * character data directly inside it — text nodes and CDATA sections, in order —
 * and stops at the first child element; a comment contributes nothing. The
 * readers then decide whether to strip, because the reference strips
 * descriptions and ladder text but keeps Structured Text lines verbatim.
 */
/** An element's attributes, exactly as the export wrote them (always strings). */
interface XmlAttributes {
    readonly [name: string]: string;
}
/** One parsed element, in whatever position the export wrote it. */
export interface XmlElement {
    /** The element's tag name; a non-element node has a reserved name instead. */
    readonly name: string;
    /** The element's direct children, in written order; empty for an empty element. */
    readonly children: readonly XmlNode[];
    /** The element's attributes; empty for an element with none. */
    readonly attrs: XmlAttributes;
}
/** A node inside an element: a child element, character data, or a comment. */
export type XmlNode = 
/** A child element, with its own children and attributes. */
XmlElement
/** Character data between elements, or inside an empty element. */
 | {
    readonly name: '#text';
    readonly text: string;
}
/** A CDATA section, whose character data is reported as this element's text. */
 | {
    readonly name: '#cdata';
    readonly text: string;
}
/** A comment, which contributes no text. */
 | {
    readonly name: '#comment';
    readonly text: string;
};
/**
 * Parse XML text into preserved-order nodes, one per top-level node.
 *
 * The document is validated first so a malformed export is refused with the
 * parser's own description of what is wrong — an unclosed tag, a stray
 * character — rather than with the partial tree a permissive parse would leave
 * behind. This is a parse failure, not a recoverable one: a reader that went on
 * would report an export that is not there.
 *
 * @param xml - The document text.
 * @returns Every top-level node, in written order.
 * @throws L5xParseError When the text is not well-formed XML.
 */
export declare function parseXml(xml: string): readonly XmlNode[];
/**
 * The document element.
 *
 * An export begins with an XML declaration, which parses as a top-level node
 * named `?xml`, and may carry processing instructions or a DOCTYPE before the
 * root; the first node that is neither is the document element.
 *
 * @param nodes - Top-level nodes from {@link parseXml}.
 * @returns The root element.
 * @throws L5xParseError When the document has no root element.
 */
export declare function documentRoot(nodes: readonly XmlNode[]): XmlElement;
/**
 * Direct children of an element that carry a tag name.
 *
 * @param element - Element to read.
 * @param name - Tag name to match, case-sensitively.
 * @returns Matching children, in written order.
 */
export declare function elementChildren(element: XmlElement, name: string): readonly XmlElement[];
/**
 * The first direct child with a tag name.
 *
 * @param element - Element to read.
 * @param name - Tag name to match, case-sensitively.
 * @returns The first matching child, or undefined when there is none.
 */
export declare function firstChild(element: XmlElement, name: string): XmlElement | undefined;
/**
 * An attribute value.
 *
 * @param element - Element to read.
 * @param name - Attribute name.
 * @returns The value, exactly as written.
 * @throws L5xParseError When the element does not carry the attribute.
 */
export declare function attribute(element: XmlElement, name: string): string;
/**
 * An attribute value, or a caller-chosen substitute when it is absent.
 *
 * @param element - Element to read.
 * @param name - Attribute name.
 * @param fallback - Value returned when the attribute is absent.
 * @returns The value, exactly as written, or the fallback.
 */
export declare function optionalAttribute(element: XmlElement, name: string, fallback: string): string;
/**
 * An attribute value, or undefined when it is absent or empty.
 *
 * The reference readers emit a field only when the export declares something to
 * put in it, so an attribute written as `Radix=""` is reported as undeclared.
 *
 * @param element - Element to read.
 * @param name - Attribute name.
 * @returns The value, or undefined when it is absent or empty.
 */
export declare function presentAttribute(element: XmlElement, name: string): string | undefined;
/**
 * An element's text: its character data, stopping at the first child element.
 *
 * A comment contributes nothing, which is what the reference parser reports.
 * The loop keeps its element arm as the break condition even though `isElement`
 * already answered it, because that answer is what narrows `child` to a node
 * that carries text.
 *
 * @param element - Element to read.
 * @returns The text, or undefined when the element holds none. The caller
 * decides whether to strip it.
 */
export declare function nodeText(element: XmlElement): string | undefined;
/**
 * Whether a node is an element rather than character data or a comment.
 *
 * @param node - Node to classify.
 * @returns True when the node carries children rather than character data.
 */
export declare function isElement(node: XmlNode): node is XmlElement;
export {};

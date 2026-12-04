/**
 * A source-positioned tree of one ME display.
 *
 * The flat object list was enough to report names, but authoring needs nesting
 * (groups), connection elements and state blocks, and every edit needs to
 * change only the bytes it owns. This scanner keeps element offsets in the
 * original text, so an untouched object is never re-serialized.
 *
 * @module dsh-engineering-ftview/display-tree
 */
/** One element of a display document. */
export interface DisplayNode {
    /** Element name as written, e.g. `momentaryButton`. */
    readonly type: string;
    /** Attributes in document order, values still entity-encoded. */
    readonly attributes: Readonly<Record<string, string>>;
    /** Children in document order. */
    readonly children: readonly DisplayNode[];
    /** Offset of the opening `<`. */
    readonly start: number;
    /** Offset just after the opening tag. */
    readonly tagEnd: number;
    /** Offset just after the final child, or `tagEnd` for an empty element. */
    readonly contentEnd: number;
    /** Offset just after the closing tag (or after `/>`). */
    readonly end: number;
    /** True when the element was written as `<x ... />`. */
    readonly selfClosing: boolean;
}
/** One parsed display document. */
export interface DisplayTree {
    /** The root element, `<gfx>` or `<display>`. */
    readonly root: DisplayNode;
    /** The original text. */
    readonly xml: string;
    /** Structural problems found while scanning. */
    readonly issues: readonly string[];
}
/** Decode the five XML entities that can appear in an attribute value. */
export declare function decodeEntities(value: string): string;
/** Encode one attribute value for XML. */
export declare function encodeEntities(value: string): string;
/**
 * Scan one display document into a tree.
 *
 * @param xml - Whole display file.
 * @returns Root element, the source text and any structural issues.
 */
export declare function parseDisplayTree(xml: string): DisplayTree;
/** The raw text of one node. */
export declare function nodeText(tree: DisplayTree, node: DisplayNode): string;
/** Children of one type, in document order. */
export declare function childrenOfType(node: DisplayNode, type: string): readonly DisplayNode[];
/** The first child of one type. */
export declare function firstChildOfType(node: DisplayNode, type: string): DisplayNode | undefined;
/** Decoded attribute value, or undefined when absent. */
export declare function attributeOf(node: DisplayNode, name: string): string | undefined;
/** Depth-first walk. */
export declare function walk(node: DisplayNode, visit: (node: DisplayNode, depth: number) => void, depth?: number): void;
/** Every named object in the display, nested, in document order. */
export declare function namedObjects(root: DisplayNode): readonly DisplayNode[];
/**
 * Set one attribute on a node, changing only its opening tag.
 *
 * @param tree - Parsed display.
 * @param node - Target element.
 * @param name - Attribute name.
 * @param value - Plain value; entities are encoded here.
 * @returns New document text.
 */
export declare function setAttribute(tree: DisplayTree, node: DisplayNode, name: string, value: string): string;
/** Settings that live on \`<displaySettings>\`, not on the display root. */
export declare const DISPLAY_SETTING_ATTRIBUTES: Set<string>;
/**
 * Set one attribute of the display's \`displaySettings\` element.
 *
 * @param xml - Display text.
 * @param name - Attribute name, for example \`width\`.
 * @param value - Attribute value.
 * @returns New document text.
 */
export declare function setDisplaySetting(xml: string, name: string, value: string): string;
/** Remove one element from a document. */
export declare function removeNode(tree: DisplayTree, node: DisplayNode): string;
/**
 * Insert an element inside a parent, at one child index.
 *
 * @param tree - Parsed display.
 * @param parent - Parent element.
 * @param childXml - Element text, already indented for its depth.
 * @param index - Insert before this child; defaults to the end.
 * @returns New document text.
 */
export declare function insertChild(tree: DisplayTree, parent: DisplayNode, childXml: string, index?: number): string;
/** Indentation prefix for one depth. */
export declare function indent(depth: number): string;
/**
 * Render a new element.
 *
 * @param type - Element name.
 * @param attributes - Attribute values, already encoded where needed.
 * @param inner - Child markup, or undefined for an empty element.
 * @param depth - Indentation depth.
 * @returns Element text.
 */
export declare function renderElement(type: string, attributes: Readonly<Record<string, string>>, inner: string | undefined, depth: number): string;
/** Locate one named object anywhere in the tree. */
export declare function findNamed(root: DisplayNode, name: string): DisplayNode | undefined;
/** Path of one node, e.g. `gfx > group[Group1] > momentaryButton`. */
export declare function nodePath(node: DisplayNode): string;

/**
 * Parse — turn an `.l5x` export into the document every reader answers from.
 *
 * Parsing is eager and total: one pass builds the controller summary, programs,
 * tasks, routines, tags, types, instructions, and modules, so a later read never
 * re-walks the XML and the same text always yields the same entries. Building
 * everything up front is what lets a caller parse once and ask many questions.
 */
import type { L5xDocument } from './types.ts';
import { type XmlElement } from './xml.ts';
/**
 * Parse a Studio 5000 L5X export.
 *
 * @param xml - The export's text.
 * @returns The parsed document, with every reader's answer already built.
 * @throws L5xParseError When the text is not well-formed XML, when its root
 * element is not `<RSLogix5000Content>`, or when it has no `<Controller>`.
 */
export declare function loadL5x(xml: string): L5xDocument;
/**
 * The document element behind a parsed document.
 *
 * The document reports a controller *summary*, so a reader that walks the XML
 * asks for the element here rather than re-parsing the export. A consumer needs
 * this only to reach an element-level reader; every document-level read answers
 * from the parsed document alone.
 *
 * @param document - A document from {@link loadL5x}.
 * @returns That document's controller element.
 * @throws L5xParseError When the document was not produced by {@link loadL5x}.
 */
export declare function controllerElementOf(document: L5xDocument): XmlElement;

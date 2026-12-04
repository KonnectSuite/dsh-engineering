/**
 * Tag reader — controller-scoped and program-scoped tags, with the scope and
 * data-type filters the tool schema declares.
 *
 * Scope is carried on every entry rather than implied by grouping, because one
 * flat list answers both "what does the controller own" and "what does this
 * program own" without the caller re-nesting it.
 */
import type { L5xDocument, L5xTag } from './types.ts';
import { type XmlElement } from './xml.ts';
/**
 * List tags, filtered by scope and data type.
 *
 * A scope of `controller` selects only the controller's tags; any other
 * non-empty scope selects only that program's; an empty scope selects both, with
 * the controller's first. The scope match is exact and case-sensitive except for
 * the literal `controller`, which is matched case-insensitively so `Controller`
 * from a caller still selects the controller's tags.
 *
 * @param document - The parsed project.
 * @param scope - `controller`, a program name, or empty for all.
 * @param dataType - Data type to restrict to; empty keeps every type.
 * @returns Matching tags, in written order.
 */
export declare function listTags(document: L5xDocument, scope?: string, dataType?: string): readonly L5xTag[];
/**
 * Find one tag by name, searching controller scope first and then each program.
 *
 * @param document - The parsed project.
 * @param tagName - Tag name to find.
 * @returns The tag, or undefined when no scope declares it.
 */
export declare function findTag(document: L5xDocument, tagName: string): L5xTag | undefined;
/**
 * Read every tag of a controller's scopes.
 *
 * @param controller - The controller element.
 * @returns The controller's tags first, then each program's, in written order.
 */
export declare function buildTags(controller: XmlElement): readonly L5xTag[];
/**
 * One tag entry.
 *
 * Only the fields the export actually declares are emitted, so a caller can
 * tell "declared as false" (`constant` absent) from "declared true".
 *
 * @param tag - The `<Tag>` element.
 * @param scope - The owning scope's name.
 * @returns The tag entry.
 */
export declare function parseTag(tag: XmlElement, scope: string): L5xTag;

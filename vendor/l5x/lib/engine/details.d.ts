/**
 * Detail readers that the engineering tools need and the legacy byte-compatible
 * readers must not gain.
 *
 * The `l5x_*` tools mirror another server's JSON exactly, so a field added to
 * `L5xTag` would break that contract. These readers answer from the same parsed
 * document but are only used by the engineering tools: array dimensions, stored
 * initial values, alias targets, BIT backing members and the full data-type
 * table (which includes module-defined `AB:` types that `document.udts` omits).
 */
import type { L5xDocument, L5xTag, L5xUdt } from '../model/types.ts';
import { type XmlElement } from '../model/xml.ts';
/** One member as the export declares it, including BIT placement. */
export interface TypeMember {
    readonly name: string;
    readonly dataType: string;
    readonly dimension: number;
    readonly target?: string;
    readonly bitNumber?: number;
}
/** Tag fields the legacy reader does not report. */
export interface TagDetail {
    readonly dimensions?: string;
    readonly value?: string;
    readonly aliasFor?: string;
    readonly words?: number;
}
/** Every data type the export declares, including module-defined families. */
export declare function typeIndex(document: L5xDocument): ReadonlyMap<string, ReadonlyMap<string, TypeMember>>;
/** One declared type's member table, by case-insensitive name. */
export declare function membersOf(document: L5xDocument, typeName: string): ReadonlyMap<string, TypeMember> | undefined;
/** One member of a declared type. */
export declare function memberOf(document: L5xDocument, typeName: string, memberName: string): TypeMember | undefined;
/** The exact `<Tag>` element for a scope and name. */
export declare function tagElement(document: L5xDocument, scope: string, name: string): XmlElement | undefined;
/** Dimensions, stored initial value and alias target of one tag. */
export declare function tagDetail(document: L5xDocument, tag: L5xTag): TagDetail;
/** One UDT's visible members with BIT placement and array length. */
export declare function udtDetail(document: L5xDocument, name: string): L5xUdt | undefined;
/**
 * Every tag, AOI parameter and AOI local tag whose type tree contains the type.
 *
 * A UDT change rewrites the serialized data of every instance, including
 * instances of types that nest it, so the whole-project change set only accepts
 * a member change when this list is empty.
 */
export declare function typeInstances(document: L5xDocument, typeName: string): readonly string[];

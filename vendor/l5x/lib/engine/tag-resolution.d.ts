/** Resolve Logix addresses against exported declarations, retaining array and alias evidence. */
import type { L5xDocument } from '../model/types.ts';
/** Resolution never certifies a dynamic subscript or a declaration absent from the export. */
export interface TagResolution {
    readonly symbol: string;
    readonly scope: string;
    readonly resolved: boolean;
    readonly canonical?: string;
    readonly data_type?: string;
    readonly aliases: readonly string[];
    readonly indices_verified: boolean;
    readonly reason?: string;
    /** Declared array dimensions when the resolved declaration is an array. */
    readonly dimensions?: readonly number[];
    /** Scopes that declare the base name when the requested scope does not. */
    readonly scopes?: readonly string[];
    /**
     * The name resolves to a declaration, but its type could not be read from the export — an
     * alias whose target the export does not carry. The name is still valid to write in a rung;
     * only the type claim is unverified.
     */
    readonly type_unverified?: boolean;
}
/** The member names one built-in structure declares, for reference-path validation. */
export declare function builtinMemberNames(type: string): ReadonlySet<string> | undefined;
/**
 * The declared type of one member of a structure type, for a stage-2 tag a draft declared but the
 * export does not carry yet. Built-in structures, UDTs and AOI parameters are all consulted.
 *
 * @param document - The parsed project.
 * @param dataType - The structure type name.
 * @param member - The member name as written.
 * @returns The member type, or undefined when the type or member is not declared.
 */
export declare function memberType(document: L5xDocument, dataType: string, member: string): string | undefined;
/** Resolve an address without discarding indices or assuming an absent member exists.
 * @param document - Export containing tag, AOI and UDT declarations.
 * @param scope - Program name, controller, or AOI::name.
 * @param symbol - Address, optionally qualified as Program:name.Tag.
 * @returns Resolution with canonical declaration spelling, final type, alias chain and unresolved reason.
 */
export declare function resolveTag(document: L5xDocument, scope: string, symbol: string): TagResolution;

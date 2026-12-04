/**
 * User-defined-type reader.
 *
 * A type is user-defined when the export marks it `Class="User"` - a string type lives in
 * `StringFamily` yet is still written by the project, so family alone would hide it. Older
 * exports without a Class attribute fall back to the `NoFamily` family.
 * Hidden members are omitted because the export marks them as preprocessor
 * bookkeeping rather than part of the interface.
 */
import type { L5xDocument, L5xUdt } from './types.ts';
import { type XmlElement } from './xml.ts';
/**
 * List every user-defined type's name.
 *
 * @param document - The parsed project.
 * @returns Type names, in written order.
 */
export declare function listUdtNames(document: L5xDocument): readonly string[];
/**
 * Read user-defined types with their visible members.
 *
 * @param document - The parsed project.
 * @param name - Type name to restrict to; empty or omitted returns every type.
 * @returns Matching types, in written order. An unknown name yields an empty
 * list rather than an error, matching the reference reader.
 */
export declare function getUdt(document: L5xDocument, name?: string): readonly L5xUdt[];
/**
 * Read every user-defined type of a controller.
 *
 * @param controller - The controller element.
 * @returns The types, in written order, each with its visible members.
 */
/** Names of the data types the vendor owns: every family other than the user one. */
export declare function vendorTypeNames(controller: XmlElement): readonly string[];
export declare function buildUdts(controller: XmlElement): readonly L5xUdt[];
/** Every data type the export declares that is NOT user-defined: product and vendor types. */
export declare function buildVendorUdts(controller: XmlElement): readonly L5xUdt[];

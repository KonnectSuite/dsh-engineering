/**
 * User-defined-type reader.
 *
 * A type is user-defined when the export marks it `Class="User"` - a string type lives in
 * `StringFamily` yet is still written by the project, so family alone would hide it. Older
 * exports without a Class attribute fall back to the `NoFamily` family.
 * Hidden members are omitted because the export marks them as preprocessor
 * bookkeeping rather than part of the interface.
 */
import { descriptionOf } from "./module.js";
import { elementChildren, firstChild, optionalAttribute, presentAttribute } from "./xml.js";
/** The family value that marks a data type as user-defined. */
const NO_FAMILY = 'NoFamily';
/**
 * List every user-defined type's name.
 *
 * @param document - The parsed project.
 * @returns Type names, in written order.
 */
export function listUdtNames(document) {
    return document.udts.map(udt => udt.name);
}
/**
 * Read user-defined types with their visible members.
 *
 * @param document - The parsed project.
 * @param name - Type name to restrict to; empty or omitted returns every type.
 * @returns Matching types, in written order. An unknown name yields an empty
 * list rather than an error, matching the reference reader.
 */
export function getUdt(document, name = '') {
    if (name === '')
        return document.udts;
    return document.udts.filter(udt => udt.name === name);
}
/**
 * Read every user-defined type of a controller.
 *
 * @param controller - The controller element.
 * @returns The types, in written order, each with its visible members.
 */
/** Names of the data types the vendor owns: every family other than the user one. */
export function vendorTypeNames(controller) {
    const dataTypes = firstChild(controller, 'DataTypes');
    if (dataTypes === undefined)
        return [];
    return elementChildren(dataTypes, 'DataType')
        .filter(type => !isUserType(type))
        .map(type => optionalAttribute(type, 'Name', ''));
}
export function buildUdts(controller) {
    return udtElements(controller).map(udt => ({
        name: optionalAttribute(udt, 'Name', ''),
        description: descriptionOf(udt),
        members: udtMembers(udt),
    }));
}
/** Every data type the export declares that is NOT user-defined: product and vendor types. */
export function buildVendorUdts(controller) {
    const dataTypes = firstChild(controller, 'DataTypes');
    if (dataTypes === undefined)
        return [];
    return elementChildren(dataTypes, 'DataType')
        .filter(type => !isUserType(type))
        .map(type => ({ name: optionalAttribute(type, 'Name', ''), description: descriptionOf(type), members: udtMembers(type) }));
}
/** Whether the export marks one data type as written by the project. */
function isUserType(type) {
    const declared = type.attrs['Class'];
    if (declared !== undefined)
        return declared === 'User';
    return type.attrs['Family'] === NO_FAMILY;
}
/** The `<DataType>` elements the export declares as user-defined. */
function udtElements(controller) {
    const dataTypes = firstChild(controller, 'DataTypes');
    if (dataTypes === undefined)
        return [];
    return elementChildren(dataTypes, 'DataType').filter(isUserType);
}
/** One type's visible members, in written order. */
function udtMembers(udt) {
    const members = firstChild(udt, 'Members');
    if (members === undefined)
        return [];
    const results = [];
    for (const member of elementChildren(members, 'Member')) {
        if (member.attrs['Hidden'] === 'true')
            continue;
        const entry = {
            name: optionalAttribute(member, 'Name', ''),
            dataType: optionalAttribute(member, 'DataType', ''),
        };
        const dimension = optionalAttribute(member, 'Dimension', '0');
        if (dimension !== '0')
            entry.dimension = Number.parseInt(dimension, 10);
        const description = descriptionOf(member);
        if (description !== '')
            entry.description = description;
        const radix = presentAttribute(member, 'Radix');
        if (radix !== undefined)
            entry.radix = radix;
        results.push(entry);
    }
    return results;
}

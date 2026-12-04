/**
 * Add-on-instruction reader.
 *
 * An AOI carries both its interface — parameters and local tags — and its
 * internal logic, and both are reported together because an instruction is only
 * usable when its pins and its behavior are known.
 */
import { descriptionOf } from "./module.js";
import { elementChildren, firstChild, optionalAttribute } from "./xml.js";
import { routineBody } from "./routines.js";
/**
 * List the add-on instructions the controller defines.
 *
 * @param document - The parsed project.
 * @returns One entry per instruction, in written order.
 */
export function listAois(document) {
    return document.aois.map(aoi => ({ name: aoi.name, description: aoi.description, revision: aoi.revision, ...(aoi.safety === true ? { safety: true } : {}) }));
}
/**
 * Read every add-on instruction, with its interface and internal logic.
 *
 * @param document - The parsed project.
 * @returns One definition per instruction, in written order.
 */
export function getAois(document) {
    return document.aois;
}
/**
 * Read one add-on instruction, with its interface and internal logic.
 *
 * @param document - The parsed project.
 * @param name - Instruction name.
 * @returns The definition, or undefined when the controller does not define
 * that instruction.
 */
export function getAoi(document, name) {
    return document.aois.find(aoi => aoi.name === name);
}
/**
 * Read every add-on instruction definition of a controller.
 *
 * @param controller - The controller element.
 * @returns The definitions, in written order.
 */
export function buildAois(controller) {
    return aoiElements(controller).map(aoi => ({
        name: optionalAttribute(aoi, 'Name', ''),
        description: descriptionOf(aoi),
        revision: optionalAttribute(aoi, 'Revision', ''),
        ...(optionalAttribute(aoi, 'Class', '') === 'Safety' ? { safety: true } : {}),
        ...(aoi.name === 'EncodedData' ? { protected: true } : {}),
        vendor: optionalAttribute(aoi, 'Vendor', ''),
        parameters: aoiParameters(aoi),
        localTags: aoiLocalTags(aoi),
        routines: aoiRoutines(aoi),
    }));
}
/** The `<AddOnInstructionDefinition>` elements, in written order. */
function aoiElements(controller) {
    const definitions = firstChild(controller, 'AddOnInstructionDefinitions');
    if (definitions === undefined)
        return [];
    // A vendor or source-protected AOI is written as EncodedData with the type in an attribute. Missing
    // those made a production project report a declared ProSoft AOI as an uncatalogued instruction.
    const plain = elementChildren(definitions, 'AddOnInstructionDefinition');
    const encoded = elementChildren(definitions, 'EncodedData')
        .filter(element => optionalAttribute(element, 'EncodedType', '') === 'AddOnInstructionDefinition');
    return [...plain, ...encoded];
}
/** One instruction's parameters, in written order. */
function aoiParameters(aoi) {
    const parameters = firstChild(aoi, 'Parameters');
    if (parameters === undefined)
        return [];
    const results = [];
    for (const parameter of elementChildren(parameters, 'Parameter')) {
        const entry = {
            name: optionalAttribute(parameter, 'Name', ''),
            dataType: optionalAttribute(parameter, 'DataType', ''),
            usage: optionalAttribute(parameter, 'Usage', ''),
        };
        const description = descriptionOf(parameter);
        if (description !== '')
            entry.description = description;
        if (parameter.attrs['Required'] === 'true')
            entry.required = true;
        if (parameter.attrs['Visible'] === 'false')
            entry.visible = false;
        const tagType = parameter.attrs['TagType'];
        if (tagType !== undefined)
            entry.tagType = tagType;
        // An alias parameter points into a tag array; without it the parameter looks self-contained.
        const aliasFor = parameter.attrs['AliasFor'];
        if (aliasFor !== undefined)
            entry.aliasFor = aliasFor;
        results.push(entry);
    }
    return results;
}
/** One instruction's local tags, in written order. */
function aoiLocalTags(aoi) {
    const localTags = firstChild(aoi, 'LocalTags');
    if (localTags === undefined)
        return [];
    const results = [];
    for (const localTag of elementChildren(localTags, 'LocalTag')) {
        const entry = {
            name: optionalAttribute(localTag, 'Name', ''),
            dataType: optionalAttribute(localTag, 'DataType', ''),
        };
        const description = descriptionOf(localTag);
        if (description !== '')
            entry.description = description;
        results.push(entry);
    }
    return results;
}
/** One instruction's internal routines with their bodies decoded. */
function aoiRoutines(aoi) {
    const name = optionalAttribute(aoi, 'Name', '');
    return rawAoiRoutines(aoi).map(routine => routineBody(name, routine));
}
/** One instruction's `<Routine>` elements, in written order. */
function rawAoiRoutines(aoi) {
    const routines = firstChild(aoi, 'Routines');
    return routines === undefined ? [] : elementChildren(routines, 'Routine');
}

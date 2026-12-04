/**
 * Add-on-instruction reader.
 *
 * An AOI carries both its interface — parameters and local tags — and its
 * internal logic, and both are reported together because an instruction is only
 * usable when its pins and its behavior are known.
 */
import type { L5xAoiDefinition, L5xAoiInfo, L5xDocument } from './types.ts';
import { type XmlElement } from './xml.ts';
/**
 * List the add-on instructions the controller defines.
 *
 * @param document - The parsed project.
 * @returns One entry per instruction, in written order.
 */
export declare function listAois(document: L5xDocument): readonly L5xAoiInfo[];
/**
 * Read every add-on instruction, with its interface and internal logic.
 *
 * @param document - The parsed project.
 * @returns One definition per instruction, in written order.
 */
export declare function getAois(document: L5xDocument): readonly L5xAoiDefinition[];
/**
 * Read one add-on instruction, with its interface and internal logic.
 *
 * @param document - The parsed project.
 * @param name - Instruction name.
 * @returns The definition, or undefined when the controller does not define
 * that instruction.
 */
export declare function getAoi(document: L5xDocument, name: string): L5xAoiDefinition | undefined;
/**
 * Read every add-on instruction definition of a controller.
 *
 * @param controller - The controller element.
 * @returns The definitions, in written order.
 */
export declare function buildAois(controller: XmlElement): readonly L5xAoiDefinition[];

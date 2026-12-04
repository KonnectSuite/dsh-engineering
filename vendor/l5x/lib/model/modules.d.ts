/**
 * I/O module reader.
 *
 * A module's slot is its first port's `Address`: that is what the export writes
 * for a chassis-mounted module, and it is the value an operator reads off the
 * chassis. A module the controller does not own directly names its parent
 * instead, and an empty parent means the controller itself.
 */
import type { L5xDocument, L5xModule } from './types.ts';
import { type XmlElement } from './xml.ts';
/**
 * List the controller's I/O modules.
 *
 * @param document - The parsed project.
 * @returns One entry per module, in written order.
 */
export declare function listModules(document: L5xDocument): readonly L5xModule[];
/**
 * Read every I/O module of a controller.
 *
 * @param controller - The controller element.
 * @returns The modules, in written order.
 */
export declare function buildModules(controller: XmlElement): readonly L5xModule[];

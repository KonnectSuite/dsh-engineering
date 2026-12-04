/**
 * Routine reader — ladder as NeutralText with rung comments, Structured Text
 * as its lines.
 *
 * A ladder rung is returned as the compact NeutralText the export already
 * stores, e.g. `XIC(Motor_Start)XIO(Motor_Fault)OTE(Motor_Run);`, which is what
 * makes one rung a single readable line instead of its graphical XML. Any other
 * routine language is reported by name rather than decomposed.
 */
import type { L5xDocument, L5xRoutine, L5xRoutineInfo, L5xRung } from './types.ts';
import { type XmlElement } from './xml.ts';
/**
 * List routines with the size of each body.
 *
 * The listing names the program, so a caller can pass the name back to
 * {@link getRoutine}. Only the count for the routine's own language is
 * reported, which is why at most one count is ever present.
 *
 * @param document - The parsed project.
 * @param program - Program name to restrict to; empty or omitted keeps every program.
 * @returns One entry per routine, in written order.
 */
export declare function listRoutines(document: L5xDocument, program?: string): readonly L5xRoutineInfo[];
/**
 * Read one routine's body.
 *
 * @param document - The parsed project.
 * @param program - Program holding the routine.
 * @param routineName - Routine name.
 * @returns The routine, or undefined when that program has no such routine.
 */
export declare function getRoutine(document: L5xDocument, program: string, routineName: string): L5xRoutine | undefined;
/**
 * Read every program's routines of a controller.
 *
 * @param controller - The controller element.
 * @returns The routines, in program then written order.
 */
export declare function buildRoutines(controller: XmlElement): readonly L5xRoutine[];
/**
 * Decode one routine element's body.
 *
 * Add-on instructions read their internal routines through this, so an AOI's
 * ladder and Structured Text are decoded exactly as a program's are.
 *
 * @param owner - Program or add-on instruction the routine belongs to.
 * @param routine - The `<Routine>` element.
 * @returns The routine with its body decoded.
 */
export declare function routineBody(owner: string, routine: XmlElement): L5xRoutine;
/**
 * The numbered lines of a Structured Text body.
 *
 * An empty body has no lines: the reader joins the export's lines with `\n`, so
 * a body of no lines and a body of one empty line both read as `''`, and the
 * export's own line count is what a listing reports.
 *
 * @param code - A Structured Text body.
 * @returns One entry per line, numbered from zero in body order.
 */
export declare function splitLines(code: string): readonly {
    readonly number: number;
    readonly text: string;
}[];
/**
 * One ladder routine's rungs, as NeutralText with their comments.
 *
 * @param routine - The `<Routine>` element of a ladder routine.
 * @returns One entry per rung, in written order.
 */
export declare function decodeRungs(routine: XmlElement): readonly L5xRung[];

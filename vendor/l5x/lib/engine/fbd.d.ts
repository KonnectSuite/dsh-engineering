/**
 * Function Block Diagram structure, checked the way Studio checks it.
 *
 * An FBD routine is a graph: elements carry an `ID`, and `<Wire FromID=".."
 * ToID="..">` elements connect them. The export states no rule for that graph, so
 * a diagram that Studio refuses looks exactly like one it accepts — a wire
 * pointing at an element that does not exist, two output references writing the
 * same tag, a connector with nothing on the other side.
 *
 * These checks are structural only. They read the decoded nodes
 * (`L5xRoutineBody` of type `FBD`), which is what the reader already parsed for
 * references, so no new XML is walked and an SFC routine is never touched: its
 * `DirectedLink` elements are a different language with different rules.
 *
 * @module dsh-engineering-l5x/engine/fbd
 */
import type { L5xRoutine } from '../model/types.ts';
/** One structural problem in a diagram. */
export interface DiagramFinding {
    /** Stable rule id, kept in the vocabulary the rest of the checks use. */
    readonly rule: string;
    /** A diagram Studio will not accept is critical; a doubtful one is a warning. */
    readonly severity: 'info' | 'warning' | 'critical';
    /** What is wrong, in the reader's terms. */
    readonly message: string;
    /** The elements the finding is about. */
    readonly evidence: unknown;
    /** How sure the structural check is. */
    readonly confidence: 'high' | 'medium' | 'low';
}
/**
 * Check one Function Block Diagram routine.
 *
 * @param routine - A routine whose body has already been decoded as `FBD`.
 * @returns One finding per structural problem, in element order.
 */
export declare function validateDiagram(routine: L5xRoutine): readonly DiagramFinding[];
/**
 * Check one Sequential Function Chart routine.
 *
 * A chart is a step/transition graph plus links; the export never states reachability, so this
 * checks only what it records: link targets, and the initial-step markers a chart needs to start.
 *
 * @param routine - A routine whose body has already been decoded as `SFC`.
 * @returns One finding per structural problem, in element order.
 */
export declare function validateSfcDiagram(routine: L5xRoutine): readonly DiagramFinding[];

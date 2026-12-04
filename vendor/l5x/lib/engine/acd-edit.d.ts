import { type ProjectSnapshot } from '../session.ts';
export declare function controllerContent(project: ProjectSnapshot, ignoreModifiedDate?: boolean, ignoreEncodedPayload?: boolean): string;
/** Validate one edited routine component for review in the user's IDE.
 * @param baseline - original routine export from Studio.
 * @param draft - unchanged-on-disk proposal derived from that export.
 * @param program - intended containing program.
 * @param routine - intended existing routine.
 * @returns import target and source identity; no Studio import or controller operation occurs.
 */
export declare function studioRoutineImportPlan(baseline: ProjectSnapshot, draft: ProjectSnapshot, program: string, routine: string): object;
export declare function routineEditPlan(baseline: ProjectSnapshot, draft: ProjectSnapshot, program: string, routine: string): {
    xpath: string;
};

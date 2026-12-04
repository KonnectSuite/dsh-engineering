/** Exact source-citation checks for model-authored engineering findings. */
import { type ProjectSnapshot } from '../session.ts';
/** Verify exact names, locations and quotes without certifying their interpretation.
 * @param project - hash-checked export snapshot.
 * @param request - JSON array of program/routine/quote citations with rung or zero-based ST line; AOI programs use AOI::Name.
 * @returns source identity and per-citation results; no controller or network contact.
 */
export declare function verifyReviewEvidence(project: ProjectSnapshot, request: string): object;

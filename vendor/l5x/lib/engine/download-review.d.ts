import { type Change } from './review.ts';
import { type ProjectSnapshot } from '../session.ts';
export interface DownloadReview {
    readonly baseline_sha256: string;
    readonly source_sha256: string;
    readonly controller: string;
    readonly processor_type: string;
    readonly change_count: number;
    readonly changes: readonly Change[];
    readonly safety_changed: boolean;
    readonly eligible: boolean;
    readonly blockers: readonly string[];
}
/** This review is a release gate, not a claim that the machine is safe to run. */
export declare function reviewDownloadSource(baseline: ProjectSnapshot, source: ProjectSnapshot): DownloadReview;

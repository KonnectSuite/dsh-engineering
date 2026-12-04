/** Shared static source analysis. Connections express dependencies, never runtime causality. */
import type { L5xDocument } from '../model/types.ts';
import type { ProjectSnapshot } from '../session.ts';
/** Stable location within the source snapshot identified by its project hash. */
export interface SourceLocation {
    readonly scope: string;
    readonly routine: string;
    readonly language: string;
    readonly rung?: number;
    readonly line?: number;
    readonly start: number;
    readonly end: number;
}
/** One source occurrence, with an operand classification and declaration resolution. */
export interface ParsedReference extends SourceLocation {
    readonly symbol: string;
    readonly canonical?: string;
    readonly access: 'read' | 'write' | 'read_write' | 'call' | 'unknown';
    readonly instruction?: string;
    readonly indices_verified: boolean;
    readonly context: string;
}
/** A located limitation that prevents a claim of complete static coverage. */
export interface AnalysisLimitation {
    readonly scope: string;
    readonly routine: string;
    readonly rung?: number;
    readonly offset?: number;
    readonly reason: string;
}
/** Edge evidence uses indices into the containing analysis's reference array. */
export interface DependencyEdge {
    readonly from: string;
    readonly to: string;
    readonly kind: 'operand' | 'condition_candidate';
    readonly evidence: readonly number[];
}
/** Shared result for model tools and other consumers. */
export interface ProjectAnalysis {
    readonly project_id: string;
    readonly source_sha256: string;
    readonly references: readonly ParsedReference[];
    readonly dependencies: readonly DependencyEdge[];
    readonly limitations: readonly AnalysisLimitation[];
    readonly static_complete: boolean;
    readonly runtime_causality_verified: false;
}
/** Deployment limits prevent dense logic from producing unbounded reference and edge arrays. */
export interface AnalysisBounds {
    readonly references: number;
    readonly edges: number;
}
/** Registry version changes when operand roles change. It does not certify controller availability. */
export declare const SEMANTICS_VERSION = 1;
/** Build source-positioned references and conservative local dependency edges once per snapshot.
 * @param project - Immutable export snapshot.
 * @param bounds - Inclusive reference and edge limits; truncation makes coverage incomplete.
 * @returns Shared analysis with located limitations and source identity.
 */
export declare function analyzeProject(project: ProjectSnapshot, bounds: AnalysisBounds): ProjectAnalysis;
/** Read exported task scheduling, program entry routines and parsed JSR/AOI call locations.
 * @param project - Immutable selected export.
 * @param limits - Deployment bounds for graph size and source analysis.
 * @returns A bounded execution graph; declared scheduling is not observed scan execution.
 */
export declare function executionGraph(project: ProjectSnapshot, limits: TraceLimits): {
    project_id: string;
    source_sha256: string;
    nodes: {
        identity: string;
        kind: "task" | "program" | "routine" | "aoi";
        declared: boolean;
    }[];
    edges: {
        from: string;
        to: string;
        kind: "schedules" | "entry" | "call";
        evidence?: ParsedReference;
    }[];
    truncated: boolean;
    unscheduled_programs: string[];
    static_complete: boolean;
    runtime_execution_verified: boolean;
};
/** Bounds for a breadth-first static dependency traversal. */
export interface TraceLimits {
    readonly depth: number;
    readonly nodes: number;
    readonly edges: number;
    readonly analysis: AnalysisBounds;
}
/** Trace dependencies or dependents, returning every stopping reason.
 * @param project - Immutable selected source.
 * @param symbol - Selected tag address.
 * @param scope - Its resolution scope.
 * @param direction - Upstream sources or downstream impact.
 * @param limits - Validated deployment bounds.
 * @returns Bounded graph with source-linked edges, coverage and truncation indicators.
 */
export declare function traceDependencies(project: ProjectSnapshot, symbol: string, scope: string, direction: 'upstream' | 'downstream', limits: TraceLimits): {
    truncated: boolean;
    static_complete: boolean;
    runtime_causality_verified: boolean;
    limitations: AnalysisLimitation[];
    limitations_total: number;
    limitations_truncated: boolean;
    project_id: string;
    source_sha256: string;
    resolution: import("./tag-resolution.ts").TagResolution;
    nodes: never[];
    edges: never[];
} | {
    truncated: boolean;
    static_complete: boolean;
    runtime_causality_verified: boolean;
    limitations: AnalysisLimitation[];
    limitations_total: number;
    limitations_truncated: boolean;
    project_id: string;
    source_sha256: string;
    resolution: import("./tag-resolution.ts").TagResolution;
    direction: "upstream" | "downstream";
    nodes: {
        symbol: string;
        depth: number;
    }[];
    edges: {
        evidence: ParsedReference[];
        from: string;
        to: string;
        kind: "operand" | "condition_candidate";
    }[];
};
/** Program names whose logic is safety: declared safety, named "safety", or scheduled by a safety task. */
export declare function safetyProgramNames(document: L5xDocument): ReadonlySet<string>;

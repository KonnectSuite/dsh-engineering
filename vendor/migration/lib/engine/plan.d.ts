/**
 * The resumable migration plan.
 *
 * A migration is a sequence of gates, and the expensive part is remembering
 * which gate passed and on what evidence. The plan is a JSON document in the
 * workspace (`.migration/plan.json` by default): decisions the engineer made,
 * the stages and their state, the exceptions that remain, and the files each
 * claim rests on. Nothing here touches a controller or claims a migration is
 * correct; it records what was decided and what was proved.
 *
 * @module dsh-engineering-migration/engine/plan
 */
/** The stages, in the order they gate each other. */
export declare const STAGES: readonly [{
    readonly id: "intake";
    readonly title: "Interview the engineer and record the decisions";
}, {
    readonly id: "assess";
    readonly title: "Read the legacy project headlessly";
}, {
    readonly id: "convert";
    readonly title: "Run the migration wizard and keep the L5K";
}, {
    readonly id: "lint";
    readonly title: "Lint the L5K and repair a copy";
}, {
    readonly id: "import";
    readonly title: "Import into Studio and export the L5X";
}, {
    readonly id: "compare";
    readonly title: "Compare the legacy structure with the Logix export";
}, {
    readonly id: "engineer";
    readonly title: "Resolve the exceptions and prove each rewrite by build";
}, {
    readonly id: "commission";
    readonly title: "Commission, then baseline the source, ACD and L5X";
}];
/** One stage identifier. */
export type StageId = typeof STAGES[number]['id'];
/** A stage state. */
export type StageStatus = 'pending' | 'active' | 'done' | 'blocked';
/** The five decisions no migration can start without. */
export interface PlanDecisions {
    readonly target_cpu?: string;
    readonly target_revision?: number;
    readonly io_strategy?: string;
    readonly hmi_scope?: string;
    readonly acceptance?: string;
}
/** Which legacy file the plan is about. */
export interface PlanSource {
    readonly family: 'slc500' | 'plc5' | 'unknown';
    readonly path: string;
    /** SHA-256 of the file when the caller recorded one. */
    readonly sha256?: string;
}
/** One stage and its evidence. */
export interface PlanStage {
    readonly id: StageId;
    readonly status: StageStatus;
    readonly evidence: readonly string[];
    readonly note?: string;
}
/** One remaining difference, and what is being done about it. */
export interface PlanException {
    readonly id: string;
    readonly kind: string;
    readonly description: string;
    readonly rationale: string;
    readonly status: 'open' | 'accepted' | 'fixed';
}
/** The whole document. */
export interface MigrationPlan {
    readonly schema: 1;
    readonly project: string;
    readonly created: string;
    readonly updated: string;
    readonly source: PlanSource;
    readonly decisions: PlanDecisions;
    readonly stages: readonly PlanStage[];
    readonly exceptions: readonly PlanException[];
}
/** Build a fresh plan: every stage pending, no decisions yet. */
export declare function createPlan(input: {
    readonly project: string;
    readonly source: PlanSource;
    readonly now?: string;
}): MigrationPlan;
/** Validate the decisions a caller passed, and reject nonsense. */
export declare function readDecisions(raw: Readonly<Record<string, unknown>>): PlanDecisions;
/** The questions the plan still cannot answer. */
export declare function openQuestions(plan: MigrationPlan): readonly string[];
/** The first stage that is not done. */
export declare function currentStage(plan: MigrationPlan): StageId | undefined;
/** `blocked` before the interview is complete, `done` after commissioning, else `active`. */
export declare function planState(plan: MigrationPlan): 'blocked' | 'active' | 'done';
/** What the caller should do next. */
export declare function nextAction(plan: MigrationPlan): string;
/** Add or replace one decision; the plan keeps no half-answered question. */
export declare function withDecisions(plan: MigrationPlan, decisions: PlanDecisions, now?: string): MigrationPlan;
/** Set one stage, recording the evidence that lets the gate pass. */
export declare function withStage(plan: MigrationPlan, id: StageId, status: StageStatus, evidence?: readonly string[], note?: string, now?: string): MigrationPlan;
/** Append an exception, or replace one with the same id. */
export declare function withException(plan: MigrationPlan, exception: PlanException, now?: string): MigrationPlan;
/** Read a plan document, refusing anything that is not one. */
export declare function parsePlan(text: string): MigrationPlan;
/** A one-line summary of the plan. */
export declare function summarize(plan: MigrationPlan): string;

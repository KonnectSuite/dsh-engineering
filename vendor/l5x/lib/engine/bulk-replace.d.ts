import type { ProjectSnapshot } from '../session.ts';
/** One operand of the replacement instruction: copy a found operand or write a literal. */
export interface OperandSpec {
    /** Copy operand N (0-based) from each found instruction. */
    readonly source?: number;
    /** Write this literal text as the operand. */
    readonly value?: string;
}
/** What the caller asked to replace, and with what. */
export interface BulkReplaceRequest {
    /** Instruction mnemonic to find, e.g. "OSR". */
    readonly instruction: string;
    /** Replacement mnemonic, e.g. "ONS". */
    readonly to: string;
    /** The replacement instruction's operands, in written order. */
    readonly operands: readonly OperandSpec[];
    /** Optional program filter; default scans every program routine. */
    readonly program?: string;
}
/** One changed rung: its export number, the text before, and the validated text after. */
export interface BulkSite {
    readonly program: string;
    readonly routine: string;
    readonly rung: number;
    readonly before: string;
    /** The spliced rung, already through `checkRungText`. */
    readonly after: string;
}
/** What one scan found. */
export interface BulkScan {
    readonly sites: readonly BulkSite[];
    /** Total instruction instances found — one rung can carry more than one. */
    readonly instances: number;
    readonly scannedRoutines: number;
    readonly scannedRungs: number;
    /** Instruction instances in AOI routines: reported, never staged — the draft edits program routines. */
    readonly aoiInstances: readonly {
        readonly aoi: string;
        readonly routine: string;
        readonly count: number;
    }[];
    /** Rungs whose text did not parse; reported, never silently skipped. */
    readonly unparseable: readonly {
        readonly program: string;
        readonly routine: string;
        readonly rung: number;
    }[];
}
/**
 * Scan every program routine in the export for one instruction and produce the rewritten
 * rung per site. Refuses the whole request when any site cannot be mapped or validated,
 * so a partial batch never reaches the draft.
 */
export declare function scanInstructionSites(project: ProjectSnapshot, request: BulkReplaceRequest): BulkScan;

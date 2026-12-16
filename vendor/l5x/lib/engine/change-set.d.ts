import { type LadderNode } from './logic-syntax.ts';
import { type ProjectSnapshot } from '../session.ts';
/** One block on an inserted FBD sheet: an instance tag, its structure and visible pins. */
export interface FbdBlockOp {
    readonly id: number;
    readonly type: string;
    readonly tag: string;
    readonly structure: string;
    readonly pins: readonly string[];
    readonly x?: number;
    readonly y?: number;
}
/** One reference on the sheet: an input tag or an output tag. */
export interface FbdRefOp {
    readonly id: number;
    readonly direction: 'in' | 'out';
    readonly tag: string;
    readonly x?: number;
    readonly y?: number;
}
/** One wire: references and blocks by id, with the pin named on the block side. */
export interface FbdWireOp {
    readonly from: number;
    readonly to: number;
    readonly from_pin?: string;
    readonly to_pin?: string;
}
/** One step on an inserted SFC chart. */
export interface SfcStepOp {
    readonly id: number;
    readonly name: string;
    readonly initial?: boolean;
    readonly x?: number;
    readonly y?: number;
    readonly actions?: readonly {
        readonly id: number;
        readonly name: string;
        readonly qualifier: string;
        readonly boolean?: boolean;
    }[];
}
/** One transition, with its condition written as Structured Text lines. */
export interface SfcTransitionOp {
    readonly id: number;
    readonly name: string;
    readonly condition: string;
    readonly x?: number;
    readonly y?: number;
}
/** One directed link between a step and a transition. */
export interface SfcLinkOp {
    readonly from: number;
    readonly to: number;
    readonly show?: boolean;
}
/** One SFC tag to create: a step or action structure, or a BOOL transition tag. */
export interface SfcTagOp {
    readonly scope: string;
    readonly name: string;
    readonly kind: 'step' | 'transition' | 'action';
    readonly initial?: boolean;
}
/** One member of a data type this change set declares: a scalar, a structure, or an earlier declared type. */
export interface UdtMemberOp {
    readonly name: string;
    readonly data_type: string;
    readonly description: string;
    /** One array dimension, written as Studio writes it: `Dimension="4"`. */
    readonly dimensions?: string;
}
type Operation = {
    readonly operation: 'replace_rung';
    readonly program: string;
    readonly routine: string;
    readonly rung: number;
    readonly text: string;
    readonly comment?: string;
} | {
    readonly operation: 'delete_rung';
    readonly program: string;
    readonly routine: string;
    readonly rung: number;
} | {
    readonly operation: 'insert_rung';
    readonly program: string;
    readonly routine: string;
    readonly rung: number;
    readonly text: string;
    readonly before_rung?: number;
    readonly comment?: string;
} | {
    readonly operation: 'set_rung_comment';
    readonly program: string;
    readonly routine: string;
    readonly rung: number;
    readonly comment: string;
} | {
    readonly operation: 'replace_st';
    readonly program: string;
    readonly routine: string;
    readonly code: string;
} | {
    readonly operation: 'add_routine';
    readonly program: string;
    readonly name: string;
    readonly language: 'RLL' | 'ST' | 'FBD' | 'SFC';
    readonly code: string;
} | {
    readonly operation: 'add_tag';
    readonly scope: string;
    readonly name: string;
    readonly data_type: string;
    readonly value?: number;
    readonly dimensions?: string;
    readonly external_access?: string;
    readonly description: string;
} | {
    readonly operation: 'set_tag_description';
    readonly scope: string;
    readonly name: string;
    readonly description: string;
} | {
    readonly operation: 'add_udt_member';
    readonly udt: string;
    readonly name: string;
    readonly data_type: string;
    readonly description: string;
} | {
    readonly operation: 'set_udt_description';
    readonly udt: string;
    readonly description: string;
} | {
    readonly operation: 'set_udt_member_description';
    readonly udt: string;
    readonly member: string;
    readonly description: string;
} | {
    readonly operation: 'add_sfc_tag';
    readonly scope: string;
    readonly name: string;
    readonly kind: 'step' | 'transition' | 'action';
    readonly initial?: boolean;
} | {
    readonly operation: 'insert_sfc_sheet';
    readonly program: string;
    readonly routine: string;
    readonly steps: readonly SfcStepOp[];
    readonly transitions: readonly SfcTransitionOp[];
    readonly links: readonly SfcLinkOp[];
} | {
    readonly operation: 'insert_fbd_sheet';
    readonly program: string;
    readonly routine: string;
    readonly sheet: number;
    readonly blocks: readonly FbdBlockOp[];
    readonly refs: readonly FbdRefOp[];
    readonly wires: readonly FbdWireOp[];
} | {
    readonly operation: 'add_udt';
    readonly name: string;
    readonly description: string;
    readonly members: readonly UdtMemberOp[];
} | {
    readonly operation: 'add_program';
    readonly name: string;
    readonly description: string;
    readonly language: 'RLL' | 'ST' | 'FBD' | 'SFC';
} | {
    readonly operation: 'schedule_program';
    readonly program: string;
    readonly task: string;
};
/** Compact contract returned with validation errors and embedded in tool descriptions. */
export declare const CHANGE_SET_HELP = "Operations (each also needs \"operation\"):\nreplace_rung {program,routine,rung,text,comment?}\ninsert_rung {program,routine,rung,text,before_rung?,comment?} \u2014 rung is the position the new rung takes (0..count); rungs below it renumber\ndelete_rung {program,routine,rung}\nset_rung_comment {program,routine,rung,comment}\nreplace_st {program,routine,code}\nadd_routine {program,name,language:\"RLL\"|\"ST\"|\"FBD\"|\"SFC\",code} \u2014 an FBD routine takes an empty code; add sheets with insert_fbd_sheet\nadd_sfc_tag {scope,name,kind:\"step\"|\"transition\"|\"action\",initial?} \u2014 creates the SFC_STEP or SFC_ACTION structure tag, or a BOOL transition tag\ninsert_sfc_sheet {program,routine,steps:[{id,name,initial?,actions?:[{id,name,qualifier,boolean?}]}],transitions:[{id,name,condition}],links:[{from,to,show?}]} \u2014 one initial step, condition is Structured Text\ninsert_fbd_sheet {program,routine,sheet,blocks,refs,wires} \u2014 blocks {id,type,tag,structure,pins}, refs {id,direction,tag}, wires {from,to,from_pin?,to_pin?}; the block tag must carry the structure type Studio expects (FBD_MATH for ADD)\nadd_tag {scope,name,data_type,description,value? scalar or TIMER/COUNTER preset, dimensions? \"4 2\", external_access? \"Read/Write\"|\"Read Only\"|\"None\"}\nset_tag_description {scope,name,description}\nadd_udt {name,description?,members:[{name,data_type,description?,dimensions?}]} \u2014 a new standard data type; a member may name a scalar, a built-in structure or a type this set already declares\nadd_udt_member {udt,name,data_type,description}\nset_udt_description {udt,description}\nset_udt_member_description {udt,member,description}\nadd_program {name,description?,language?:\"RLL\"|\"ST\"|\"FBD\"|\"SFC\"} \u2014 a new program whose MainRoutine starts empty; fill it with add_routine bodies, then schedule it\nschedule_program {program,task} \u2014 add a declared program to an existing task; an unscheduled program does not run\nIdentifiers are at most 40 characters. Example: {\"version\":1,\"operations\":[{\"operation\":\"add_tag\",\"scope\":\"controller\",\"name\":\"SP_Start\",\"data_type\":\"REAL\",\"value\":80,\"description\":\"Start threshold\"}]}";
/** Limits are resolved by the plugin's configuration before tools call this module. */
export interface ChangeSetLimits {
    readonly operations: number;
    readonly bytes: number;
}
/**
 * Refuse rung text Studio cannot compile as written.
 *
 * The draft path and the change-set path both write NeutralText into a routine,
 * so both check it here: malformed structure, an unconnected `?` pasted out of a
 * Studio routine, and a rung whose right power rail is fed by a read-only
 * instruction (`RxCMP_E_AUDIT_OUTPUTS` in Studio). Text copied out of a routine is
 * accepted as pasted: no terminator, no parentheses, `BST` … `NXB` … `BND` branches.
 */
export declare function checkRungText(text: string): {
    nodes: readonly LadderNode[];
    text: string;
};
/** One prepared draft and its review data. */
export interface PreparedChangeSet {
    readonly xml: string;
    readonly operations: readonly Operation[];
    readonly source_sha256: string;
    readonly draft_sha256: string;
    readonly diff: unknown;
    readonly checks: unknown;
    readonly validation: {
        readonly xml: string;
        readonly studio_import: string;
        readonly studio_build: string;
        readonly behavior: string;
    };
    readonly prepared: 'computed' | 'cache';
}
/** Prepare every operation in memory, without writing a draft or touching Studio.
 * @param project - Hash-verified baseline.
 * @param request - Version-1 JSON change set.
 * @param limits - Validated operation and draft-size limits.
 * @returns Draft text and review data; malformed, unsupported or protected changes throw.
 */
export declare function prepareChangeSet(project: ProjectSnapshot, request: string, limits: ChangeSetLimits): PreparedChangeSet;
/** One changed data type as a Studio Data Type import component.
 * @param project - Hash-verified baseline.
 * @param request - Version-1 JSON change set holding one or more UDT operations.
 * @returns Component L5X text plus the type-level difference; no file is written.
 */
export declare function prepareUdtComponent(project: ProjectSnapshot, request: string): {
    xml: string;
    operations: readonly Operation[];
    udt: string;
    source_sha256: string;
    component_sha256: string;
    changes: {
        before: import("../model/types.ts").L5xUdt;
        after: import("../model/types.ts").L5xUdt;
    };
    validation: {
        xml: string;
        studio_import: "not_run";
    };
};
/**
 * One FBD sheet, in the shape Studio writes and accepts.
 *
 * Verified against Logix Designer 37: a block is an instance, so its tag must carry the block's
 * structure type (FBD_MATH for ADD); input wires name ToParam, output wires name FromParam.
 */
export declare function fbdSheetXml(operation: Extract<Operation, {
    operation: 'insert_fbd_sheet';
}>): string;
/**
 * One SFC chart in the shape Studio writes: steps with optional actions, transitions with a
 * Structured Text condition, and directed links. Studio adds no Sheet element here.
 *
 * Positions are presentation, not structure, so Studio accepts a chart whose steps all land on one
 * point - it simply draws one box on top of the other. The defaults therefore lay the chart out the
 * way Studio does: steps down the sheet at a 200 pitch, each transition between the steps it links.
 * An explicit x/y still wins.
 */
export declare function sfcChartXml(operation: Extract<Operation, {
    operation: 'insert_sfc_sheet';
}>): string;
export {};

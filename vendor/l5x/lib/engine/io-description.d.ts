/**
 * I/O module and channel descriptions.
 *
 * A module's own `<Description>` and its per-channel comments/engineering units live
 * inside `<InputTag>`/`<OutputTag>` of the connection. Studio writes channel text as
 * `<Comment Operand=".CH00.DATA">` (analog) or `<Comment Operand=".PT00.DATA">` (digital),
 * and the unit label beside it as `<EngineeringUnit Operand="...">`.
 *
 * A full L5X import was observed to abort with XMLSrv_E_IMPORT_ABORTED_NO_CHANGES on a
 * real project, while the SDK's partial import accepts a module target. This module builds
 * the small module-target export that bridge command `edit-modules` imports.
 */
import { type ProjectSnapshot } from '../session.ts';
export interface IoChannelPatch {
    /** Zero-based channel or point index, when the operand is not given. */
    readonly channel?: number;
    /** Exact operand, for example `.CH00.DATA` or `.PT00.DATA`. */
    readonly operand?: string;
    readonly description?: string;
    readonly engineering_units?: string;
}
export interface IoDescriptionPatch {
    readonly module: string;
    readonly description?: string;
    readonly channels?: readonly IoChannelPatch[];
}
export interface IoPointDescription {
    readonly operand: string;
    readonly index: number;
    readonly description: string;
    readonly engineering_units: string;
}
export interface IoModuleDescription {
    readonly name: string;
    readonly description: string;
    readonly points: readonly IoPointDescription[];
}
export interface IoChannelChange {
    readonly operand: string;
    readonly description: string | null;
    readonly engineering_units: string | null;
}
export interface IoDescriptionChange {
    readonly module: string;
    readonly description: string | null;
    readonly channels: readonly IoChannelChange[];
}
export interface IoDescriptionResult {
    readonly output_path: string | null;
    readonly changes: readonly IoDescriptionChange[];
    readonly before_signature: string | null;
    readonly after_signature: string | null;
    readonly signature_removed: boolean;
    readonly applied: boolean;
    readonly log: string;
}
/** Read the module description and every channel/point description in one module. */
export declare function readModuleDescription(xml: string, moduleName: string): IoModuleDescription;
/** Read every named module description and channel/point text, for comparison. */
export declare function moduleDescriptions(xml: string): readonly IoModuleDescription[];
/**
 * Build the module-target export that `edit-modules` imports.
 *
 * Only the requested module is written as `Use="Target"`; the controller is context.
 * Element order inside the module is preserved, and a new `<Description>` is inserted
 * first, where Studio writes it.
 */
export declare function buildModuleEditExport(xml: string, patch: IoDescriptionPatch): {
    readonly xml: string;
    readonly moduleXml: string;
    readonly changes: readonly IoDescriptionChange[];
};
/** Apply module/channel descriptions through the SDK's partial module import. */
export declare function editIoDescriptionsInAcd(acdPath: string, baseline: ProjectSnapshot, patch: IoDescriptionPatch, outputPath: string, exportPath: string, signal?: AbortSignal): Promise<IoDescriptionResult>;

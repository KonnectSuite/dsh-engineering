/**
 * The online-supervised entry's offline half: SDK status, ACD export, L5X
 * verification, routine build into a new ACD, and review-evidence checking.
 *
 * No tool here contacts a controller. Upload, mode change and download belong
 * to the controller tools, which require per-call human approval and are not
 * part of this entry yet.
 *
 * @module dsh-engineering-l5x/tools/studio
 */
import type { ToolDefinition } from '../core/tool.ts';
import type { ProjectSession } from '../session.ts';
import type { StudioState } from '../studio-state.ts';
/**
 * The studio tools, bound to one chat's projects and export provenance.
 *
 * @param session - Project handles for the calling chat.
 * @param state - ACD export records for the calling chat.
 * @returns Tool definitions in registration order.
 */
export declare function studioTools(session: ProjectSession, state: StudioState): readonly ToolDefinition[];
/**
 * Why an export belongs to a GuardLogix or Compact GuardLogix safety controller, most specific first.
 *
 * The element form (<SafetyTask>) is what older exports write; newer exports name the task and
 * program in an attribute and mark them with Class="Safety", which the element-only check missed,
 * so the offline build was attempted and aborted with XMLSrv_E_IMPORT_ABORTED_NO_CHANGES.
 */
export declare function safetyEvidence(xml: string): string[];
/** True when the export belongs to a GuardLogix or Compact GuardLogix safety controller. */
export declare function isSafetyProject(xml: string): boolean;
/**
 * Module Names that the Studio SDK importer refuses. A colon in a module Name
 * ("Local:1" as a label) aborted an import of a non-safety project with
 * XMLSrv_E_IMPORT_ABORTED_NO_CHANGES, and no l5x_run_checks rule saw it, so the
 * defect is named here before any build is spent.
 */
export declare function moduleNameDefects(xml: string): string[];
/**
 * Guidance for an import the SDK aborts without producing a change. The public symptom is
 * XMLSrv_E_IMPORT_ABORTED_NO_CHANGES; the observed causes are a safety controller, a signature
 * the importer will not recompute, a baseline that was never exported in-chat, a module
 * Name carrying characters the importer rejects (a colon was observed), and a controller name
 * the SDK still holds from an earlier import. The last one is the failure a caller cannot see:
 * the same file aborts again and again with no diagnostic, so when this chat already imported
 * that name the advice says so instead of listing causes in the abstract.
 *
 * @param text - Build output the abort is detected in.
 * @param context - Controller name of the export and whether this chat imported it before.
 * @returns The advice, or null when the text is not an abort.
 */
export declare function importAbortAdvice(text: string, context?: {
    readonly controllerName?: string;
    readonly repeated?: boolean;
}): string | null;

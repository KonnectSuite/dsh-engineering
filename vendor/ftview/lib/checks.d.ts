/**
 * Structural checks shared by the read and editing entries.
 *
 * @module dsh-engineering-ftview/checks
 */
import type { DisplayFile, TagRow } from './model.ts';
/** One finding the check reports. */
export interface Finding {
    readonly rule: string;
    readonly severity: 'error' | 'warning' | 'info';
    readonly message: string;
    readonly evidence: unknown;
}
/** The application parts the checks read. */
export interface Checkable {
    readonly displays: readonly DisplayFile[];
    readonly tags: readonly TagRow[];
    readonly tagErrors: readonly string[];
    readonly diagnostics: readonly string[];
    /** File names inside `Images/`, needed to prove an image reference resolves. */
    readonly images?: readonly string[];
}
/**
 * Findings from a decoded alarm configuration.
 *
 * The alarm setup names the display the terminal opens when an alarm is
 * annunciated (`display-name`). If that display is not in the application, the
 * terminal has nowhere to show alarms, and no display review would reveal it.
 *
 * @param alarmsXml - Decoded `Alarms.xml` text.
 * @param displayNames - Display names present in the export.
 * @returns Findings for the alarm configuration.
 */
export declare function alarmFindings(alarmsXml: string, displayNames: ReadonlySet<string>): Finding[];
/**
 * Run the structural checks.
 *
 * @param app - Displays, tags and the diagnostics from scanning.
 * @returns Findings in rule order.
 */
export declare function findingsOf(app: Checkable): Finding[];

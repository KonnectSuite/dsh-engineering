/**
 * Alarm configuration review: the triggers and messages in an Alarms.xml, plus
 * the defects a reviewer can act on before a build.
 *
 * The file is the Alarm Import Export Wizard's own output, so nothing here needs
 * Studio, a controller or a terminal. Findings are static evidence only: whether a
 * trigger fires at runtime, and whether an operator understands its message, cannot
 * be proven from this document.
 *
 * @module @aryacode/dsh-engineering-ftview/alarm-report
 */
/** One alarm trigger as the wizard writes it. */
export interface AlarmTrigger {
    readonly id: string;
    readonly expression: string;
    readonly label: string;
    readonly type: string;
    readonly messages: number;
}
/** One message row, joined to its trigger. */
export interface AlarmMessage {
    readonly id: string;
    readonly trigger: string;
    readonly triggerValue: string;
    readonly text: string;
    readonly display: boolean;
    readonly audio: boolean;
}
/** A reviewable defect in the alarm configuration. */
export interface AlarmFinding {
    readonly rule: string;
    readonly severity: 'info' | 'warning';
    readonly subject: string;
    readonly detail: string;
}
/** What the report states and what it cannot prove. */
/** The tag an alarm expression watches, without folder, bit or array suffix. */
export declare function tagOf(expression: string): string;
export interface AlarmReport {
    readonly triggers: readonly AlarmTrigger[];
    readonly messages: readonly AlarmMessage[];
    readonly findings: readonly AlarmFinding[];
    readonly unresolvedTags: readonly string[];
    readonly counts: {
        readonly triggers: number;
        readonly messages: number;
        readonly withoutMessage: number;
        readonly placeholderLabels: number;
        readonly blankTexts: number;
        readonly duplicateExpressions: number;
        readonly orphanMessages: number;
        readonly tagsNotInHmi: number;
    };
}
/**
 * Review one Alarms.xml document.
 *
 * @param xml - The wizard XML.
 * @param hmiTags - Optional HMI tag names; triggers watching anything else are reported as unresolved.
 */
export declare function alarmReport(xml: string, hmiTags?: ReadonlySet<string>): AlarmReport;

/**
 * Audit the wizard defaults that survive in an imported L5X export.
 *
 * The Studio migration wizard converts a legacy project to its own defaults,
 * not to the legacy project's settings: analog channels land on the 0-20
 * engineering-unit range, the old chassis stays declared beside its
 * replacement, modules come through unnamed, and a byte-swap token (`+ S24`)
 * is injected where the legacy instruction addressed a byte-swapped word.
 * None of these fail an import, and none are visible in a build verdict —
 * they change what the machine measures and how the addresses behave.
 *
 * This module reads the export text only: no Studio, no controller, and no
 * claim that a channel reads like the legacy one until it is calibrated.
 *
 * @module dsh-engineering-migration/engine/wizard-audit
 */
/** One wizard-default finding. */
export interface WizardFinding {
    readonly rule: string;
    readonly severity: 'critical' | 'warning' | 'info';
    readonly count: number;
    readonly detail: string;
}
/** The audit of one imported export. */
export interface WizardAudit {
    readonly modules: number;
    readonly rungs: number;
    readonly analogChannels: number;
    readonly findings: readonly WizardFinding[];
}
/**
 * Audit one imported L5X text for the defaults the wizard leaves in place.
 *
 * @param text - decoded L5X export text.
 * @returns module and rung counts plus one finding per wizard-default rule that fired.
 */
export declare function wizardDefaultsAudit(text: string): WizardAudit;

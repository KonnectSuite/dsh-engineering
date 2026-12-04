/**
 * What this host can actually do with FactoryTalk View.
 *
 * The toolset mixes three kinds of capability: exported-file work that runs
 * anywhere, vendor wizards that are separate executables, and wizards that only
 * exist inside a running Studio. Agents should ask this before promising a step.
 *
 * @module dsh-engineering-ftview/capabilities
 */
/** One capability status. */
export type CapabilityStatus = 'available' | 'requires-studio' | 'unverified' | 'missing';
/** Host facts and what each asset path needs. */
export interface Capabilities {
    /** Platform the tools are running on. */
    readonly platform: string;
    /** FactoryTalk View Studio executable, when installed. */
    readonly studio: string | undefined;
    /** Tag Import and Export Wizard executable, when installed. */
    readonly tagWizard: string | undefined;
    /** Installed Gfx schema versions, oldest first. */
    readonly schemas: readonly string[];
    /** Applications present in the public project store. */
    readonly applications: number;
    /** Tag database to CSV. */
    readonly tags: CapabilityStatus;
    /** Alarm configuration to XML. */
    readonly alarms: CapabilityStatus;
    /** Display XML import into an application. */
    readonly import: CapabilityStatus;
    /** Application backup through ApplicationManagerServer. */
    readonly backup: CapabilityStatus;
    /** Live tag values over EtherNet/IP. */
    readonly live: CapabilityStatus;
    /** One line per fact an agent must not guess. */
    readonly notes: readonly string[];
}
/** Locations this detection reads, injectable for tests. */
export interface CapabilityProbe {
    /** `Program Files (x86)` equivalent. */
    readonly programFiles?: string;
    /** Public Documents root. */
    readonly documentsRoot?: string;
    /** Forced sqlcmd path; null means no local SQL tools. */
    readonly sqlcmd?: string | null;
}
/**
 * Read what is installed on this host.
 *
 * @param probe - Optional roots, for tests.
 * @returns Capability matrix.
 */
export declare function capabilities(probe?: CapabilityProbe): Capabilities;

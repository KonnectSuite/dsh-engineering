import type { Application } from './model.ts';
/** One tag declared in the L5X. */
export interface PlcTag {
    readonly name: string;
    readonly dataType: string;
    readonly scope: string;
    /** Product of the declared dimensions, when the tag is an array. */
    readonly dimensions?: number;
}
/** What the L5X reader kept from the export. */
export interface PlcSide {
    readonly tags: readonly PlcTag[];
    readonly texts: readonly string[];
}
/** One HMI tag and what it points at. */
export interface CrossRow {
    readonly hmiTag: string;
    readonly address: string | null;
    readonly plcTag: string | null;
    readonly displays: number;
    readonly alarms: number;
    readonly plcUses: number;
    readonly status: 'linked' | 'root_linked' | 'memory' | 'unlinked' | 'unsupported';
    /** Structural context for a root link: the declared size and the element. */
    readonly note?: string;
}
/** A finding the caller has to act on. */
export interface CrossFinding {
    readonly code: string;
    readonly severity: 'info' | 'warning';
    readonly subject: string;
    readonly detail: string;
}
/** The whole answer. */
export interface CrossReport {
    readonly rows: readonly CrossRow[];
    readonly findings: readonly CrossFinding[];
    readonly counts: {
        readonly hmiTags: number;
        readonly linked: number;
        /** PLC tags a data-table address joins to by its file root. */
        readonly rootLinked: number;
        readonly memory: number;
        readonly unlinked: number;
        readonly unsupported: number;
        readonly plcTags: number;
        readonly plcUnreferencedByHmi: number;
        /** Alarm triggers found in the alarm configuration. */
        readonly alarmTriggers: number;
        /** HMI tags an alarm watches but no display shows. */
        readonly alarmOnly: readonly string[];
        /** Alarm expressions naming a tag the HMI tag CSV does not declare. */
        readonly alarmUnresolved: readonly string[];
    };
}
/** Options for one cross-reference run. */
export interface CrossOptions {
    readonly limit?: number;
    readonly includeMemory?: boolean;
    /** Display file path to text, so the tool decides how files are read. */
    readonly displays?: ReadonlyMap<string, string>;
    /** Alarm configuration XML, when the export carries one. */
    readonly alarms?: string;
}
/** Parse the tag and routine text out of an L5X. */
export declare function readL5x(text: string): PlcSide;
/** Count whole-word occurrences of a name in the texts. */
export declare function uses(texts: readonly string[], name: string): number;
/** One data-table element an HMI address carries past its file root. */
export interface AddressElement {
    /** The element index as written; SLC octal addressing is not reinterpreted. */
    readonly index: number;
    /** The bit within the element, when the address names one. */
    readonly bit?: number;
}
/** The PLC tag an HMI device address points at, or null when it is not a name. */
export declare function addressRoot(address: string | null): {
    root: string | null;
    unsupported: boolean;
    element?: AddressElement;
};
export interface AlarmUsage {
    readonly triggers: number;
    /** HMI tag name (lower case) to the trigger ids watching it. */
    readonly byTag: ReadonlyMap<string, readonly string[]>;
}
/**
 * Read which tags the alarm configuration watches.
 *
 * Alarm expressions use the same `{[device]Tag.bit}` form as displays, and
 * several non-expression attributes (ack, handshake, silence) can hold a tag
 * too, so every attribute value is scanned for braces rather than guessing
 * which attributes matter.
 *
 * @param text - Alarm XML from the export.
 * @returns Trigger count and the tags each trigger references.
 */
export declare function readAlarms(text: string): AlarmUsage;
/** Join the HMI export to the PLC tags. */
export declare function crossReference(app: Application, plc: PlcSide, options?: CrossOptions): CrossReport;

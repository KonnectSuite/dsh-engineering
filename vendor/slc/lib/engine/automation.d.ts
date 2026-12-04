/**
 * The RSLogix 500 automation-server boundary.
 *
 * The only automation surface this bundle will ever use is a read: open a
 * project in the vendor application, read it, close it. The command-line path is
 * recorded here but not exercised on a machine that has no transcript — a
 * registered COM class is proved by a redacted transcript, never assumed from
 * the registry. When no transcript is present the tool reports
 * `NOT_LICENSED`/`SOURCE_NOT_INSTALLED` instead of guessing.
 *
 * @module dsh-engineering-slc/engine/automation
 */
/** One processor identity carried by a transcript. */
export interface AutomationProcessor {
    type: string;
    family: string;
    series: string;
    firmware: string;
    memoryWords: number | undefined;
}
/** One program file carried by a transcript. */
export interface AutomationFile {
    name: string;
    declaredRungs: number;
    rungs: Array<{
        rung: number;
        text: string;
    }>;
}
/** One data file carried by a transcript. */
export interface AutomationDataFile {
    name: string;
    typeLetter: string;
    values: Record<string, string>;
}
/** One symbol row carried by a transcript. */
export interface AutomationSymbol {
    address: string;
    symbol: string;
    description: string;
}
/** One I/O module row carried by a transcript. */
export interface AutomationIoModule {
    slot: number;
    module: string;
}
/** The redacted snapshot a transcript fixture replays. */
export interface AutomationSnapshot {
    projectName: string;
    processor: AutomationProcessor;
    files: AutomationFile[];
    dataFiles: AutomationDataFile[];
    symbols: AutomationSymbol[];
    ioModules: AutomationIoModule[];
    statusWords: Record<string, string>;
}
/** The failure an automation boundary reports. */
export declare class SlcAutomationError extends Error {
    readonly code: string;
    readonly fix: string;
    constructor(code: string, message: string, fix: string);
}
/** The environment variable that names the transcript fixture. */
export declare const AUTOMATION_TRANSCRIPT_ENV = "SLC500_AUTOMATION_TRANSCRIPT";
/** Whether the RSLogix 500 automation class is registered for this user. */
export declare function automationServerRegistered(): boolean;
/** The 32-bit PowerShell a 32-bit COM server needs, built from the system root. */
export declare function powershell32Path(): string;
/** Parse one redacted transcript; anything malformed is a typed failure, never a partial read. */
export declare function parseAutomationTranscript(text: string, path: string): AutomationSnapshot;

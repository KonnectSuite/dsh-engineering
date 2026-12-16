/**
 * Drive the installed FactoryTalk View ME engine.
 *
 * Studio ships two scriptable COM servers that matter here: `MEExportSvr`
 * (list applications, export displays) and `AppMgrServer` (backup and restore).
 * The export server runs out of process and works from a 64-bit host; the
 * application manager is a 32-bit in-process server, so it is reached through
 * the 32-bit PowerShell. Nothing here edits a project: export reads, backup
 * copies.
 *
 * @module dsh-engineering-ftview/vendor
 */
/** CLSID of the ME export server (`MEExport.exe`). */
export declare const EXPORT_CLSID = "9d882577-aa92-466b-a749-6d6b5093b623";
/** CLSID of the application manager (`ApplicationManagerServer.dll`). */
export declare const APP_MANAGER_CLSID = "4fead81a-cd72-42da-b659-f1a41499f0f9";
/** One installed ME application. */
export interface MeApplication {
    /** Application name as Studio stores it. */
    readonly name: string;
    /** Target platform when the engine reports one. */
    readonly platform?: string;
    /** Version string when the engine reports one. */
    readonly version?: string;
    /** Last-modified date of the application database (`<name>.med`), when the store holds one. */
    readonly modified?: string;
}
/** Result of one vendor call. */
export interface VendorResult<T> {
    /** Parsed value on success. */
    readonly value?: T;
    /** Human-readable failure. */
    readonly error?: string;
}
/**
 * The vendor servers report a COM failure as a CLIXML document on stderr.
 * A caller needs the sentence, not the document, so this keeps the `<S S="Error">`
 * strings (decoded) and drops the rest, with a cap so one dump cannot flood an answer.
 *
 * @param stderr - Raw standard error from the PowerShell host.
 * @returns One line naming the failure, or an empty string when there was no output.
 */
export declare function vendorFailure(stderr: string): string;
/**
 * List every ME application the engine knows.
 *
 * @returns Applications, or the reason the engine could not be reached.
 */
export declare function listApplications(): Promise<VendorResult<readonly MeApplication[]>>;
/**
 * Stamp each application with the last-modified date of its database. The
 * engine's list carries no timestamp, and the `.med` mtime is the recency
 * signal an engineer picks an application by; an application whose store holds
 * no database keeps the field absent.
 *
 * @param apps - Applications as the engine listed them.
 * @param documentsRoot - Public Documents folder, injectable for tests.
 * @returns The same applications, each carrying `modified` when known.
 */
export declare function withDatabaseRecency(apps: readonly MeApplication[], documentsRoot?: string): MeApplication[];
/**
 * Export one application's displays and global objects into a new folder.
 *
 * The export server covers displays, global objects and project settings. The
 * alarm setup and the tag database live in Studio's editors, **not** in a normal
 * application folder. If the user has exported a snapshot of either into the
 * project store, this copies that snapshot as-is; a normal application export
 * therefore has no tags to bind and no alarms to review.
 *
 * Those two files are snapshots Studio writes when it exports them from their
 * editors, not live views of the database, so each copy is checked against the
 * application database's timestamp and a stale one is reported rather than
 * silently handed over as current.
 *
 * @param application - Application name as listed.
 * @param destination - Folder to create and fill.
 * @param documentsRoot - Public Documents folder, injectable for tests.
 * @returns Files written and any freshness warnings.
 */
export declare function exportApplication(application: string, destination: string, documentsRoot?: string): Promise<VendorResult<ExportResult>>;
/** One export run's files and freshness warnings. */
/** Whether the store snapshot for one asset is usable. */
export type AssetFreshness = 'fresh' | 'stale' | 'missing';
/** One export run's files, freshness warnings and asset status. */
export interface ExportResult {
    /** Files written, relative to the destination. */
    readonly files: readonly string[];
    /** Components that are missing or older than the application database. */
    readonly warnings: readonly string[];
    /** Tags and alarms: fresh, older than the .med, or not exported at all. */
    readonly assets: {
        readonly tags: AssetFreshness;
        readonly alarms: AssetFreshness;
    };
}
/** What the project store contributed to an export. */
export interface ProjectExtras {
    /** Export-relative paths copied from the store. */
    readonly copied: readonly string[];
    /** Why a component is missing or possibly stale. */
    readonly warnings: readonly string[];
    /** Freshness of each asset snapshot. */
    readonly status: {
        readonly tags: AssetFreshness;
        readonly alarms: AssetFreshness;
    };
}
/** The Studio project store that holds one application's alarms and tags. */
export declare function projectFolder(application: string, documentsRoot?: string): string | undefined;
/**
 * Copy the alarm setup and the tag CSV from the project store into an export.
 *
 * The file names and layout match what Studio writes when it exports the whole
 * application (`Alarms/Alarms.xml`, `Tags/<application>.csv`), so a reader
 * cannot tell this export from a hand-made one.
 *
 * @param application - Application name.
 * @param destination - Export folder that already exists.
 * @param documentsRoot - Public Documents folder, injectable for tests.
 * @returns Paths copied and any staleness warnings.
 */
export declare function copyProjectExtras(application: string, destination: string, documentsRoot?: string): ProjectExtras;
/**
 * Back one application up to a zip.
 *
 * @param application - Application name.
 * @param zipPath - Destination zip; must not exist.
 * @returns The zip path on success.
 */
export declare function backupApplication(application: string, zipPath: string): Promise<VendorResult<string>>;
/** Size of one file, for reports. */
export declare function fileSize(path: string): number;

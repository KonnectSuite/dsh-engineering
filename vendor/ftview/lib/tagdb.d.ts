/**
 * Read a FactoryTalk View ME tag snapshot without the tag wizard.
 *
 * The application keeps its tag database beside the `.med`: `TAG\<app>.MDF`
 * (plus `_Log.ldf`). Attaching a copy of those files to the local SQL Server
 * instance exposes the same `AllTagsView` rows the DatabaseConverter wizard
 * reads, so the CSV can be produced headlessly. The rendering below is
 * byte-identical to the wizard's output (same header, quoting, folder and tag
 * ordering, trailing columns) - proven against wizard CSVs from two
 * applications.
 *
 * SQL Server runs as its own service account, so the working copy lives under
 * `%ProgramData%` and is granted to that account. Every attach names a unique
 * database and is detached in `finally`; the copy is deleted afterwards.
 *
 * @module dsh-engineering-ftview/tagdb
 */
/** One row of `AllTagsView`, trimmed to the columns the snapshot needs. */
export interface TagDatabaseRow {
    readonly id: number;
    readonly name: string;
    readonly description: string | null;
    /** `0` folder, `1` analog, `2` digital. */
    readonly type: string;
    /** `0` device, `2` memory. */
    readonly dataSource: string;
    readonly security: string | null;
    readonly alarmed: string;
    readonly readOnly: string;
    readonly retentive: string;
    readonly nativeType: string | null;
    readonly valueType: string | null;
    readonly min: string | null;
    readonly max: string | null;
    readonly initial: string | null;
    readonly scale: string | null;
    readonly offset: string | null;
    readonly units: string | null;
    readonly offLabel: string | null;
    readonly onLabel: string | null;
    readonly initialLabel: string | null;
    readonly address: string | null;
}
/** A completed snapshot. */
export interface TagSnapshot {
    /** Application the snapshot came from. */
    readonly application: string;
    /** CSV written. */
    readonly path: string;
    /** Tag rows (folders excluded). */
    readonly tags: number;
    /** Folder rows. */
    readonly folders: number;
    /** Size of the written file. */
    readonly bytes: number;
    /** SQL Server instance used. */
    readonly instance: string;
    /** `sqlcmd` used. */
    readonly sqlcmd: string;
}
/** Where the application keeps its tag database. */
export interface TagDatabaseFiles {
    /** Application name. */
    readonly application: string;
    /** Primary data file. */
    readonly mdf: string;
    /** Transaction log, when the application has one. */
    readonly ldf?: string;
}
/**
 * Find `SQLCMD.EXE` in the installed client tools, newest first.
 *
 * @returns Absolute path, or `undefined` when no client tools are installed.
 */
export declare function findSqlcmd(): string | undefined;
/**
 * Name the SQL Server instance holding the MVStudio tag schema.
 *
 * @returns The instance name, `MSSQLSERVER` for the default instance.
 */
export declare function findInstance(): string;
/**
 * Locate the tag database of one application.
 *
 * @param application - Application name as the project store lists it.
 * @param folder - Project store root, when not the default.
 * @returns The `.MDF` and, when present, the `.ldf`.
 */
export declare function storeRoot(): string;
/** The wizard-equivalent CSV path for one application. */
export declare function defaultTagCsv(application: string): string;
/**
 * Locate the tag database of one application.
 *
 * @param application - Application name as the project store lists it.
 * @param folder - Application folder, when not the default store.
 * @returns The `.MDF` and, when present, the `.ldf`.
 */
export declare function findTagDatabase(application: string, folder?: string): TagDatabaseFiles;
/**
 * Parse `sqlcmd` output into rows.
 *
 * @param text - Raw command output, one row per line, `|` separated.
 * @returns Rows with the snapshot's columns.
 */
export declare function parseRows(text: string): readonly TagDatabaseRow[];
/**
 * Render rows as the tag wizard's CSV, byte for byte.
 *
 * @param rows - Rows read from `AllTagsView`.
 * @returns CSV text with CRLF line ends and a trailing newline.
 */
export declare function renderTagCsv(rows: readonly TagDatabaseRow[]): string;
/**
 * Read every tag row of one application.
 *
 * @param application - Application name in the project store.
 * @param folder - Project store root, when not the default.
 * @returns Rows in database order.
 */
export declare function readTagRows(application: string, folder?: string): readonly TagDatabaseRow[];
/**
 * Write the headless tag snapshot for one application.
 *
 * @param application - Application name in the project store.
 * @param path - CSV file to write.
 * @param folder - Project store root, when not the default.
 * @returns What was written.
 */
export declare function exportTagSnapshot(application: string, path: string, folder?: string): TagSnapshot;
/**
 * Encode a rendered CSV exactly as the vendor wizard writes it: UTF-8 with a BOM.
 *
 * @param csv - Rendered rows, CRLF terminated.
 * @returns File bytes.
 */
export declare function snapshotBytes(csv: string): Buffer;

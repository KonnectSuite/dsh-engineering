/**
 * Pre-edit backups shared by the automation surfaces.
 *
 * Editing happens on the real workspace project. The first write takes one
 * complete, hash-verified copy under
 * `<workspace>/backups/motionworks/<project>/<UTC stamp>`, writes a manifest
 * beside it and records the project identity in
 * `<workspace>/.motionworks/attached/records`.
 *
 * `<workspace>/backups/<product>/…` is the one backup tree every engineering
 * product writes under, so "back up this project" means the same place whichever
 * product is in front of you. MotionWorks keeps its identity records private
 * under `.motionworks`, and both the shipped bridge (`Get-DirectIdentity`) and
 * the read-only engine (`assert_direct_attached`) verify a record before they
 * open, read or write a real project. A copy outside that tree is not evidence:
 * those guards refuse it, so the tools must write exactly this shape. Records
 * written before 0.4.21 that point at `.motionworks/attached/backups` stay valid.
 *
 * @module dsh-engineering-mwi/session/backup
 */
/** One file in a backup manifest. */
export interface BackupFile {
    /** Path relative to the project's parent directory. */
    readonly path: string;
    /** SHA-256 of the copied bytes. */
    readonly sha256: string;
}
/** One verified pre-edit backup. */
export interface BackupRecord {
    /** Project name, the `.mwt` basename. */
    readonly name: string;
    /** Workspace that owns the backup. */
    readonly workspace: string;
    /** The real `.mwt` the backup was taken from. */
    readonly mwt: string;
    /** The real expanded directory. */
    readonly directory: string;
    /** Directory holding the copy. */
    readonly backup: string;
    /** Manifest path inside the backup directory. */
    readonly manifest: string;
    /** When the copy was written. */
    readonly created_at: string;
}
/**
 * The workspace backup root every engineering product writes under:
 * `<workspace>/backups/<product>/<subject>/<UTC stamp>/`.
 *
 * MotionWorks is the `motionworks` product. Keeping the copies in one visible
 * tree is what makes "back up this project" mean the same place for every
 * product; the identity records stay product-private under `.motionworks`.
 */
export declare function backupRootOf(workspace: string): string;
/**
 * The pre-0.4.21 backup root. Records written by earlier builds point here and
 * stay valid: a shipped record is evidence, so it is accepted, never rewritten.
 */
export declare function legacyBackupRootOf(workspace: string): string;
/** The identity record directory of one workspace. */
export declare function recordRootOf(workspace: string): string;
/** Read the record for a project, when a valid backup exists. */
export declare function findBackup(workspace: string, path: string): BackupRecord | undefined;
/** Every project with a valid backup in this workspace, one row per project. */
export declare function listBackups(workspace: string): BackupRecord[];
/**
 * Back up one real project, or return the valid backup already recorded.
 *
 * @param workspace - Absolute workspace root.
 * @param path - Real `.mwt` or its expanded directory.
 * @returns The verified backup record.
 */
export declare function ensureBackup(workspace: string, path: string): BackupRecord;

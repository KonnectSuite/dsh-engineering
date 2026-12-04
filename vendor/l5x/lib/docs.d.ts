/**
 * The documentation tool for offline L5X work.
 *
 * One tool, `l5x_docs`, exposes the five contract actions over two sources:
 *
 * - the authored collections this package writes in its own words and ships
 *   (instruction families, revision deltas, offline edit/compare/verify
 *   workflows, error codes and fixes, ladder and rung idioms), and
 * - structural indexes of the Studio 5000 Logix Designer help installed on the
 *   host. Those indexes carry identifiers, titles, sections and relative help
 *   paths only; a page is read from the local installation at call time and is
 *   never copied into this repository.
 *
 * The adapter owns the revision guard. A read of an authored instruction page
 * (`instruction-<mnemonic>`) that names a revision is checked against the
 * committed `knowledge/instruction-versions.json`. A page documented outside
 * that revision is refused with `INSTRUCTION_NOT_IN_REVISION`. When the guard
 * artifact is missing or unreadable the adapter warns once and serves the page
 * anyway: a revision guard must never block a valid offline edit.
 *
 * @module dsh-engineering-l5x/docs
 */
import type { ToolDefinition } from './core/tool.ts';
/** Name the documentation tool registers under. */
export declare const L5X_DOCS_TOOL_NAME = "l5x_docs";
/**
 * Description shown to the caller.
 *
 * Deliberately states the two sources and the failure posture: the authored
 * corpus always answers, while the installed-help collections answer only when
 * the Studio 5000 help for the requested revision is installed on this host.
 */
export declare const L5X_DOCS_DESCRIPTION = "Search the L5X knowledge this product ships offline: authored instruction-family, revision-delta, offline-workflow, error and ladder-idiom pages, plus structural indexes of the Studio 5000 Logix Designer help installed on this host. l5x_docs has five actions: contents lists the collections and a collection section table of contents; search ranks pages for a query and always returns hits with a total; read returns one page as readable text; status reports which collections are readable on this host and which installed help root was found; lookup resolves an exact instruction mnemonic, identifier or alias. Installed-help pages are read from the local Studio 5000 help at call time and are not shipped; a page from a revision other than the requested one is refused with INSTRUCTION_NOT_IN_REVISION, while a missing revision index only warns and never blocks an offline edit. Answers are JSON envelopes with a stable code, message and fix on failure.";
/** One authored collection this adapter registers, in contents order. */
export declare const AUTHORED_COLLECTIONS: readonly ["l5x-instruction-families", "l5x-revision-deltas", "l5x-offline-workflows", "l5x-errors", "l5x-ladder-idioms"];
/** One installed-help collection and where its help tree lives on Windows. */
export interface HelpCollectionInstall {
    /** Collection id committed under `knowledge/`. */
    readonly collection: string;
    /** Help revision the collection indexes. */
    readonly revision: string;
    /** Major version in the install path (`...\ENU\v37\Bin\Help...`). */
    readonly major: number;
    /** Environment override naming the help root instead of the default path. */
    readonly env: string;
}
/** The installed-help collections this adapter can locate. */
export declare const HELP_INSTALLS: readonly HelpCollectionInstall[];
/** Where the compiled adapter finds the committed corpus. */
export declare const DEFAULT_KNOWLEDGE_ROOT: string;
/** A warning sink; the composition's plugin logger provides one. */
export interface DocsLogger {
    warn(message: string): void;
}
/** The context the composition may pass to {@link docsTools}. */
export interface L5xDocsContext {
    /** Knowledge directory override; tests use it. Defaults to the package `knowledge/`. */
    readonly knowledgeRoot?: string | URL;
    /** Warning sink for the revision guard and unreadable collections. */
    readonly logger?: DocsLogger;
    /** Revision of the project this chat has open, when one is open. */
    readonly currentRevision?: () => string | null | Promise<string | null>;
}
/** One instruction mnemonic in the committed revision map. */
export interface InstructionVersionEntry {
    /** Canonical (uppercase) mnemonic. */
    readonly mnemonic: string;
    /** Instruction family name from the installed help. */
    readonly family: string;
    /** Help revisions that document the mnemonic, oldest first. */
    readonly revisions: readonly string[];
}
/** The committed `knowledge/instruction-versions.json` document. */
export interface InstructionVersions {
    /** Document schema version; only 1 is accepted. */
    readonly schema: 1;
    /** How the map was produced. */
    readonly provenance: Readonly<Record<string, unknown>>;
    /** One entry per mnemonic, sorted by mnemonic. */
    readonly instructions: readonly InstructionVersionEntry[];
}
/** The outcome of checking one mnemonic against one requested revision. */
export interface RevisionCheck {
    /** False when the check could not run; the page is then served unblocked. */
    readonly verified: boolean;
    /** Stable code, or null when the revision matches. */
    readonly code: 'REVISION_UNVERIFIED' | 'INSTRUCTION_NOT_IN_REVISION' | null;
    /** What the check found, in one sentence. */
    readonly message: string;
    /** How to repair or proceed. */
    readonly fix: string;
    /** Revisions the committed map records for the mnemonic. */
    readonly revisions: readonly string[];
}
/**
 * Register the L5X documentation tool.
 *
 * @param context - Optional knowledge root, logger and open-project revision.
 * @returns Exactly one tool, named {@link L5X_DOCS_TOOL_NAME}.
 */
export declare function docsTools(context?: unknown): readonly ToolDefinition[];
/**
 * Load the committed instruction revision map.
 *
 * @param knowledgeRoot - Directory holding `instruction-versions.json`.
 * @param logger - Warning sink used once per unreadable artifact.
 * @returns The parsed map, or null when the artifact is missing or malformed.
 */
export declare function loadInstructionVersions(knowledgeRoot: string, logger?: DocsLogger): InstructionVersions | null;
/**
 * Check whether the installed help documents a mnemonic at a revision.
 *
 * This is the adapter's explicit revision-check entry point. It is also what
 * the wrapper applies to `read` calls that name a revision.
 *
 * @param mnemonic - Instruction mnemonic, any case.
 * @param revision - Revision the caller asked for, for example `37.05.00`.
 * @param versions - Parsed revision map, or null when the artifact is unavailable.
 * @returns The check outcome. `verified: false` means the caller must not block.
 */
export declare function checkInstructionRevision(mnemonic: string, revision: string, versions: InstructionVersions | null): RevisionCheck;
/**
 * Parse the committed instruction revision map.
 *
 * @param text - Raw `instruction-versions.json` contents.
 * @returns The validated document.
 * @throws Error when the document is malformed; the caller warns and fails open.
 */
export declare function parseInstructionVersions(text: string): InstructionVersions;

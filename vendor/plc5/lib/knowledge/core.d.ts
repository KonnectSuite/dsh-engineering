/**
 * The v1 knowledge plane: one docs tool per engineering product, over committed
 * corpus indexes and, for vendor help, the locally installed pages.
 *
 * This file is a source library, not a package. `scripts/sync-knowledge-lib.mjs`
 * copies it (with `html.ts`) into each product's `src/knowledge/`; each product's
 * `src/docs.ts` calls {@link createDocsTool} once and registers the one tool it
 * returns. Nothing here imports a product, and nothing here writes a file: the
 * tool only answers what the committed index and the locally installed help say.
 *
 * The tool answers with one JSON envelope per call. Success is
 * `{ ok: true, action, ... }`; failure is
 * `{ ok: false, action, error: { code, message, fix } }`. The codes are stable:
 * INVALID_ACTION, NOT_FOUND, QUERY_REQUIRED, SOURCE_NOT_INSTALLED,
 * REVISION_REQUIRED and INSTRUCTION_NOT_IN_REVISION.
 *
 * Determinism is part of the contract: no clock, no randomness, no absolute
 * path in an answer. Two loads of the same corpus give byte-identical JSON. The
 * one runtime path an answer may name is the installed help root `status`
 * reports, because that is the local fact the caller needs.
 *
 * @module dsh-engineering-knowledge/core
 */
/** The five actions this tool has; there are no others. */
export declare const DOCS_ACTIONS: readonly ["contents", "search", "read", "status", "lookup"];
/** One action name. */
export type DocsAction = (typeof DOCS_ACTIONS)[number];
/** The most search hits one call may return. */
export declare const MAX_HITS = 8;
/** The number of search hits one call returns when it names no limit. */
export declare const DEFAULT_HITS = 5;
/** The most characters one read answer carries. */
export declare const MAX_READ_CHARS = 8000;
/** The most characters one search hit snippet carries. */
export declare const MAX_SNIPPET_CHARS = 200;
/** The BM25 term-frequency saturation constant. */
export declare const BM25_K1 = 1.2;
/** The BM25 length-normalisation constant. */
export declare const BM25_B = 0.75;
/**
 * The share of a query's terms that must occur somewhere in the selected
 * collections before a search answers with hits.
 *
 * Without a floor, a tiny authored collection answers any query at all: every
 * word that happens to occur in one page produces a positive BM25 score, so a
 * question about another product returns five weak hits instead of the honest
 * "no page matched". A query that matches fewer than three fifths of its own
 * terms is out of scope for this corpus, not a low-confidence answer. An exact
 * identifier or alias match always answers, however few of its words occur.
 */
export declare const MIN_MATCHED_TERM_FRACTION = 0.6;
/** How much one field's tokens count toward a page's searchable text. */
export declare const FIELD_WEIGHTS: Readonly<{
    title: 3;
    identifiers: 3;
    section: 2;
    body: 1;
}>;
/** The words dropped from queries and from indexed text, in declaration order. */
export declare const STOP_WORDS: readonly string[];
/** The failure codes this library returns. */
export declare const DOCS_ERROR_CODES: Readonly<{
    INVALID_ACTION: "INVALID_ACTION";
    NOT_FOUND: "NOT_FOUND";
    QUERY_REQUIRED: "QUERY_REQUIRED";
    SOURCE_NOT_INSTALLED: "SOURCE_NOT_INSTALLED";
    REVISION_REQUIRED: "REVISION_REQUIRED";
    INSTRUCTION_NOT_IN_REVISION: "INSTRUCTION_NOT_IN_REVISION";
}>;
/** Where a collection's pages come from. */
export type KnowledgeSource = 'authored' | 'installed-help';
/** How ready a collection is for this host. */
export type CollectionStatus = 'ready' | 'index-only' | 'absent';
/**
 * One page in a committed collection index.
 *
 * Installed-help pages carry a relative help `path`; authored pages carry a
 * relative `body` file. Identifiers are the exact lookup terms: instruction
 * mnemonics, tag names, rule ids.
 */
export interface KnowledgePageEntry {
    /** Stable, description-shaped, unique within the collection. */
    readonly id: string;
    readonly title: string;
    readonly section?: string;
    /** Relative help path for installed-help collections. */
    readonly path?: string;
    /** Relative file under the collection directory, authored only. */
    readonly body?: string;
    readonly identifiers?: readonly string[];
    /** Page-level revision override; defaults to the collection revision. */
    readonly revision?: string;
}
/** The committed `index.json` of one collection. */
export interface KnowledgeIndex {
    readonly schema: 1;
    readonly collection: string;
    readonly title: string;
    readonly source: KnowledgeSource;
    readonly revisions: readonly string[];
    readonly pageCount: number;
    readonly pages: readonly KnowledgePageEntry[];
    /** Identifier -> page id for lookup terms that are not on the page itself. */
    readonly aliases?: Readonly<Record<string, string>>;
}
/** One collection the product's docs tool serves. */
export interface DocsCollectionSpec {
    /** Stable collection id; also the directory name under `knowledge/` by default. */
    readonly id: string;
    /** Directory under the knowledge root, when it differs from the id. */
    readonly root?: string;
}
/** What the adapter is asked when it maps a collection to an installed help root. */
export interface InstalledRootRequest {
    readonly collection: string;
    readonly revision: string | null;
}
/** The resolver's detailed answer: the root it found and the roots it searched. */
export interface InstalledRootLookup {
    readonly root: string | null;
    readonly searched?: readonly string[];
}
/** What the adapter returns for one installed-help root lookup. */
export type InstalledRootResult = string | InstalledRootLookup | null;
/**
 * Decide which installed help root serves a collection revision.
 *
 * The core never guesses a path: the adapter owns the mapping and returns
 * `null` when the install is absent, optionally naming the roots it searched.
 */
export type InstalledRootResolver = (request: InstalledRootRequest) => InstalledRootResult | Promise<InstalledRootResult>;
/** What the adapter is asked to read when a page body lives in installed help. */
export interface InstalledPageRequest {
    readonly collection: string;
    readonly page: KnowledgePageEntry;
    /** The relative help path recorded in the index. */
    readonly path: string;
    /** The root the resolver returned for this revision. */
    readonly root: string;
    readonly revision: string | null;
}
/**
 * Read one installed help page.
 *
 * The adapter may return raw WebHelp/CHM HTML or plain text; the core cuts it
 * to the topic body, decodes entities and collapses whitespace. `null` means
 * the resolved help tree has no such page.
 */
export type InstalledPageReader = (request: InstalledPageRequest) => string | null | Promise<string | null>;
/** The configuration one product adapter passes to {@link createDocsTool}. */
export interface DocsToolConfig {
    /** The model-facing tool name, e.g. `l5x_docs`. */
    readonly name: string;
    /** The model-facing description; defaults to a summary of the five actions. */
    readonly description?: string;
    /** The package's knowledge directory. Defaults to `../../knowledge/` beside this module. */
    readonly knowledgeRoot?: string | URL;
    /** The collections this product serves, in the order their answers should list them. */
    readonly collections: readonly DocsCollectionSpec[];
    /** Map a collection revision to its installed help root; `null` when absent. */
    readonly installedResolver?: InstalledRootResolver;
    /** Read a page body from the resolved installed help tree. */
    readonly readInstalledPage?: InstalledPageReader;
    /**
     * The revision the adapter knows from its session or project.
     *
     * Used only when a call omits `revision`, so an adapter that knows the open
     * project can let plain search work without the caller repeating it.
     */
    readonly currentRevision?: () => string | null | Promise<string | null>;
    /** Optional warning sink for adapters; the core treats a load failure as an absent collection. */
    readonly logger?: {
        warn(message: string): void;
    };
}
/** One described parameter schema. */
export interface DocsToolParameter {
    readonly type: 'string' | 'integer';
    readonly description: string;
    readonly enum?: readonly string[];
    readonly default?: unknown;
    readonly minimum?: number;
    readonly maximum?: number;
}
/** The `parameters` object the docs tool declares. */
export interface DocsToolParameters {
    readonly type: 'object';
    readonly properties: Readonly<Record<string, DocsToolParameter>>;
    readonly required: readonly string[];
    readonly additionalProperties: false;
}
/** One text block the registry renders for the model. */
export interface DocsTextBlock {
    readonly type: 'text';
    readonly text: string;
}
/**
 * The tool definition {@link createDocsTool} returns.
 *
 * Structurally identical to every product package's local `ToolDefinition`, so
 * an adapter's `docsTools()` can return it without a cast.
 */
export interface DocsToolDefinition {
    readonly name: string;
    readonly description: string;
    readonly parameters: DocsToolParameters;
    readonly output: {
        readonly schema: {
            readonly type: 'object';
            readonly additionalProperties: boolean;
        };
        render(args: unknown, value: unknown): readonly DocsTextBlock[];
    };
    execute(args: Readonly<Record<string, unknown>>, exec: unknown): Promise<unknown>;
}
/** One search hit. */
export interface DocsSearchHit {
    readonly id: string;
    readonly title: string;
    readonly collection: string;
    readonly section?: string;
    /** True when a query token was an exact identifier or alias match. */
    readonly exact?: boolean;
    /** BM25 score, rounded to four decimals. */
    readonly score: number;
    readonly snippet: string;
    readonly revision?: string;
}
/** One exact identifier match from `lookup`. */
export interface DocsLookupMatch {
    readonly id: string;
    readonly title: string;
    readonly collection: string;
    readonly identifiers: readonly string[];
    readonly revisions: readonly string[];
}
/** One collection as `contents` and `status` summarise it. */
export interface DocsCollectionSummary {
    readonly id: string;
    readonly title: string;
    readonly source: KnowledgeSource | null;
    readonly revisions: readonly string[];
    readonly status: CollectionStatus;
    readonly installedRoot: string | null;
    readonly pageCount: number;
}
/** One page in a collection's section table of contents. */
export interface DocsContentsPage {
    readonly id: string;
    readonly title: string;
    readonly revision?: string;
}
/** One section in a collection's table of contents. */
export interface DocsContentsSection {
    readonly section: string | null;
    readonly pageCount: number;
    readonly pages: readonly DocsContentsPage[];
}
/** The error body every failure envelope carries. */
export interface DocsErrorBody {
    readonly code: string;
    readonly message: string;
    readonly fix: string;
    /** Known names the caller probably meant. */
    readonly candidates?: readonly string[];
    /** The install roots the adapter searched, for SOURCE_NOT_INSTALLED. */
    readonly roots?: readonly string[];
    /** The revisions the collection or page records, for revision failures. */
    readonly revisions?: readonly string[];
}
/** A failed answer. */
export interface DocsFailure {
    readonly ok: false;
    readonly action: string;
    readonly error: DocsErrorBody;
}
/** A successful answer; the action-specific members are documented per action. */
export interface DocsSuccess {
    readonly ok: true;
    readonly action: string;
    readonly [key: string]: unknown;
}
/** One docs tool answer. */
export type DocsEnvelope = DocsSuccess | DocsFailure;
/**
 * Split text into the searchable tokens the contract defines.
 *
 * Lowercase, ASCII alphanumerics plus `_`, everything else a separator; keep
 * tokens of 2..64 characters; drop the 12-word stop list.
 *
 * @param text - Any text.
 * @returns The tokens, in reading order.
 */
export declare function tokenize(text: string): string[];
/**
 * Read and validate one collection's committed `index.json`.
 *
 * The schema is checked here once; a missing or malformed index throws, and
 * {@link createDocsTool} treats that collection as absent instead of crashing.
 *
 * @param directory - The collection directory that holds `index.json`.
 * @returns The validated index.
 */
export declare function readKnowledgeIndex(directory: string): KnowledgeIndex;
/**
 * Build one product's docs tool.
 *
 * The factory is pure: it validates the configuration and returns the tool
 * definition without touching the filesystem, so a tool-reference generator or
 * a boot-time entry can call it. Corpus reads happen inside `execute`, per
 * call, which keeps the answer equal to what is committed and installed now.
 *
 * @param config - The tool identity, its collections, and any installed-help adapters.
 * @returns The one tool definition the product's `docsTools()` returns.
 */
export declare function createDocsTool(config: DocsToolConfig): DocsToolDefinition;

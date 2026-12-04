/**
 * A help tree the tools can read without the IDE.
 *
 * MotionWorks IEC ships its help as CHMs under %ProgramData%; extracting them
 * needs the vendor install. This module owns the small, explicit tree format the
 * tests build under `os.tmpdir()` and a real extractor can write later, plus the
 * read-by-id and search path so `mw_help` is exercisable without the IDE.
 *
 * @module dsh-engineering-mwi/read/help-tree
 */
/** Environment variable pointing at an extracted help tree root. */
export declare const HELP_TREE_ENV = "MWI_HELP_TREE";
/** The manifest format this module reads and writes. */
export declare const HELP_TREE_FORMAT = "mwi-help-tree/1";
/** One help topic. */
export interface HelpTopic {
    /** Stable topic id used by `mw_help`. */
    readonly id: string;
    /** Topic title. */
    readonly title: string;
    /** Topic body; may be plain text in the fixture and HTML when read from a tree. */
    readonly text: string;
    /** Extra search terms. */
    readonly keywords?: readonly string[];
    /** Where the topic came from (extractor name, document, version). */
    readonly source?: string;
}
/** One read topic. */
export interface HelpTopicDocument {
    /** Topic id. */
    readonly id: string;
    /** Topic title. */
    readonly title: string;
    /** Plain text after HTML tags and entities are stripped. */
    readonly text: string;
    /** Absolute path of the topic file. */
    readonly path: string;
    /** Where the tree came from. */
    readonly source: string;
}
/** One search hit. */
export interface HelpTopicMatch {
    /** Topic id. */
    readonly id: string;
    /** Topic title. */
    readonly title: string;
    /** Text around the first matching term. */
    readonly snippet: string;
    /** How strongly the topic matched. */
    readonly score: number;
}
/** A help search result. */
export interface HelpSearchResult {
    /** Matching topics, best first. */
    readonly matches: readonly HelpTopicMatch[];
    /** Topics inspected. */
    readonly scanned: number;
    /** Whether the limit hid further matches. */
    readonly truncated: boolean;
}
/** What a help-tree probe found. */
export interface HelpTreeProbe {
    /** The tree root, when one is configured. */
    readonly root?: string;
    /** Whether the manifest was found. */
    readonly found: boolean;
    /** The locations that were inspected. */
    readonly looked_for: readonly {
        readonly where: string;
        readonly found: boolean;
        readonly note?: string;
    }[];
    /** What to do when no tree is available. */
    readonly fix: string;
}
/**
 * Return the help-tree root configured on this host, when any.
 *
 * @param env - Environment to read; defaults to `process.env`.
 * @returns The configured root, or undefined.
 */
export declare function helpTreeRootFromEnv(env?: Readonly<Record<string, string | undefined>>): string | undefined;
/**
 * Write a synthetic help tree for tests and fixtures.
 *
 * @param root - Directory to populate.
 * @param topics - Topics to write, in order.
 * @returns The absolute manifest path.
 */
export declare function writeHelpTree(root: string, topics: readonly HelpTopic[]): string;
/**
 * Read one help topic by id.
 *
 * @param root - The tree root.
 * @param id - Topic id from `mw_help` listing.
 * @returns The topic with plain text.
 */
export declare function readHelpTopic(root: string, id: string): HelpTopicDocument;
/**
 * Search the help tree for text.
 *
 * @param root - The tree root.
 * @param query - Space-separated terms; every term must appear somewhere in the topic.
 * @param limit - Most matches.
 * @returns Matches, best first.
 */
export declare function searchHelpTopics(root: string, query: string, limit?: number): HelpSearchResult;
/**
 * Report whether an extracted help tree is available.
 *
 * @param root - The tree root; defaults to `MWI_HELP_TREE`.
 * @returns The probe answer.
 */
export declare function probeHelpTree(root?: string | undefined): HelpTreeProbe;

/**
 * Loading and searching the engineering corpus.
 *
 * The corpus is Markdown with front matter; `scripts/gen-resources.mjs` turns it
 * into `index.json` and `SOURCE.json`. This module reads only those generated
 * files plus the page bodies, so searching is deterministic and needs no model,
 * network or tokenizer.
 *
 * @module dsh-engineering-resources/corpus
 */
/** One page as the index records it. */
export interface PageRow {
    readonly id: string;
    readonly title: string;
    readonly domain: string;
    readonly level: string;
    readonly basis: readonly string[];
    readonly tags: readonly string[];
    readonly applies_to: readonly string[];
    readonly rules: readonly string[];
    readonly words: number;
    readonly bytes: number;
    readonly sha256: string;
}
/** The generated index. */
export interface CorpusIndex {
    readonly corpus: number;
    readonly pages: readonly PageRow[];
}
/** One hit from a search. */
export interface CorpusHit {
    readonly id: string;
    readonly title: string;
    readonly domain: string;
    readonly level: string;
    readonly rules: readonly string[];
    readonly score: number;
}
/** The corpus in memory, or the reason it is unavailable. */
export interface Corpus {
    readonly index: CorpusIndex;
    readonly digest: string;
    readonly directory: string;
}
/**
 * Load the index and source pin once per process.
 *
 * @returns The corpus.
 * @throws when the generated files are missing, which means the build did not run.
 */
export declare function corpus(): Corpus;
/**
 * Read one page body.
 *
 * @param id - Page id, as listed by the contents.
 * @returns Markdown body.
 */
export declare function pageBody(id: string): string;
/**
 * Rank pages by metadata, then by body text for the remainder.
 *
 * @param query - Free text, rule id, tag or page id.
 * @param limit - Most hits to return.
 * @param domain - Optional domain filter.
 * @returns Ranked hits, best first.
 */
export declare function search(query: string, limit?: number, domain?: string): readonly CorpusHit[];
/** Domain order for the contents listing. Kept in step with `DOMAINS` in `scripts/gen-resources.mjs`. */
export declare const DOMAINS: readonly ["iec", "rockwell", "migration", "yaskawa", "view", "optix", "hmi", "craft"];
/** The contents, grouped by domain, with word counts. */
export declare function contents(): {
    domains: readonly string[];
    pages: readonly {
        id: string;
        title: string;
        domain: string;
        level: string;
        words: number;
    }[];
};

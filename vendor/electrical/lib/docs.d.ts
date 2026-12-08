/**
 * The authored electrical and CAD corpus, and the BM25-lite search over it.
 *
 * The corpus is this bundle's own words: the plugin's prose is GPL-3.0 and is
 * not copied. Each page is pinned to the plugin commit it was written against,
 * and `ecad_status`/`ecad_docs` say when the live plugin has moved past that
 * pin so a reader knows the page may be stale.
 *
 * @module dsh-engineering-electrical/docs
 */
/** One corpus page. */
export interface PageMeta {
    readonly name: string;
    readonly title: string;
    readonly file: string;
    readonly summary: string;
    readonly tags: readonly string[];
}
/** The corpus directory, resolved beside the module (src or lib). */
export declare const KNOWLEDGE_DIR: string;
/** The page index. */
export declare function pages(): PageMeta[];
/** Read one page by name; names are matched case-insensitively. */
export declare function readPage(name: string): {
    meta: PageMeta;
    body: string;
};
/** One scored hit. */
export interface SearchHit {
    readonly name: string;
    readonly title: string;
    readonly score: number;
    readonly snippet: string;
}
/** Search the corpus with a small BM25. */
export declare function search(query: string, limit?: number): SearchHit[];
/** The names of every page, for the `list` action. */
export declare function pageList(): PageMeta[];
/** Skip the index files that are not pages (prefixes, README). */
export declare function pageFiles(): string[];

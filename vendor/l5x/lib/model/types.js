/**
 * The parsed-document seam: what a Studio 5000 `.l5x` export becomes once it is
 * parsed, and what reading it yields.
 *
 * Types only — parsing, the read functions, and their errors live beside this
 * file. A document is lossless JSON with no XML nodes in it: an SDK caller, a
 * Remote caller, and an in-process reader all see the same vocabulary, and no
 * payload carries raw XML. Absent means absent: an entry omits a field the
 * export did not supply rather than filling it with a placeholder, because the
 * reference server's JSON omits it too.
 */
export {};

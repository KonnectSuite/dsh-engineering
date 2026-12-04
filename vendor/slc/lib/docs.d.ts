/**
 * The `slc500_docs` adapter.
 *
 * The retrieval engine is not a package in this repository: `packages/knowledge`
 * is a source library, and `scripts/sync-knowledge-lib.mjs` copies its built
 * `core.ts` into `src/knowledge/core.ts` for every consumer. The import below
 * stays dynamic so this package compiles and mounts before that generated copy
 * exists; until it does every call answers a typed `TOOL_UNAVAILABLE` rather
 * than a fabricated page.
 *
 * @module dsh-engineering-slc/docs
 */
import { type PluginContext, type ToolDefinition } from './core/tool.ts';
/** The authored collection this row ships. */
export declare const COLLECTION = "rslogix-500";
/** The one action union the docs tool exposes. */
export declare const DOCS_DESCRIPTION = "Look up authored RSLogix 500 knowledge: instruction behaviour, data-file and addressing rules, I/O slot conventions, processor status words, documentation-export grammar, and legacy file formats. Actions: contents, search, read, status, lookup. Authored pages ship with this bundle; installed-help text is never shipped.";
/** The `slc500_docs` tool, backed by the generated collection. */
export declare function slc500DocsTool(_ctx: PluginContext): ToolDefinition;
/** The factory shape the row entry expects: exactly one tool. */
export declare function docsTools(ctx: PluginContext): ToolDefinition[];

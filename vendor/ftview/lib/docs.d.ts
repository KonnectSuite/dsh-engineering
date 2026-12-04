/**
 * The FactoryTalk View knowledge surface.
 *
 * One read-only tool, `ftview_docs`, serves three collections:
 *
 * - `ftview-me` — our own FactoryTalk View ME operator knowledge (workflows,
 *   the export/import handoff, tags, errors and the limits of an XML export);
 * - `ftview-me-help` — a structural index of the installed FactoryTalk View ME
 *   Help (topic ids, titles, TOC sections and relative help paths);
 * - `ftview-se-help` — the same structural index for the installed FactoryTalk
 *   View SE Help.
 *
 * The authored pages ship with the package. The installed-help collections ship
 * only their indexes: a `read` against them opens the locally installed OEM Help
 * at call time, and when the Help is absent the tool reports SOURCE_NOT_INSTALLED
 * with the roots it searched instead of inventing page text.
 *
 * @module dsh-engineering-ftview/docs
 */
import type { ToolDefinition } from './core.ts';
import { type DocsToolDefinition } from './knowledge/core.js';
/** Overrides used by tests and by a deployment that keeps the Help elsewhere. */
export interface FtviewDocsOptions {
    /** The package knowledge directory. Defaults to `knowledge/` beside this module. */
    readonly knowledgeRoot?: string;
    /**
     * Installed-help roots per family. A string is used as-is (and must carry the
     * Help markers); `null` declares the install absent. Omitted entries fall back
     * to discovery under the standard Rockwell Help directories.
     */
    readonly helpRoots?: {
        readonly me?: string | null;
        readonly se?: string | null;
    };
}
/**
 * Create the `ftview_docs` tool.
 *
 * Exported separately from {@link docsTools} so a test can point the tool at a
 * knowledge directory or declare the OEM Help absent without touching the host.
 *
 * @param options - Knowledge directory and installed-help root overrides.
 * @returns The tool definition the package's registry accepts.
 */
export declare function createFtviewDocsTool(options?: FtviewDocsOptions): DocsToolDefinition;
/**
 * Register the FactoryTalk View knowledge tool.
 *
 * @param _context - The plugin context; the tool needs no host services.
 * @returns Exactly one tool definition, `ftview_docs`.
 */
export declare function docsTools(_context?: unknown): ToolDefinition[];

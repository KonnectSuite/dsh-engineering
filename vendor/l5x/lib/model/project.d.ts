/**
 * The project listing — the controller summary one call returns.
 *
 * The summary is the entry point a caller uses before deciding what to ask
 * next, so it carries the counts and the names rather than the entries: a
 * project with hundreds of tags and types still answers in one small value.
 */
import type { L5xDocument, L5xProjectSummary } from './types.ts';
/**
 * Summarize a parsed project.
 *
 * @param document - The parsed document.
 * @returns The listing, with counts and names rather than the entries themselves.
 */
export declare function loadProject(document: L5xDocument): L5xProjectSummary;

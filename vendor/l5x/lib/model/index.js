/**
 * The parsed-document seam: parse a Studio 5000 `.l5x` export, then read it.
 *
 * A consumer parses once and asks as many questions as it needs, because every
 * read is pure over the parsed document and none of them touches XML again. The
 * XML layer and the readers stay behind this module: a consumer names a
 * document, a scope, or a pattern, never an element.
 */
export { L5xParseError } from "./errors.js";
export { controllerElementOf, loadL5x } from "./parse.js";
export { loadProject } from "./project.js";
export { getAoi, getAois, listAois } from "./aois.js";
export { getRoutine, listRoutines } from "./routines.js";
export { findTag, listTags } from "./tags.js";
export { getUdt, listUdtNames } from "./udts.js";
export { listModules } from "./modules.js";
export { searchLogic } from "./xref.js";
/** The literal a health check returns. */
export const PING_RESULT = 'pong';

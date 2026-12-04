/**
 * Cross-reference search — which symbols a project's logic references, and where.
 *
 * The index is built from decoded ladder NeutralText and Structured Text lines,
 * not from the raw XML, so a symbol is reported the way a reader of the logic
 * would write it: `Motor_1.Running` is one symbol and `Motor_1` is also its own
 * entry, because a caller asking "where is Motor_1 used" expects the dotted
 * references too.
 *
 * Instruction mnemonics and language keywords are excluded — `XIC`, `OTE`, `IF`,
 * and `AND` are not tags, and reporting them would bury every real answer. The
 * index is cached per parsed document, so asking one project several questions
 * scans its logic once.
 */
import type { L5xDocument, L5xSymbolUsage } from './types.ts';
/**
 * Search the project's logic for symbols matching a pattern.
 *
 * The pattern is a regular expression, evaluated case-insensitively. A pattern
 * that is not a valid expression is searched for literally instead, so a tag
 * whose name contains regex punctuation still finds its uses.
 *
 * @param document - The parsed project to search.
 * @param pattern - Regular expression, or literal text when it does not compile.
 * @returns One entry per matching symbol, in the order the symbols were first
 * seen, each with every reference to it and an empty result when nothing matched.
 */
export declare function searchLogic(document: L5xDocument, pattern: string): readonly L5xSymbolUsage[];

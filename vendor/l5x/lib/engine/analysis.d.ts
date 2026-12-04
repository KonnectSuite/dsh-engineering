import type { L5xDocument } from '../model/types.ts';
import type { ProjectSnapshot } from '../session.ts';
export type Access = 'read' | 'write' | 'read_write' | 'call' | 'unknown';
export interface Evidence {
    readonly scope: string;
    readonly routine: string;
    readonly language: string;
    readonly rung?: number;
    readonly line?: number;
    readonly sheet?: number;
    readonly nodeId?: string;
    readonly symbol: string;
    readonly resolved?: string;
    readonly access: Access;
    readonly confidence: 'high' | 'medium' | 'low';
    readonly context: string;
}
/**
 * Resolve a written symbol to a canonical declaration.
 *
 * The fast path walks the declaration and alias tables. It stops where the
 * operand behind an alias is not a declared `<Tag>` — module I/O such as
 * `FanFold_StraightCut_AENTR:2:I.7` — which is common in a real project: those
 * references are proven by the export, not missing. Fall back to the canonical
 * resolver (the one behind `l5x_resolve_tag`) before declaring a symbol unresolved.
 */
/**
 * Scopes in which one symbol resolves.
 *
 * A refusal that says a symbol is "absent from the export" when it is declared in another scope
 * sends a reader looking for a missing declaration that is not missing. This answers where it is.
 *
 * @param document - The open project.
 * @param symbol - The symbol as written.
 * @returns Declaring scopes, controller first, then programs, then AOIs.
 */
export declare function declaringScopes(document: L5xDocument, symbol: string): string[];
export declare function resolveSymbol(document: L5xDocument, scope: string, symbol: string): string | undefined;
export declare function evidenceOf(project: ProjectSnapshot): readonly Evidence[];
export declare function findReferences(project: ProjectSnapshot, symbol: string, scope?: string): readonly Evidence[];
export declare function traceSymbol(project: ProjectSnapshot, symbol: string, scope?: string): object;

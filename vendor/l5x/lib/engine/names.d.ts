/**
 * The Logix identifier rules, checked before a name reaches a draft.
 *
 * An L5X export never states the rules for a name it already contains, so a
 * draft could accept a tag, routine or member that Studio 5000 refuses at build
 * time. Three rules catch nearly all of it:
 *
 * - a name begins with a letter or underscore, never a digit,
 * - the rest is letters, digits and underscore — no space, dash, dot or other
 *   punctuation — and at most 40 characters in total,
 * - names compare case-insensitively, so two names that differ only in case are
 *   the same name and collide.
 *
 * The first two live here; the third is the `NAME_COLLISION` check the change set
 * already runs against the file it is editing.
 *
 * @module dsh-engineering-l5x/engine/names
 */
/** Longest identifier Logix Designer accepts. */
export declare const MAX_IDENTIFIER_LENGTH = 40;
/** What is wrong with one name. */
export type IdentifierProblem = 'empty' | 'too_long' | 'starts_with_digit' | 'invalid_characters';
/** One refused name, stated so the reader can fix it without a build round trip. */
export interface IdentifierIssue {
    /** The rule that failed. */
    readonly problem: IdentifierProblem;
    /** Stable identifier for a failure document. */
    readonly code: string;
    /** What failed, in the reader's terms. */
    readonly message: string;
    /** The exact change to make. */
    readonly fix: string;
    /** A legal name to use instead. */
    readonly suggestion: string;
}
/**
 * A legal name close to the one the caller asked for.
 *
 * Characters a name cannot carry become underscores, a leading digit gets an
 * underscore in front, and the result is cut to the length limit. The suggestion
 * is only a repair for the message: it is never used silently.
 *
 * @param name - The refused name.
 * @returns A legal identifier, or `Tag_1` when nothing usable survived.
 */
export declare function suggestIdentifier(name: string): string;
/**
 * Check one identifier against the Logix rules.
 *
 * @param name - The name as the caller wrote it.
 * @returns The first rule it breaks, or undefined when it is legal.
 */
export declare function checkIdentifier(name: string): IdentifierIssue | undefined;

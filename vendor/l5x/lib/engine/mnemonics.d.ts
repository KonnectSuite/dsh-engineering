/**
 * Mnemonic spellings across Logix Designer revisions.
 *
 * Logix Designer 36 aligned a group of ladder mnemonics with IEC 61131-3: `EQU`
 * became `EQ`, `SQR` became `SQRT`, and so on. An export states the revision it
 * was written by (`Controller MajorRev`), so a rung composed into a v36-or-later
 * project can be written in the spelling that project already uses instead of
 * the pre-v36 one.
 *
 * Two rules keep this honest:
 *
 * - **Lookup accepts either spelling at any revision.** A hand-written rung, an
 *   imported Add-On Instruction or a v35 export may carry the legacy name inside
 *   a v36 project, and refusing to resolve it would be wrong.
 * - **The catalog keeps one name per instruction.** That is the name the viewer
 *   labels a block with (`packages/viewer`), so composed text, parsed text and a
 *   rendered block all agree. This table decides only which of the two published
 *   spellings a *composed* rung emits, and what the review reports when one
 *   project mixes them.
 *
 * The table is the published rename set, not a guess: every pair below appears in
 * both spellings across shipped Studio 5000 exports.
 *
 * @module dsh-engineering-l5x/engine/mnemonics
 */
/** One instruction's two published spellings. */
export interface MnemonicPair {
    /** Spelling used before Logix Designer 36. */
    readonly legacy: string;
    /** Spelling introduced in Logix Designer 36. */
    readonly modern: string;
}
/** The first Logix Designer major revision that publishes the modern spellings. */
export declare const MNEMONIC_RENAME_MAJOR = 36;
/** Every instruction Logix Designer 36 renamed, pre-v36 spelling first. */
export declare const MNEMONIC_PAIRS: readonly MnemonicPair[];
/**
 * True when a major revision publishes the modern spellings.
 *
 * An export that does not state its revision is treated as pre-v36: the modern
 * spellings are the newer claim, and the legacy name is the safe assumption.
 *
 * @param majorRev - `Controller MajorRev`, or the empty string when absent.
 * @returns True when the revision is at or past the rename.
 */
export declare function usesModernMnemonics(majorRev: string): boolean;
/**
 * The pair a mnemonic belongs to, in either spelling.
 *
 * @param name - One instruction mnemonic.
 * @returns The pair, or undefined for an instruction that was never renamed.
 */
export declare function mnemonicPair(name: string): MnemonicPair | undefined;
/**
 * The other published spelling of a mnemonic.
 *
 * @param name - One instruction mnemonic.
 * @returns The alternate spelling, or undefined when it has only one.
 */
export declare function alternateMnemonic(name: string): string | undefined;
/**
 * The spelling a revision publishes.
 *
 * @param name - One instruction mnemonic, in either spelling.
 * @param majorRev - `Controller MajorRev`.
 * @returns The spelling that revision uses; the input, upper-cased, when the
 *   instruction was never renamed.
 */
export declare function preferredMnemonic(name: string, majorRev: string): string;
/** One rung written in the spelling its export's revision no longer prefers. */
export interface MnemonicMismatch {
    /** The spelling the rung uses. */
    readonly used: string;
    /** The spelling the export's revision publishes. */
    readonly preferred: string;
    /** The export's `MajorRev`, echoed so a report can name it. */
    readonly majorVersion: string;
}
/**
 * Report one mnemonic written in the other revision's spelling.
 *
 * @param used - The mnemonic the rung writes.
 * @param majorRev - `Controller MajorRev`.
 * @returns The mismatch, or undefined when the spelling already matches.
 */
export declare function mnemonicMismatch(used: string, majorRev: string): MnemonicMismatch | undefined;
/**
 * Every distinct mnemonic in one piece of rung text.
 *
 * @param text - One rung, in neutral text (branches and all).
 * @returns The distinct mnemonics, upper case, in first-seen order.
 */
export declare function mnemonicsIn(text: string): readonly string[];
/**
 * The spelling a rung composed into one project should use.
 *
 * A project reads consistently: if its existing rungs already write `MOVE`, a new
 * rung should say `MOVE` too, whatever revision the controller is. When the export
 * uses neither spelling, the catalog name is emitted, which is what every project
 * that has never used the instruction already got.
 *
 * @param name - The catalog mnemonic.
 * @param used - Every mnemonic the export's ladder routines already write, upper case.
 * @returns The spelling to emit.
 */
export declare function spellingForProject(name: string, used: ReadonlySet<string>, majorRev?: string): string;
/**
 * The mismatches one rung carries.
 *
 * @param text - One rung, in neutral text.
 * @param majorRev - `Controller MajorRev`.
 * @returns One entry per distinct mismatched mnemonic, in first-seen order.
 */
export declare function mnemonicMismatchesIn(text: string, majorRev: string): readonly MnemonicMismatch[];

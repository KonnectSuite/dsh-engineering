/**
 * Read and lint a Logix `.L5K` file: the text form the migration wizard and
 * Studio's import expect.
 *
 * The linter answers one question before anything is imported: will Studio
 * accept this file, and what will it make of it? It is deliberately a text
 * reader, not a parser - the wizard's own output is not always well formed
 * (a trailing comma in one attribute list aborts the whole import), and the
 * repair has to happen on the text before the file is opened.
 */
/** The text encodings Studio writes a `.L5K` in. */
export type L5kEncoding = 'utf8' | 'utf16le' | 'utf16be';
/** A `.L5K` file decoded to text, with the encoding it claimed. */
export interface L5kText {
    readonly text: string;
    readonly encoding: L5kEncoding;
}
/**
 * Decode a `.L5K` file the way Studio writes it.
 *
 * Studio exports UTF-16LE with a byte-order mark; a hand-edited file is usually
 * UTF-8. Reading either as the wrong one turns every keyword into text with
 * interleaved NULs, so the bytes decide, not the extension.
 *
 * @param bytes - the file contents.
 * @returns the text without its byte-order mark, and the encoding used.
 */
export declare function decodeL5k(bytes: Uint8Array): L5kText;
/** One finding about a `.L5K` file. */
export interface L5kFinding {
    /** Stable rule name. */
    readonly rule: string;
    readonly severity: 'error' | 'warning' | 'info';
    /** 1-based line in the file where the problem starts. */
    readonly line: number;
    readonly message: string;
}
/** What the file declares, as far as a text reader can tell. */
export interface L5kFacts {
    readonly controllerName: string | undefined;
    readonly processorType: string | undefined;
    readonly revision: number | undefined;
    /** How the bytes were decoded; Studio writes UTF-16LE. */
    readonly encoding: L5kEncoding;
    readonly modules: readonly {
        readonly name: string;
        readonly catalog: string | undefined;
        readonly slot: number | undefined;
    }[];
    readonly tagCount: number;
    readonly tags: readonly string[];
    readonly routineCount: number;
    readonly rungCount: number;
    readonly instructions: Readonly<Record<string, number>>;
    /** Rung lines whose operand indexes an array with another tag, which Logix cannot express. */
    readonly indirectReferences: readonly {
        readonly line: number;
        readonly text: string;
    }[];
    readonly lineCount: number;
}
/** A linted file: the facts plus everything that would block or bite an import. */
export interface L5kReport {
    readonly facts: L5kFacts;
    readonly findings: readonly L5kFinding[];
}
/**
 * Read a `.L5K` file's declarations and rung text.
 *
 * @param text - file contents.
 * @returns the facts a reviewer can check without Studio.
 */
export declare function readL5k(text: string, encoding?: L5kEncoding): L5kFacts;
/**
 * Lint a `.L5K` file for what will stop Studio's import, and for what will
 * make the migrated logic behave differently even when the import succeeds.
 *
 * @param text - file contents.
 * @returns facts and findings, ordered by line.
 */
export declare function lintL5k(text: string, encoding?: L5kEncoding): L5kReport;

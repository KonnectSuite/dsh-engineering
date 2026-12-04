/**
 * The `.PC5` text-export reader.
 *
 * A text export is a line-oriented, human-reviewable description of an RSLogix 5
 * program: a header, program files full of rungs in neutral instruction text, a
 * data-file table, and a closing `END`. This module owns the grammar, the format
 * sniffing and the deterministic issue list; the tools in `../tools/pc5-text.ts`
 * turn the parsed structure into census, digest, verify and diff answers.
 *
 * The grammar is the one authored in this bundle's knowledge collection
 * (`knowledge/plc5-program-text/pages/pc5-export.md`). It is deliberately small and
 * strict: an unknown directive is a line-numbered issue, never a silent skip, because
 * a reader that guessed would make a verify verdict claim structure the file does not
 * have.
 *
 * Nothing here reads the filesystem, writes a file, or looks at the clock.
 *
 * @module dsh-engineering-plc5/engine/pc5-text
 */
/** The file extensions the text readers accept. */
export declare const PC5_TEXT_EXTENSIONS: readonly string[];
/** Compound-file magic: the first bytes of a binary `.RSP` project container. */
export declare const COMPOUND_FILE_MAGIC: readonly number[];
/** The read cap, shared with the binary readers. */
export declare const MAX_TEXT_BYTES: number;
/** How many structure issues one parse keeps before folding the rest into a count. */
export declare const MAX_ISSUES = 200;
/** The schema number this reader understands. */
export declare const SUPPORTED_EXPORT_SCHEMA = 1;
/** The branch-delimiter mnemonics of the neutral rung text. */
export declare const BRANCH_TOKENS: readonly string[];
/**
 * The PLC-5 instruction mnemonics the census recognises.
 *
 * The list is the authored instruction set of this bundle's knowledge collection. A
 * mnemonic outside it is reported as unknown, not guessed at; an export may carry a
 * newer instruction than this catalogue.
 */
export declare const KNOWN_INSTRUCTIONS: readonly string[];
/** One issue the parser found, with a line number and an actionable fix. */
export interface Pc5Issue {
    /** 1-based line in the exported text. */
    readonly line: number;
    readonly severity: 'error' | 'warning';
    /** A stable code such as `UNKNOWN_RECORD` or `DUPLICATE_PROGRAM_FILE`. */
    readonly code: string;
    readonly message: string;
    readonly fix: string;
}
/** One `MNEMONIC(operands)` token lifted from a rung's neutral text. */
export interface Pc5InstructionToken {
    readonly mnemonic: string;
    readonly operands: readonly string[];
}
/** One parsed `RUNG` record. */
export interface Pc5Rung {
    readonly fileNumber: number;
    readonly number: number;
    readonly line: number;
    readonly text: string;
    readonly instructions: readonly Pc5InstructionToken[];
    /** Number of `BST`/`NXB`/`BND` delimiters in this rung. */
    readonly branches: number;
    /** Text the reader could not attribute to a known token, empty when clean. */
    readonly residual: string;
}
/** One parsed `PROGRAM_FILE` section. */
export interface Pc5ProgramFile {
    readonly number: number;
    readonly kind: 'LADDER' | 'SFC';
    readonly name: string;
    readonly line: number;
    readonly rungs: Pc5Rung[];
}
/** One parsed top-level `DATA_FILE` record. */
export interface Pc5DataFile {
    readonly type: string;
    readonly number: number;
    readonly name: string;
    readonly elements: number;
    readonly line: number;
}
/** The header fields the export may carry. */
export interface Pc5Header {
    readonly exportVersion: number | null;
    readonly processor: string | null;
    readonly project: string | null;
    readonly revision: string | null;
}
/** One parsed export. */
export interface Pc5Export {
    readonly header: Pc5Header;
    readonly files: readonly Pc5ProgramFile[];
    readonly dataFiles: readonly Pc5DataFile[];
    readonly issues: readonly Pc5Issue[];
    readonly issuesOmitted: number;
    readonly lineCount: number;
    /** True when the `END` record was seen. */
    readonly ended: boolean;
    /** 1-based line of the last non-comment, non-blank record. */
    readonly lastRecordLine: number;
}
/** A format or content failure the text tools report as a typed envelope. */
export declare class Pc5TextError extends Error {
    readonly code: string;
    readonly fix: string;
    readonly candidates: readonly string[];
    constructor(code: string, message: string, fix: string, candidates?: readonly string[]);
}
/** The three kinds a byte sample can be. */
export type Pc5ByteKind = 'text' | 'binary-project' | 'binary';
/**
 * Classify bytes before decoding: the reader refuses a decode it cannot trust.
 *
 * @param bytes - The file content.
 * @returns `binary-project` for compound-file magic, `binary` for NUL bytes, else `text`.
 */
export declare function sniffPc5Bytes(bytes: Uint8Array): Pc5ByteKind;
/**
 * Decode a text export, stripping a UTF-8 byte-order mark.
 *
 * A file that is not valid UTF-8 is a content failure, not a best-effort decode: the
 * message names the line of the first bad byte so the caller can convert the file.
 *
 * @param bytes - The file content, already classified as text.
 * @returns The decoded text with a trailing `\r` normalisation left for the parser.
 */
export declare function decodePc5Text(bytes: Uint8Array): string;
/**
 * Lift the instruction tokens out of one rung's neutral text.
 *
 * Branch delimiters (`BST(...)`, `NXB(...)`, `BND()`) are counted, not returned as
 * instructions, and their contents are scanned so the instructions inside a branch are
 * still censused. Text that cannot be attributed is returned as `residual`.
 *
 * @param text - The rung text after the `RUNG <n>` field.
 * @returns The instruction tokens, the branch count and the residual text.
 */
export declare function parseRungText(text: string): {
    instructions: Pc5InstructionToken[];
    branches: number;
    residual: string;
};
/**
 * Parse one text export.
 *
 * Fatal content failures throw {@link Pc5TextError}: an empty file, a file whose first
 * record is not `PC5 EXPORT <n>`, or an export schema this reader does not know.
 * Everything else — an unknown record, a missing `END`, a duplicate number — is an
 * issue in the returned structure so a report can show what the file actually holds.
 *
 * @param text - The decoded export text.
 * @returns The parsed structure and its issues.
 */
export declare function parsePc5Text(text: string): Pc5Export;

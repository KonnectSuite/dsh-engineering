/** Source-positioned Logix tokens and NeutralText structure for static analysis. */
/** Offsets refer to UTF-16 positions in the original source, with an exclusive end. */
export interface LogicToken {
    readonly kind: 'identifier' | 'number' | 'string' | 'punctuation';
    readonly text: string;
    readonly start: number;
    readonly end: number;
    readonly line: number;
}
/** An unsupported or malformed source region; partial analysis retains its location. */
export interface SyntaxIssue {
    readonly offset: number;
    readonly message: string;
}
/** A ladder instruction or parallel branch retains its exact source extent. */
export type LadderNode = {
    readonly kind: 'instruction';
    readonly name: string;
    readonly operands: readonly (readonly LogicToken[])[];
    readonly start: number;
    readonly end: number;
} | {
    readonly kind: 'branch';
    readonly paths: readonly (readonly LadderNode[])[];
    readonly start: number;
    readonly end: number;
};
/** Tokenize Logix source without treating comments or quoted literals as symbols.
 * @param source - Original routine or rung text.
 * @returns Source tokens and lexical issues; newlines in comments and literals retain their positions.
 */
export declare function lexLogic(source: string): {
    tokens: readonly LogicToken[];
    issues: readonly SyntaxIssue[];
};
/** Parse standard NeutralText instructions and nested parallel branches.
 * @param source - One complete rung, including its terminator.
 * @returns Parsed nodes and located issues; malformed structure is never silently complete.
 */
export declare function parseLadder(source: string): {
    nodes: readonly LadderNode[];
    issues: readonly SyntaxIssue[];
};
/**
 * Read one rung written in either format.
 *
 * Studio's ladder clipboard carries no rung terminator, and a paste out of a routine is exactly
 * what an engineer hands this plugin, so a missing `;` is completed rather than refused. A block
 * of several rungs is refused with a message that names the tool which does take a block.
 *
 * @param source - One rung: NeutralText, or text copied straight out of a Studio routine.
 * @returns Parsed nodes, located issues, and the rung text with its terminator made explicit.
 */
export declare function parseRung(source: string): {
    nodes: readonly LadderNode[];
    issues: readonly SyntaxIssue[];
    text: string;
};
/**
 * Instructions carrying Studio's `?` operand placeholder.
 *
 * Studio writes `?` for an operand the engineer left unconnected, so a rung pasted out of a
 * routine can carry one. Writing `?` into an export hands the engineer a build error, so the
 * draft path refuses it instead.
 *
 * @param nodes - Parsed nodes of one rung.
 * @returns The mnemonics that have a `?` as one of their operands.
 */
export declare function placeholderOperands(nodes: readonly LadderNode[]): string[];
/**
 * Name the instruction that leaves a rung without an output.
 *
 * The right power rail must be driven by an output instruction; a branch at the
 * end is fine when every path ends in one.
 *
 * @param nodes - Parsed nodes of one rung.
 * @returns The read-only mnemonic at the rail, or undefined when the rung ends in an output.
 */
export declare function rightRailReader(nodes: readonly LadderNode[]): string | undefined;
/**
 * Render parsed rungs in the text Studio 5000 itself writes when a routine is copied.
 *
 * Studio's ladder clipboard is a flat token stream: the mnemonic, then its operands, space
 * separated, with no parentheses and no rung terminator, and a parallel branch wrapped in
 * `BST` … `NXB` … `BND`. The bracket form this plugin composes (`[path1,path2]`) parses here
 * but is not what a Studio paste expects, so a rung the plugin wrote could not be pasted into
 * a routine — which is exactly what the engineer tried to do and reported as broken.
 *
 * @param source - The rung text the nodes were parsed from; operand tokens are sliced from it.
 * @param nodes - Parsed nodes of one rung.
 * @returns The same rung in Studio's copy format, without its terminator.
 */
export declare function studioText(source: string, nodes: readonly LadderNode[]): string;
/**
 * One rung in this plugin's NeutralText, from text written in either format.
 *
 * A rung copied out of Studio carries no parentheses, so it cannot be written straight back
 * into an export: the file must carry NeutralText. This is the emitter that keeps that promise,
 * and it is why a pasted rung can be drafted without the engineer rewriting it first.
 *
 * @param source - The rung text the nodes were parsed from; operand tokens are sliced from it.
 * @param nodes - Parsed nodes of one rung.
 * @returns The rung in NeutralText, with its terminator.
 */
export declare function neutralText(source: string, nodes: readonly LadderNode[]): string;
/**
 * One rung in Studio's copy format, from text written in either format.
 *
 * @param source - One rung: this plugin's NeutralText, or text already copied out of Studio.
 * @returns The Studio copy form, or undefined when the rung does not parse.
 */
export declare function studioForm(source: string): string | undefined;
/** One address token sequence, including indices and its source occurrence. */
export interface AddressOccurrence {
    readonly text: string;
    readonly start: number;
    readonly end: number;
    readonly line: number;
    readonly indexTokens: readonly LogicToken[];
}
/** Read an identifier with optional program qualification, member paths and indices.
 * @param tokens - Source-positioned tokens.
 * @param offset - Index of the address's first identifier.
 * @returns The address and next token index, or undefined for malformed indices.
 */
export declare function addressAt(tokens: readonly LogicToken[], offset: number): {
    address: AddressOccurrence;
    next: number;
} | undefined;

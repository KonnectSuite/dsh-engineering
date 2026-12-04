/**
 * The instruction catalog the ladder composer validates against.
 *
 * Logix has no instruction dictionary inside an L5X export, so a generated rung
 * could previously name any identifier and still parse. This table is the
 * contract: an instruction, its operand slots and the kind each slot accepts.
 *
 * The set covers what engineering programs actually use - measured against a
 * 1279-tag, 860-rung project - rather than every instruction the vendor ships.
 * An unknown name is refused with the nearest catalog names; an AOI declared by
 * the project is accepted separately, because its pins live in the export.
 *
 * @module dsh-engineering-l5x/engine/instructions
 */
/** What one operand slot accepts. */
export type OperandKind = 'BOOL' | 'NUMBER' | 'ANY' | 'TIMER' | 'COUNTER' | 'STRING' | 'EXPRESSION' | 'ROUTINE' | 'LABEL' | 'KEYWORD';
/** One operand slot. */
export interface InstructionOperand {
    /** Slot name as the programming manual presents it. */
    readonly name: string;
    /** What the slot accepts. */
    readonly kind: OperandKind;
    /** True when the instruction accepts the slot but does not require it. */
    readonly optional?: boolean;
    /** Accepted tag types where the vendor restricts the slot; omitted means any type the kind allows. */
    readonly types?: readonly string[];
    /** Largest value the vendor accepts for a literal in this slot (unbounded when omitted). */
    readonly maximum?: number;
    /** Smallest value the vendor accepts for a literal in this slot (0 when omitted). */
    readonly minimum?: number;
    /** True when the slot must name one array element (Arr[0]), not the array tag. */
    readonly arrayElement?: boolean;
    /** True when the slot must name a declared array tag as a whole (Studio answers MUSTBEARRAY otherwise). */
    readonly arrayTag?: boolean;
    /** True when the slot takes an array tag or one of its elements, but not a scalar tag. */
    readonly arrayOrElement?: boolean;
    /** True when the slot must not name a whole array tag; Studio answers MUSTBEDISCRETE for one. */
    readonly noArray?: boolean;
    /** True for an array, structure or control operand that must be a tag but is not written. */
    readonly tagOnly?: boolean;
    /** True when Studio requires a tag here: a literal is refused at build with RxCMP_E_AUDIT_INVALIDOPKIND. */
    readonly writable?: boolean;
    /**
     * True when the slot must be an immediate literal, not a tag. Length, Position, Dimension and
     * the bit-number fields of the file/array instructions are pseudo-operands that Studio compiles
     * into the instruction word: a tag there builds as "Invalid kind of operand or argument".
     */
    readonly immediate?: boolean;
    /** True when this slot repeats for each remaining operand, as a JSR parameter list does. */
    readonly rest?: boolean;
}
/** One catalogued instruction. */
export interface InstructionInfo {
    /** Instruction mnemonic, upper case. */
    readonly name: string;
    /** Grouping shown by the listing tool. */
    readonly category: string;
    /** One line on what the instruction does. */
    readonly summary: string;
    /** Operand slots in written order. */
    readonly operands: readonly InstructionOperand[];
    /**
     * True when the catalogue knows the mnemonic but not its operand list. The composer refuses
     * these rather than claim an arity it cannot check; the rung text path still accepts them.
     */
    readonly notModelled?: boolean;
}
/** Scalar data types the composer treats as numbers. */
export declare const NUMERIC_TYPES: ReadonlySet<string>;
/** Timer data types. */
export declare const TIMER_TYPES: ReadonlySet<string>;
/** String data types the string instructions take. */
export declare const STRING_TYPES: ReadonlySet<string>;
/** Counter data types. */
export declare const COUNTER_TYPES: ReadonlySet<string>;
/** The catalog, in category order. */
export declare const INSTRUCTIONS: readonly InstructionInfo[];
/** The catalog entry for one mnemonic, following the alias table. */
export declare function instructionByName(name: string): InstructionInfo | undefined;
/** The catalog name a caller should use for a mnemonic. */
export declare function canonicalInstruction(name: string): string;
/** Up to `limit` catalog names closest to one unknown mnemonic. */
export declare function nearestInstructions(name: string, limit?: number): readonly string[];

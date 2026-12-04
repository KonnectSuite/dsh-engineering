/**
 * Compare saved declarations with the native rows an edit expects.
 *
 * The evidence names the exact fields that differ; it never repairs a mismatch.
 *
 * @module dsh-engineering-mwi/edit/compare
 */
/** The declaration fields a saved/native comparison covers. */
export declare const VARIABLE_FIELDS: readonly ["name", "type", "section", "group", "address", "initial_value", "description"];
/** A comparison outcome the edit helpers accept. */
export interface VariableComparison {
    readonly accepted: boolean;
    readonly evidence_kind: 'saved-declarations-only';
    readonly expected_count: number;
    readonly saved_count: number;
    readonly missing: string[];
    readonly unexpected: string[];
    readonly changed: {
        name: string;
        fields: string[];
        expected: Record<string, null | string>;
        saved: Record<string, null | string>;
    }[];
    readonly errors: string[];
}
/**
 * Compare expected and actual declaration rows by upper-cased name.
 *
 * @param expected - Declarations the edit expects after the mutation.
 * @param actual - Declarations read back from the saved project.
 * @returns The comparison with every difference named.
 */
export declare function compareVariables(expected: readonly Record<string, unknown>[], actual: readonly Record<string, unknown>[]): VariableComparison;

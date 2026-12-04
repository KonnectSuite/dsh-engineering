/**
 * The ECAD profile: the conventions one drawing set follows.
 *
 * The profile is inferred from what the drawings actually carry — the ACADE
 * `WD_M` drawing-properties block first, then the measured title-block layers
 * and labels — and every derived value records the evidence that produced it.
 * Nothing here invents a convention the drawings did not show; the defaults are
 * the ACADE IEC baseline and the inference either confirms them or leaves them
 * alone.
 *
 * @module dsh-engineering-ecad/engine/profile
 */
import type { EcadProfile, EcadProfileInference, EcadSheetModel, EcadTitleBlock } from './types.ts';
import type { InsertRecord } from './titleblock.ts';
/** Default device tag pattern: one to three family letters, a number, an optional suffix letter. */
export declare const DEFAULT_DEVICE_TAG_PATTERN = "^[A-Z]{1,3}[0-9]{1,4}[A-Z]?$";
/** Default wire label pattern: a short number with an optional suffix letter. */
export declare const DEFAULT_WIRE_LABEL_PATTERN = "^[0-9]{1,4}[A-Z]?$";
/** Default sheet reference pattern: `SEE SHEET 12`, `SHEET #12`, `SHEET 12`. */
export declare const DEFAULT_SHEET_REFERENCE_PATTERN = "(?:SEE\\s+)?SHEET\\s*#?\\s*([0-9]{1,4})";
/** One sheet handed to {@link inferProfile}. */
export interface InferProfileSheet {
    /** The built sheet model. */
    readonly model: EcadSheetModel;
    /** Title block already extracted for this sheet (with whatever profile was in force). */
    readonly titleBlock: EcadTitleBlock;
    /** Insert attribute rows, so `WD_M` can be read. Omit when unavailable. */
    readonly inserts?: readonly InsertRecord[];
}
/** Options of {@link inferProfile}. */
export interface InferProfileOptions {
    /** Starting profile; defaults to {@link defaultProfile}. */
    readonly base?: EcadProfile;
}
/** A profile check result, used by {@link loadProfile}. */
export interface ProfileValidation {
    readonly ok: boolean;
    readonly problems: readonly string[];
}
/**
 * The ACADE IEC baseline profile.
 *
 * Deliberately close to the owner's corpus: `TITLE_BLOCK` labels, ACADE default
 * layer names from `WD_M`, and the three patterns the skill quotes. `minTextHeight`
 * is small enough to be useful and can be set to 0 to disable the rule.
 */
export declare function defaultProfile(): EcadProfile;
/**
 * Infer a profile from a set of built sheets.
 *
 * @param sheets - models with their detected title blocks and, when available, insert attributes.
 * @param options - optional base profile to extend.
 * @returns the profile, the evidence rows that justify it, and an overall confidence.
 */
export declare function inferProfile(sheets: readonly InferProfileSheet[], options?: InferProfileOptions): EcadProfileInference;
/**
 * Parse and schema-check a stored profile.
 *
 * @param json - profile text or already-parsed value.
 * @returns the profile with every documented field present.
 */
export declare function loadProfile(json: string | unknown): EcadProfile;
/**
 * Schema check for a stored profile.
 *
 * `schema` is required; every other field is checked only when it is present,
 * because {@link loadProfile} fills absent fields from {@link defaultProfile}.
 *
 * @param value - candidate value.
 */
export declare function validateProfile(value: unknown): ProfileValidation;
/**
 * Whether a value is a valid profile.
 *
 * @param value - candidate value.
 */
export declare function isEcadProfile(value: unknown): value is EcadProfile;
/**
 * Serialise a profile deterministically (two-space JSON with a trailing newline).
 *
 * @param profile - the profile.
 */
export declare function serializeProfile(profile: EcadProfile): string;

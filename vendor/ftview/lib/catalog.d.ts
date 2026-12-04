/**
 * The object catalog: what the open export actually contains, per type.
 *
 * The XSD says which attributes are legal; this says which ones this project
 * uses, how often, and with what values. That is the difference between an agent
 * guessing an attribute name and an agent reading the house pattern, and it
 * costs nothing: the objects are already parsed.
 *
 * The type NAMES are not listed here any more. A hand-kept list of 34 names
 * drifted until it offered eight names no Machine Edition schema declares and
 * refused sixty-five real ones, so an agent that trusted it drafted elements
 * Studio would not import and could not draft objects the vendor itself writes.
 * The vocabulary now comes from the schema — the installed `Gfx-ME*.xsd`, or the
 * committed snapshot when Studio is absent — through `vocabulary()` in schema.ts.
 * What stays here is the craft layer: what each family needs to be useful, and
 * what to answer when an agent reaches for a name from another product.
 *
 * @module dsh-engineering-ftview/catalog
 */
import type { DisplayObject } from './model.ts';
/** One attribute usage. */
export interface AttributeUsage {
    /** Attribute name as written in the export. */
    readonly name: string;
    /** How many objects of this type carry it. */
    readonly used: number;
    /** Up to three distinct values seen, for enumerations and colours. */
    readonly examples: readonly string[];
}
/** One object type in the export. */
export interface ObjectType {
    /** Element name, e.g. `momentaryButton`. */
    readonly type: string;
    /** How many objects of this type the export declares. */
    readonly used: number;
    /** Attributes in descending usage. */
    readonly attributes: readonly AttributeUsage[];
    /** Example object names, up to three. */
    readonly names: readonly string[];
}
/** What the catalog is built from. */
export interface CatalogSource {
    readonly displays: readonly {
        readonly name: string;
        readonly objects: readonly DisplayObject[];
    }[];
}
/**
 * Build the catalog from one export.
 *
 * A parsed display carries the parts as well as the objects: `caption`, `state`,
 * `animations`, `connections` and friends are child elements, and the parser
 * walks them all. Passing the schema's display element names keeps those parts
 * out of the type list, so `used_types` answers "what can I place here" and not
 * "what tags appear in the file".
 *
 * @param app - The scanned application.
 * @param only - Element names to count; every other element is a part, not an object.
 * @returns Types in descending usage, attributes in descending usage.
 */
export declare function observeObjects(app: CatalogSource, only?: ReadonlySet<string>): ObjectType[];
/**
 * Whether one element name is a control a person presses with a finger.
 *
 * The rule is the vendor's own naming: every press target in the Machine
 * Edition schema ends in `Button`, and the keypad objects end in `Key`. A
 * hand-picked list of seven missed the alarm, user, audit-trail and keypad
 * controls, and carried one name (`maintainButton`) no schema declares.
 *
 * @param type - The display element name.
 * @returns True when the touch-target rule applies to it.
 */
export declare function isPressTarget(type: string): boolean;
/**
 * Names agents reach for that the Machine Edition schema does not declare.
 *
 * Each is a real concept in FactoryTalk View — most come from Studio
 * Professional Edition vocabulary or from the runtime's feature names — so the
 * refusal says what the Machine Edition equivalent is instead of only saying no.
 * An agent that reads `trend` or `recipe` off a Screen Builder tutorial gets
 * this answer rather than a list of 91 names.
 */
export declare const PHANTOM_HINTS: Readonly<Record<string, string>>;
/**
 * What each family needs to be useful in Studio, for the families an agent is
 * most likely to draft.
 *
 * This is the craft layer, not the contract: the schema decides which names and
 * attributes exist, and `ftview_object_types` merges these notes over it. The
 * `required` list is what a draft should set to be useful — geometry and the
 * driving attribute — which is wider than what the schema declares mandatory
 * (across the 91 display types the schema declares exactly one mandatory
 * attribute: activeX `classId`). The `children` list is what the schema allows
 * as child elements, taken from the resolved type including its base chain:
 * `text` carries its words in the `caption` ATTRIBUTE and allows no `<caption>`
 * child, and the button family splits — `momentaryButton`, `maintainedButton`,
 * `latchedButton`, `multistateButton` and `interlockedButton` carry `<states>`,
 * while `gotoButton`, `rampButton`, `closeButton` and `macroButton` carry
 * `<caption>` and `<imageSettings>` and no `<states>`.
 */
export declare const TYPE_GUIDE: Readonly<Record<string, {
    required: readonly string[];
    children?: readonly string[];
    note: string;
}>>;

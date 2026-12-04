/**
 * The FactoryTalk View ME display vocabulary, generated.
 *
 * Source: `packages/ftview/schema/me-schema.json` (Gfx-ME16.xsd, 91 element(s)).
 * Regenerate with `pnpm schema:ftview:vocabulary`; `packages/ftview-viewer/test/vocabulary.spec.mjs`
 * fails when this file and the snapshot disagree, so never hand-edit it.
 *
 * `family` is how the object is drawn: every ME element descends from
 * `objectBaseType`, so `box` is the floor and no element is ever dropped.
 *
 * @module
 */
/** The vendor schema this vocabulary was derived from. */
export declare const SCHEMA = "Gfx-ME16.xsd";
/** The schema version number, as the vendor names it. */
export declare const SCHEMA_VERSION = 16;
/** How many display elements the schema declares. */
export declare const ELEMENT_COUNT = 91;
/** How an object is drawn. */
export declare const FAMILIES: readonly ["line", "path", "polygon", "polyPolygon", "angle", "ellipse", "roundedRectangle", "rectangle", "text", "image", "group", "panel", "button", "indicator", "chart", "list", "field", "activeX", "box"];
/** One family name. */
export type Family = (typeof FAMILIES)[number];
/** What the schema says about one element or part. */
export interface NodeFacts {
    readonly type: string;
    readonly family: Family;
    readonly attributes: readonly string[];
    readonly children: readonly string[];
    readonly requiredChildren: readonly string[];
}
/** Every display element the schema declares, by element name. */
export declare const ELEMENTS: Readonly<Record<string, NodeFacts>>;
/** The schema-defined parts, by part name (the rest are read generically). */
export declare const PARTS: Readonly<Record<string, NodeFacts>>;
/**
 * Every part name the schema declares, typed or not.
 *
 * A part is a child element, never an object: `<caption>`, `<imageSettings>`,
 * `<threshold>` and `<innerPolygon>` are parts of the object around them. A
 * renderer that tells objects from parts by a hand-kept list of names ends up
 * drawing a `<caption>` as a box of its own — measured on a real export, where
 * 19 objects became 41 drawn shapes and every caption was reported as an
 * unknown element. This list is the schema's answer, so the set cannot drift.
 */
export declare const PART_NAMES: readonly string[];
/** The facts for one element, or `undefined` when the schema does not name it. */
export declare function elementFacts(name: string): NodeFacts | undefined;
/** The facts for one part, or `undefined` when it is read generically. */
export declare function partFacts(name: string): NodeFacts | undefined;
/** Whether the schema declares one attribute on a node. */
export declare function declaresAttribute(node: string, attribute: string): boolean;

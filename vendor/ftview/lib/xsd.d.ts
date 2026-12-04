/**
 * Read the display vocabulary out of the vendor schema.
 *
 * Studio ships `Gfx-ME*.xsd` beside the application and validates every display
 * against it, so the schema — not a hand-kept list — is what says which object
 * types exist, which attributes each one takes, and which values are legal. A
 * list kept by hand drifts: the one this component used offered eight element
 * names no ME schema declares and refused sixty-five real ones, so an agent
 * could only discover that at import time, in Studio.
 *
 * Resolving an XSD needs four things a naive walk misses, each proved against
 * the installed Gfx-ME16.xsd and against 74 vendor-authored displays:
 *
 *   - the object elements are declared INLINE in the `gfx` root's anonymous
 *     complexType, not as top-level elements, so a top-level element map finds
 *     only `gfx` itself;
 *   - `use="required"` on an attribute **reference** overrides the global
 *     declaration (`<xs:attribute ref="classId" use="required"/>` on `activeX`);
 *   - `attributeGroup` references and global attribute references carry most of
 *     the attribute set (fonts, borders, gradients, touch margins, references);
 *   - content models nest containers (`groupType` is a `choice` inside a
 *     `sequence`), so children must be read by descending, not one level deep.
 *
 * The result is a plain, JSON-serialisable model: the drafting tools check an
 * attribute name or an enumerated value against it before the draft is written,
 * and `scripts/sync-ftview-schema.ts` writes it beside the payload so a machine
 * without Studio still has a vocabulary to draft against.
 *
 * @module dsh-engineering-ftview/xsd
 */
/** One attribute as the schema declares it for one type. */
export interface SchemaAttribute {
    /** True when the schema requires it (including through an attribute ref). */
    readonly required: boolean;
    /** Declared type name, when the schema names one. */
    readonly type?: string;
    /** Legal values, when the type is an enumeration or a union that names some. */
    readonly values?: readonly string[];
    /** Regular expressions the type allows a value to match instead of naming it. */
    readonly patterns?: readonly string[];
    /** Lowest value the type allows, when its restriction says so. */
    readonly min?: number;
    /** Highest value the type allows, when its restriction says so. */
    readonly max?: number;
    /** The schema's own default, when it declares one. */
    readonly default?: string;
}
/** One complex type as the schema declares it, with its base chain merged. */
export interface SchemaType {
    /** The type it extends, when it does. */
    readonly base?: string;
    /** Attribute name → declaration. */
    readonly attributes: Readonly<Record<string, SchemaAttribute>>;
    /** Child element names the schema allows inside it. */
    readonly children: readonly string[];
    /** Child element name → the type that declares it, for the children that have one. */
    readonly childTypes: Readonly<Record<string, string>>;
    /**
     * Child elements the schema requires here. XSD defaults `minOccurs` to 1, so a
     * declaration without it is required; the vendor marks the optional ones with
     * `minOccurs="0"`, and a member of a `<choice>` is only written when that
     * branch is taken, so a choice never makes a child required.
     */
    readonly requiredChildren: readonly string[];
}
/** One resolved display schema. */
export interface SchemaModel {
    /** Schema file name, e.g. `Gfx-ME16.xsd`. */
    readonly schema: string;
    /** The version number taken from that name. */
    readonly version: number;
    /** The object element names a display may contain, as the schema declares them. */
    readonly displayChildren: readonly string[];
    /** Display element name → the complex type that declares it. */
    readonly elements: Readonly<Record<string, string>>;
    /** Type name → declaration, for every type the schema names. */
    readonly types: Readonly<Record<string, SchemaType>>;
    /** Child element names that are parts of an object, not objects themselves. */
    readonly parts: readonly string[];
}
/** The snapshot written beside the payload for a host with no Studio. */
export interface SchemaSnapshot extends SchemaModel {
    /** Where the schema it was read from came from. */
    readonly source: {
        readonly file: string;
        readonly bytes: number;
        readonly sha256: string;
    };
    /** What the model does not settle. */
    readonly coverage: string;
    /** When it was generated. */
    readonly generated: string;
}
/**
 * Resolve one XSD into the vocabulary the drafting tools check against.
 *
 * @param fileName - Schema file name, used for the version and the report.
 * @param xml - The schema text.
 * @returns The resolved model: display children, per-type attributes and children, parts.
 */
export declare function parseSchemaModel(fileName: string, xml: string): SchemaModel;
/** One problem found in a drafted object before it is written. */
export interface DraftFinding {
    /** What kind of problem this is. */
    readonly kind: 'unknown-attribute' | 'invalid-value' | 'missing-attribute' | 'unknown-child' | 'missing-child' | 'engine-constraint';
    /** The attribute or child element named. */
    readonly name: string;
    /** What to do about it, written for the agent that made the call. */
    readonly message: string;
}
/** The resolved type of one display element, or undefined when the schema has no such element. */
export declare function displayType(model: SchemaModel, element: string): SchemaType | undefined;
/**
 * How one display element carries its words: state faces, a caption child, or a
 * caption attribute.
 *
 * Nothing here is a rule anyone should hand-keep. The earlier hand-kept lists
 * were wrong in both directions — they refused faces the schema allows (a
 * `multistateButton` takes up to 254) and wrote an `Error` face on families the
 * schema forbids one for (`interlockedButton`, the list and control selectors).
 */
export interface ObjectFamily {
    /** The element has a `<states>` child, so its text lives in state faces. */
    readonly states: boolean;
    /** The element has a `<caption>` child. */
    readonly captionChild: boolean;
    /** The element declares a `caption` attribute. */
    readonly captionAttribute: boolean;
    /** The element has a `<connections>` child. */
    readonly connections: boolean;
    /** The state-id domain the family declares, when it declares state faces. */
    readonly stateId?: {
        values?: readonly string[];
        min?: number;
        max?: number;
    };
    /**
     * The type that declares one `<state>` face, when the element has faces. It
     * says what `<state>` itself may carry, which differs per control: a list
     * indicator's face carries only `value` and `stateId`, a symbol's carries
     * `borderColor`, a push button's carries the fill and pattern colours.
     */
    readonly stateType?: SchemaType;
    /**
     * The type behind the face's `<caption>` child, when its faces declare one. A
     * list indicator's caption type declares five attributes and an alignment of
     * `left|center|right`; a push button's declares the font set and
     * `middleCenter`. Writing the button shape onto every control is what made the
     * vendor validator reject the selectors.
     */
    readonly faceCaptionType?: SchemaType;
    /**
     * The type behind the face's `<imageSettings>` child, when its faces declare
     * one. A symbol's face has no caption at all — its words cannot be text, and
     * its colour lives here, so this is where a symbol face's colour goes.
     */
    readonly faceImageType?: SchemaType;
}
/**
 * The caption and state-face shape of one display element.
 *
 * Walks element → its type → `<states>` → `<state>` → `stateId`, so the domain
 * comes from the schema and not from a rule of thumb about buttons.
 *
 * @param model - The resolved schema model.
 * @param element - Display element name, e.g. `momentaryButton`.
 * @returns The family, or undefined when the schema declares no such element.
 */
export declare function objectFamily(model: SchemaModel, element: string): ObjectFamily | undefined;
/** Whether one state id is legal for the family, by its declared domain. */
export declare function stateIdAllowed(family: ObjectFamily, stateId: string): boolean;
/** One face field a caller may set on a `<state>` face. */
export interface DraftStateFace {
    readonly stateId?: string;
    readonly value?: number;
    readonly caption?: string;
    readonly fontSize?: number;
    readonly color?: string;
    readonly backColor?: string;
    readonly borderColor?: string;
    readonly blink?: boolean;
}
/** The face fields a draft may set, in the order they are checked. */
export declare const FACE_FIELDS: readonly (keyof DraftStateFace)[];
/** Where one face field belongs on this control, and how the schema declares it. */
export declare function faceFieldHome(family: ObjectFamily, field: string): {
    where: 'state' | 'caption' | 'image';
    declared: SchemaAttribute;
} | undefined;
/**
 * Findings for the state faces a draft writes, checked against the face the
 * schema declares for THIS control rather than the push-button shape the tool
 * used to write for every control.
 *
 * The vendor refused this: a list indicator's face declares five attributes and
 * an alignment of `left|center|right`, and the tool wrote the push-button face —
 * font family, size, bold, word wrap and `middleCenter` — onto all four of the
 * list and control selectors, three faces each. That is 132 of the 142 errors the
 * installed editor reported for a draft of the whole object library.
 *
 * @param family - The family for the element being drafted.
 * @param faces - The faces the draft sets, in order.
 * @returns The findings, named `state[n].field` so the caller can find the face.
 */
export declare function checkStateFaces(family: ObjectFamily, faces: readonly DraftStateFace[]): DraftFinding[];
/**
 * Findings for one part child the draft writes, e.g. `innerPolygon` on a
 * `polyPolygon`. The child is not a display object, so it is checked against the
 * type the parent declares for it.
 *
 * @param model - The resolved schema to check against.
 * @param element - The display element being drafted.
 * @param child - The child element name the draft writes.
 * @param attributes - Attribute name and value pairs the draft sets on the child.
 * @returns The findings, named `child.attribute`.
 */
export declare function checkDraftChild(model: SchemaModel, element: string, child: string, attributes: Iterable<readonly [string, string]>): DraftFinding[];
/** Names close to `wanted`, so a refusal can name what was probably meant. */
export declare function nearNames(wanted: string, candidates: readonly string[], limit?: number): string[];
/** One legal-value list, shortened for a message when the schema offers many. */
export declare function valueList(values: readonly string[], limit?: number): string;
/** What a declared value domain accepts, spelled out for a refusal message. */
export declare function domainText(declared: {
    values?: readonly string[];
    patterns?: readonly string[];
    min?: number;
    max?: number;
}): string;
/**
 * Check one drafted object against the schema before it is written.
 *
 * The vendor schema is strict and Studio refuses a display it cannot validate,
 * so a name the schema does not declare is not a style choice: the import either
 * drops the object or the whole display. Checking here says which attribute is
 * wrong and what the schema offers instead, at the call that made the mistake,
 * rather than at `ftview_apply` after the whole draft has been built.
 *
 * Proved safe against 125 vendor-authored display files — the Displays folder of
 * every ME demo application installed on this host — so this refuses nothing a
 * vendor tool wrote. That replay is what caught `colorType` being a union of a
 * `#rrggbb` pattern and 147 named colours: reading only the enumeration refused
 * every hex colour Rockwell's own displays carry.
 *
 * @param model - The resolved schema to check against.
 * @param element - The display element name being drafted, e.g. `momentaryButton`.
 * @param attributes - Attribute name and value pairs the draft sets.
 * @param childNames - Child element names the draft writes (caption, states, …).
 * @param options - Set `requireAll` false when only the changed attributes are known.
 * @returns The findings, empty when the object matches the schema. A child the
 *   schema declares required and the draft does not write is reported as
 *   `missing-child`: `polyPolygon` needs an `<innerPolygon>`, and until the tool
 *   could write parts the object could not be drafted at all.
 */
export declare function checkDraftObject(model: SchemaModel, element: string, attributes: Iterable<readonly [string, string]>, childNames?: readonly string[], options?: {
    requireAll?: boolean;
}): DraftFinding[];
/**
 * Check a drafted object for property combinations the schema allows and the
 * installed editor refuses.
 *
 * The schema is necessary and not sufficient. A draft of all 91 object types
 * validated clean against Gfx-ME16.xsd, and SEAddComponent still refused these
 * properties while importing them — and dropped the polyPolygon object outright.
 * Each rule below is measured, not read: it quotes the editor's own line from
 * the import log, and the boundary is what the import showed, not what the
 * message implies. The owner's complaint — an XML edit that does not land —
 * is exactly this gap, so the refusal moves to the call that stages it.
 *
 * What the editor only clamps or drops silently is NOT refused here: a clamp
 * (fontSize below 2 lands as 2) still lands, and inventing a rule for a silent
 * drop (auditTrailDetail loses linesPerAudit and the selection colours with no
 * message) would be a guess. Both are recorded in the knowledge pages instead.
 *
 * @param model - The resolved schema to check against.
 * @param element - The display element name being drafted.
 * @param attributes - Attribute name and value pairs the draft sets.
 * @param childNames - Child element names the draft writes, repeats included.
 * @param faces - The state faces the draft writes, when the control has any.
 * @returns The findings, empty when no refused combination is present.
 */
export declare function checkDraftCombos(model: SchemaModel, element: string, attributes: Iterable<readonly [string, string]>, childNames?: readonly string[], faces?: readonly DraftStateFace[]): DraftFinding[];

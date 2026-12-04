/**
 * Text-level edits over an ME export.
 *
 * Every transform changes only the targeted bytes: an attribute on one tag, a
 * display's name attribute, or one tag CSV row. Nothing is re-serialized, so
 * unknown elements, comments and formatting survive.
 *
 * @module dsh-engineering-ftview/edit/operations
 */
import { type SchemaModel } from '../xsd.ts';
/** Set one attribute on a display or one of its named objects. */
export interface DisplaySetOperation {
    readonly kind: 'display_set';
    readonly file: string;
    readonly object?: string;
    readonly attribute: string;
    readonly value: string;
}
/** Add a display by copying an existing display file under a new name. */
export interface DisplayAddOperation {
    readonly kind: 'display_add';
    readonly copyFrom: string;
    readonly name: string;
}
/** Insert or update one HMI tag row, setting any wizard CSV columns the caller provides. */
export interface TagUpsertOperation {
    readonly kind: 'tag_upsert';
    readonly name: string;
    readonly description?: string;
    readonly type?: string;
    readonly readOnly?: string;
    readonly dataSource?: string;
    readonly security?: string;
    readonly alarmed?: string;
    readonly nativeType?: string;
    readonly valueType?: string;
    readonly min?: string;
    readonly max?: string;
    readonly initial?: string;
    readonly scale?: string;
    readonly offset?: string;
    readonly deadBand?: string;
    readonly units?: string;
    readonly offLabel?: string;
    readonly onLabel?: string;
    readonly initialLabel?: string;
    readonly lengthString?: string;
    readonly initialString?: string;
    readonly retentive?: string;
    readonly address?: string;
}
/** The updatable tag field names, excluding `kind` and `name`. */
export declare const TAG_UPSERT_FIELDS: readonly (keyof TagUpsertOperation)[];
/**
 * Pull the tag columns present on a loose record (tool args or a JSON entry).
 *
 * Non-string values are ignored so a malformed entry cannot smuggle a number into a
 * CSV cell; an empty string is kept, since blanking a column is a legitimate edit.
 */
export declare function tagFields(source: Record<string, unknown>): Partial<Omit<TagUpsertOperation, 'kind' | 'name'>>;
/** Add one alarm trigger, with its first message row, to an Alarms.xml. */
export interface AlarmAddOperation {
    readonly kind: 'alarm_add';
    readonly file: string;
    readonly type: 'bit' | 'value';
    readonly exp: string;
    readonly label?: string;
    readonly text: string;
    readonly triggerValue?: string;
    readonly ackAll?: boolean;
    readonly audio?: boolean;
    readonly display?: boolean;
    readonly print?: boolean;
}
/** Change one attribute on an alarm trigger or message row. */
export interface AlarmSetOperation {
    readonly kind: 'alarm_set';
    readonly file: string;
    readonly target: 'trigger' | 'message';
    readonly id: string;
    readonly attribute: string;
    readonly value: string;
}
/** Remove one alarm trigger and every message that points at it. */
export interface AlarmDeleteOperation {
    readonly kind: 'alarm_delete';
    readonly file: string;
    readonly trigger: string;
}
/** One staged edit. */
export type EditOperation = DisplaySetOperation | DisplayAddOperation | TagUpsertOperation | DisplayCreateOperation | ObjectAddOperation | ObjectSetOperation | ObjectDeleteOperation | ObjectOrderOperation | AlarmAddOperation | AlarmSetOperation | AlarmDeleteOperation;
/** Create a new display file from a schema-valid skeleton. */
export interface DisplayCreateOperation {
    readonly kind: 'display_create';
    readonly file: string;
    readonly name: string;
    readonly width: number;
    readonly height: number;
    readonly displayType?: string;
    readonly backColor?: string;
    readonly displayNumber?: number;
}
/** Add one object to a display, optionally inside a named group. */
export interface ObjectAddOperation {
    readonly kind: 'object_add';
    readonly file: string;
    readonly type: string;
    readonly name: string;
    readonly attributes: Readonly<Record<string, string>>;
    readonly parent?: string;
    readonly index?: number;
    readonly connections?: Readonly<Record<string, string>>;
    readonly caption?: string;
    readonly states?: readonly ObjectState[];
    readonly animations?: ObjectAnimations;
    /** Part children the schema declares inside this object, e.g. an `innerPolygon`. */
    readonly children?: readonly ObjectPart[];
}
/**
 * One part child written inside an object, before the children the tool manages.
 *
 * A `polyPolygon` is not complete without an `<innerPolygon>`, and a `gauge`
 * carries its `<threshold>` rows, so an object cannot be authored without a way
 * to write a part. The element must be one the schema declares on this type.
 */
export interface ObjectPart {
    /** The child element name, as the schema declares it on the parent type. */
    readonly element: string;
    /** Attributes to write on it, in insertion order. */
    readonly attributes?: Readonly<Record<string, string>>;
}
/**
 * One face of a button or indicator, written as `<states><state>`.
 *
 * Each field is written where THIS control's schema declares it: on `<state>`, on
 * its `<caption>` child, or on its `<imageSettings>` child. A symbol's face has no
 * caption at all and a list indicator's caption declares no font, so a field with
 * nowhere to go is left out rather than written where the vendor rejects it. The
 * tool used to write the push-button face — the font set, `backStyle`,
 * `wordWrap` and `alignment="middleCenter"` — onto every control's faces, which
 * is what made the installed editor refuse the list and control selectors.
 */
export interface ObjectState {
    /** State id as the export writes it: "0", "1" or "Error" for buttons. */
    readonly stateId?: string;
    /** Value that selects this state on a value-triggered indicator. */
    readonly value?: number;
    /** Caption drawn on the face, where this control's face declares one. */
    readonly caption?: string;
    /** Caption font size, where its caption declares one. */
    readonly fontSize?: number;
    /** Face colour, on the caption or image child the face declares. */
    readonly color?: string;
    /** Face background colour, where the face or its child declares one. */
    readonly backColor?: string;
    /** Face border colour, where the face declares one. */
    readonly borderColor?: string;
    /** Blink the face, where the face or its child declares it. */
    readonly blink?: boolean;
}
/** Animations attached to an object. */
export interface ObjectAnimations {
    /** Show or hide the object while an expression is true. */
    readonly visibility?: {
        readonly expression: string;
        readonly expressionTrueState?: 'visible' | 'invisible';
    };
}
/** Change attributes, caption or connections on an existing object. */
export interface ObjectSetOperation {
    readonly kind: 'object_set';
    readonly file: string;
    readonly object: string;
    readonly attributes: Readonly<Record<string, string>>;
    readonly caption?: string;
    readonly connections?: Readonly<Record<string, string>>;
}
/** Remove one object from a display. */
export interface ObjectDeleteOperation {
    readonly kind: 'object_delete';
    readonly file: string;
    readonly object: string;
}
/** Move one object within its siblings, changing z-order. */
export interface ObjectOrderOperation {
    readonly kind: 'object_order';
    readonly file: string;
    readonly object: string;
    readonly index: number;
}
/** Escape one XML attribute value. */
export declare function escapeAttribute(value: string): string;
/** Escape one CSV cell when it needs quoting, honouring the row's separator. */
export declare function encodeCell(value: string, delimiter?: ',' | ';'): string;
/**
 * Set one attribute on a display root or object, preserving the rest byte for byte.
 *
 * @param xml - Display XML.
 * @param object - Object name, or undefined for the display root.
 * @param attribute - Attribute to set; a plain XML name.
 * @param value - New value.
 * @returns The modified XML.
 */
export declare function setAttribute(xml: string, object: string | undefined, attribute: string, value: string): string;
/**
 * Rename a display root.
 *
 * A Studio ME export names a display by its file, and its root is `<gfx>` with no
 * `name` attribute — `Gfx-ME17.xsd` rejects one. Only the older `<display
 * name="…">` shape carries the name in the document, so only that shape is
 * rewritten here; the file rename is what names a `<gfx>` display.
 *
 * @param xml - Display XML.
 * @param name - New display name.
 * @returns The modified XML.
 */
export declare function renameDisplay(xml: string, name: string): string;
/**
 * Insert or update one tag row in the CSV.
 *
 * @param csv - Whole tag CSV.
 * @param tag - Tag name and the columns to set.
 * @returns The modified CSV.
 */
export declare function upsertTag(csv: string, tag: TagUpsertOperation): string;
/**
 * Build a new display document from a schema-valid skeleton.
 *
 * The schema version must follow the export, not the newest schema this
 * project knows about: Studio's Add Component Tool resolves the
 * `xsi:noNamespaceSchemaLocation` name against the schemas its own release
 * installed. A display written as `Gfx-ME17.xsd` on a Studio release whose
 * newest schema is `Gfx-ME16.xsd` imports with "schema could not be found" and
 * drops every object, leaving an empty display. The caller therefore passes
 * the version found in the opened export's existing display files; when none
 * declares one the default is the newest schema this host can see, never a
 * release number written into the source.
 *
 * @param op - Display identity and size.
 * @param schemaVersion - ME major version for `xsi:noNamespaceSchemaLocation`, e.g. "16".
 * @returns Whole XML text.
 */
export declare function createDisplay(op: DisplayCreateOperation, schemaVersion?: string): string;
/**
 * Add one object to a display.
 *
 * The schema model decides the shape: whether the element carries its words in
 * `<states>` faces, in a `<caption>` child, or in a `caption` attribute, and
 * what state ids the family declares. A caption requested on an element the
 * schema gives no caption mechanism is refused here rather than written as an
 * attribute Studio will reject.
 *
 * @param xml - Display XML.
 * @param op - Object type, name, geometry and connections.
 * @param model - The schema model for the export's schema version.
 * @returns The modified XML.
 */
export declare function addObject(xml: string, op: ObjectAddOperation, model: SchemaModel): string;
/**
 * Change attributes and connections on an existing object.
 *
 * @param xml - Display XML.
 * @param op - Target object and the changes.
 * @param model - The schema model, which decides the caption shape the target's element expects.
 * @returns The modified XML.
 */
export declare function setObject(xml: string, op: ObjectSetOperation, model: SchemaModel): string;
/**
 * Remove one object.
 *
 * @param xml - Display XML.
 * @param op - Target object.
 * @returns The modified XML.
 */
export declare function deleteObject(xml: string, op: ObjectDeleteOperation): string;
/**
 * Move one object within its siblings.
 *
 * @param xml - Display XML.
 * @param op - Target object and the new index.
 * @returns The modified XML.
 */
export declare function orderObject(xml: string, op: ObjectOrderOperation): string;
/** Attributes the alarm wizard writes on a `<trigger>` row; the import accepts these. */
export declare const TRIGGER_ATTRIBUTES: Set<string>;
/** Attributes the alarm wizard writes on a `<message>` row; the import accepts these. */
export declare const MESSAGE_ATTRIBUTES: Set<string>;
/**
 * Add one alarm trigger with its first message row.
 *
 * Ids follow the wizard's own numbering (T and M, highest plus one), the new
 * trigger inherits the defaults the wizard gives a bit trigger, and the message
 * row is written in the shape the wizard exports, so a re-import round-trips.
 *
 * @param xml - Whole Alarms.xml.
 * @param op - Trigger expression and message text.
 * @returns The modified alarm document.
 */
export declare function addAlarm(xml: string, op: AlarmAddOperation): string;
/**
 * Change one attribute on one alarm trigger or message row.
 *
 * @param xml - Whole Alarms.xml.
 * @param op - Target row, attribute and new value.
 * @returns The modified alarm document.
 */
export declare function setAlarmAttribute(xml: string, op: AlarmSetOperation): string;
/**
 * Remove one alarm trigger and every message row that points at it.
 *
 * Deleting a trigger without its messages leaves rows whose `trigger` attribute
 * addresses nothing, which the wizard reports as import errors.
 *
 * @param xml - Whole Alarms.xml.
 * @param op - Trigger id to delete.
 * @returns The modified alarm document.
 */
export declare function deleteAlarm(xml: string, op: AlarmDeleteOperation): string;

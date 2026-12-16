/**
 * Read a FactoryTalk View ME alarm database without the alarm wizard.
 *
 * The application keeps its alarm database in `M_Alarms\MachineAlarms.mal`, an
 * OLE2 compound file with two streams: `Alarms` (numbers, expressions and the
 * header/trailer record) and `ls00000409` (the localised labels and message
 * text). Decoding those two streams reproduces the alarm XML the Alarm
 * Import/Export wizard writes, byte for byte - proven against wizard exports
 * from three applications (see `test/alarmdb.spec.ts`).
 *
 * Nothing here writes to the project store: the `.mal` is read, the XML is
 * rendered, and only the caller's output path is written.
 *
 * @module dsh-engineering-ftview/alarmdb
 */
/** One alarm trigger row. */
export interface AlarmTrigger {
    /** Trigger number as the XML names it: `T1`, `T2`, ... */
    readonly id: number;
    readonly type: 'bit' | 'value';
    readonly ackAllValue: number;
    readonly useAckAll: boolean;
    readonly ackTag: string;
    readonly exp: string;
    readonly messageTag: string;
    readonly messageHandshakeExp: string;
    readonly messageNotificationTag: string;
    readonly remoteAckExp: string;
    readonly remoteAckHandshakeTag: string;
    readonly label: string;
    readonly handshakeTag: string;
}
/** One alarm message row. */
export interface AlarmMessage {
    /** Message name as the XML writes it: `M1`, `M2`, ... */
    readonly id: string;
    /** 1-based position in the message table. */
    readonly ordinal: number;
    readonly triggerValue: string;
    readonly identifier: number;
    /** 1-based trigger number, or `0` when the message names no trigger. */
    readonly trigger: number;
    readonly backcolor: string;
    readonly forecolor: string;
    readonly audio: boolean;
    readonly display: boolean;
    readonly print: boolean;
    readonly messageToTag: boolean;
    readonly text: string;
}
/** A decoded alarm database, in the wizard's field order. */
export interface AlarmDatabase {
    readonly application: string;
    /** `Alarms` stream format version; only 16 is decoded. */
    readonly version: number;
    readonly historySize: number;
    readonly capacityHighWarning: number;
    readonly capacityHighHighWarning: number;
    readonly displayName: string;
    readonly holdTime: number;
    readonly maxUpdateRate: string;
    readonly embeddedServerUpdateRate: string;
    readonly silenceTag: string;
    readonly remoteSilenceExp: string;
    readonly remoteAckAllExp: string;
    readonly statusResetTag: string;
    readonly remoteStatusResetExp: string;
    readonly closeDisplayTag: string;
    readonly remoteCloseDisplayExp: string;
    readonly triggers: readonly AlarmTrigger[];
    readonly messages: readonly AlarmMessage[];
}
/** Where one application keeps its alarm database. */
export interface AlarmDatabaseFiles {
    readonly application: string;
    /** Application folder the database was found in. */
    readonly folder: string;
    /** `M_Alarms\MachineAlarms.mal` */
    readonly mal: string;
    /** Size of the `.mal`, in bytes. */
    readonly bytes: number;
}
/** A completed alarm export. */
export interface AlarmSnapshot {
    readonly application: string;
    /** Alarm database read. */
    readonly mal: string;
    /** XML written. */
    readonly path: string;
    readonly triggers: number;
    readonly messages: number;
    /** Size of the written file, in bytes. */
    readonly bytes: number;
}
/** One trigger record, exactly as the `Alarms` stream stores it. */
interface TriggerRecord {
    readonly slot: string | null;
    readonly exp: string | null;
    readonly ints: readonly [number, number, number, number];
    readonly pairs: readonly (readonly [string | null, string | null])[];
    readonly labelId: number;
}
/** One message record, exactly as the `Alarms` stream stores it. */
interface MessageRecord {
    readonly slot: string | null;
    readonly value: string | null;
    readonly ints: readonly [number, number, number, number, number, number];
}
/** Everything the `Alarms` stream holds. */
interface AlarmsStream {
    readonly version: number;
    readonly triggerCount: number;
    readonly triggers: readonly TriggerRecord[];
    readonly messageCount: number;
    readonly pad: number;
    readonly messages: readonly MessageRecord[];
    readonly trailer: {
        readonly ints: readonly number[];
        readonly pairs: readonly (readonly [string | null, string | null])[];
        readonly tail: readonly number[];
        readonly tailPairs: readonly (readonly [string | null, string | null])[];
    };
}
/** The localised string table. */
interface LsStream {
    readonly version: number;
    readonly count: number;
    readonly unknown: number;
    /** Resolve one string id, or `undefined` when the table has none. */
    readonly text: (id: number) => string | undefined;
}
/**
 * Read every named stream of an OLE2 compound file.
 *
 * Only what a `.mal` needs: header, FAT, mini FAT, directory and stream
 * chains. Small streams live in the mini stream, which is why the root entry is
 * read first.
 *
 * @param path - Compound file to read.
 * @returns Stream name to its bytes.
 */
export declare function readCompoundFile(path: string): ReadonlyMap<string, Buffer>;
/**
 * Parse the `Alarms` stream.
 *
 * Layout: `u32 version`, `u16 triggerCount`, the trigger records, `u32
 * messageCount`, `u16` pad, the message records, then the trailer that carries
 * the `<alarm>` header values.
 *
 * The message-section header has two observed encodings, both version 16: a
 * populated database writes `[count u32][pad u16]` (pad 0), and a near-empty
 * one writes `[count u16][reserved u32]` (reserved holds the no-trigger
 * sentinel). Both consume six bytes, so the records start at the same offset
 * either way; a count that cannot fit in the remaining bytes is the marker for
 * the narrow form.
 *
 * @param buf - `Alarms` stream bytes.
 * @returns Records in file order.
 */
export declare function parseAlarmsStream(buf: Buffer): AlarmsStream;
/**
 * Parse the `ls00000409` localised string table.
 *
 * Layout: `u16 version`, `u32 count`, `u32` unknown, then `count` 12-byte
 * entries (`u32 id`, `u32 charOffset`, `u32 0`), then the strings packed as
 * UTF-16LE with no separators. An entry ends where the next entry starts, and
 * the offset counts UTF-16 code units, not bytes.
 *
 * @param buf - `ls00000409` stream bytes.
 * @returns The table and a resolver by id.
 */
export declare function parseLsStream(buf: Buffer): LsStream;
/**
 * Decode the two streams into the wizard's field values.
 *
 * Field mapping, proven against wizard exports from three applications:
 *
 * - Trigger record: `slot` (unused), expression, four u32 `[type][?][use-ack-all]
 *   [ack-all-value]`, seven `(null, text)` pairs, then the label's string id.
 *   Pair 0 is `ack-tag`, 1 `message-tag`, 2 `remote-ack-exp` (proven on
 *   CC019_Main, whose pair 2 is `{[PLC]CMD_RESET}` and whose XML carries it as
 *   `remote-ack-exp`), 3 `message-handshake-exp`, 4 `message-notification-tag`,
 *   5 `remote-ack-handshake-tag`, 6 `handshake-tag`.
 * - Message record: `slot`, trigger-value, six u32 `[textId][flags][back][fore]
 *   [identifier][trigger]`. `flags` bit 0 is `display`, bit 8 is `audio`;
 *   colours are `0x00BBGGRR`. `trigger` is the *next* message's trigger minus
 *   one, so a message's trigger is the previous record's value plus one, and
 *   `0xFFFFFFFE` means "no trigger".
 * - The last message record is a settings record when its trigger-value string
 *   is empty; it is not a message, and its `[trigger]` field holds
 *   `history-size`.
 *
 * @param application - Application name, for the returned database.
 * @param streams - Stream name to bytes.
 * @returns The decoded database.
 */
export declare function decodeAlarmStreams(application: string, streams: ReadonlyMap<string, Buffer>): AlarmDatabase;
/**
 * Render the alarm XML exactly as the wizard writes it: UTF-8, no BOM, CRLF
 * line ends, four-space indent, and the wizard's attribute order.
 *
 * @param db - Decoded database.
 * @returns XML text, CRLF terminated.
 */
export declare function renderAlarmXml(db: AlarmDatabase): string;
/**
 * Encode rendered XML the way the wizard writes it: UTF-8 with no byte-order mark.
 *
 * @param xml - Rendered document.
 * @returns File bytes.
 */
export declare function alarmXmlBytes(xml: string): Buffer;
/**
 * The project store holding the applications.
 *
 * @returns Absolute path, from `%PUBLIC%`.
 */
export declare function storeRoot(): string;
/**
 * The default XML path for one application.
 *
 * The alarm wizard exports to `Alarms.xml`, which is the file a decoder is
 * usually compared against, so the default output is named after the
 * application instead (`<app>-Alarms.xml`, as the tag snapshot is
 * `<app>-Tags.CSV`). Pass the wizard's own path explicitly when it is wanted.
 *
 * @param application - Application name as the project store lists it.
 * @param folder - Application folder, when not the default store.
 * @returns Path for the decoded XML.
 */
export declare function defaultAlarmXml(application: string, folder?: string): string;
/**
 * Locate the alarm database of one application.
 *
 * @param application - Application name as the project store lists it.
 * @param folder - Application folder, when not the default store.
 * @returns The `.mal` and its size.
 */
export declare function findAlarmDatabase(application: string, folder?: string): AlarmDatabaseFiles;
/**
 * Read and decode the alarm database of one application.
 *
 * @param application - Application name as the project store lists it.
 * @param folder - Application folder, when not the default store.
 * @returns The decoded database.
 */
export declare function readAlarmDatabase(application: string, folder?: string): AlarmDatabase;
/**
 * Write the wizard-equivalent alarm XML for one application.
 *
 * @param application - Application name as the project store lists it.
 * @param output - XML file to write; defaults to the application's `Alarms.xml`.
 * @param folder - Application folder, when not the default store.
 * @returns What was written.
 */
export declare function exportAlarmSnapshot(application: string, output?: string, folder?: string): AlarmSnapshot;
export {};

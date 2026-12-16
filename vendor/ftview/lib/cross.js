/**
 * Cross-component references between a FactoryTalk View ME export and a
 * Studio 5000 L5X.
 *
 * The HMI side is the export already opened with `ftview_open`: its tag CSV
 * carries the device address each HMI tag points at, and the display files
 * carry the tag names their objects reference. The PLC side is read from the
 * L5X file itself, so no second project has to be opened.
 *
 * The match is deliberately name-based and one-directional: an HMI tag is
 * joined to a PLC tag when the device address root equals the PLC tag name,
 * ignoring case. Bit members and array elements join to their root tag.
 *
 * @module dsh-engineering-ftview/cross
 */
import { XMLParser } from 'fast-xml-parser';
/** Parse the tag and routine text out of an L5X. */
export function readL5x(text) {
    const parser = new XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: '',
        isArray: (name) => name === 'Tag' || name === 'Program' || name === 'Routine' || name === 'Rung' || name === 'Line',
    });
    const doc = parser.parse(text);
    const controller = doc?.RSLogix5000Content?.Controller;
    if (!controller)
        throw new Error('the file has no RSLogix5000Content/Controller element');
    const tags = [];
    const take = (list, scope) => {
        for (const entry of list ?? []) {
            if (typeof entry?.Name !== 'string')
                continue;
            // Dimensions are space separated ("256", "4 2"); the product is the one
            // number an element-index note can compare against.
            const dimensions = typeof entry.Dimensions === 'string'
                ? entry.Dimensions.split(/\s+/u).map(Number).filter(value => Number.isFinite(value)).reduce((total, value) => total * value, 1)
                : undefined;
            tags.push({
                name: entry.Name,
                dataType: String(entry.DataType ?? ''),
                scope,
                ...(dimensions === undefined || dimensions < 1 ? {} : { dimensions }),
            });
        }
    };
    take(controller.Tags?.Tag, 'controller');
    const texts = [];
    for (const program of controller.Programs?.Program ?? []) {
        const scope = typeof program?.Name === 'string' ? program.Name : 'program';
        take(program.Tags?.Tag, scope);
        for (const routine of program.Routines?.Routine ?? []) {
            for (const rung of routine?.RLLContent?.Rung ?? []) {
                const body = rung?.Text;
                const first = Array.isArray(body) ? body[0] : body;
                if (typeof first === 'string')
                    texts.push(first);
                else if (typeof first?.['#text'] === 'string')
                    texts.push(first['#text']);
            }
            for (const line of routine?.STContent?.Lines?.Line ?? []) {
                const body = typeof line === 'string' ? line : line?.['#text'];
                if (typeof body === 'string')
                    texts.push(body);
            }
        }
    }
    return { tags, texts };
}
/** Read an L5X from disk. */
/** Escape one literal for a regular expression. */
function escape(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
}
/** Count whole-word occurrences of a name in the texts. */
export function uses(texts, name) {
    const pattern = new RegExp(`(?<![A-Za-z0-9_])${escape(name)}(?![A-Za-z0-9_])`, 'gu');
    let total = 0;
    for (const text of texts)
        total += text.match(pattern)?.length ?? 0;
    return total;
}
/** The PLC tag an HMI device address points at, or null when it is not a name. */
export function addressRoot(address) {
    if (address === null || address.trim() === '')
        return { root: null, unsupported: false };
    // The `::` marker is what the tag browser writes; the alarm-system writer in a
    // real migration export left it off, so the prefix is optional here.
    const match = /^(?:::)?\[[^\]]*\](.+)$/u.exec(address.trim());
    if (!match)
        return { root: null, unsupported: true };
    const path = (match[1] ?? '').trim();
    // The SLC data-table dialect, in both spellings a real export carries:
    // `FILE:element`, `FILE:element/bit` (the older tag browser) and
    // `FILE[element]`, `FILE[element].bit` (the newer one). The file root is the
    // tag the L5X declares; the element is structural context, not a verified
    // Logix element, so it rides along instead of deciding the link.
    const dataTable = /^([A-Za-z_][A-Za-z0-9_]*)(?::(\d+)(?:\/(\d+))?|\[(\d+)\](?:\.(\d+))?)/u.exec(path);
    if (dataTable !== null) {
        const index = Number(dataTable[2] ?? dataTable[4] ?? '0');
        const bit = dataTable[3] ?? dataTable[5];
        return {
            root: dataTable[1] ?? '',
            unsupported: false,
            element: bit === undefined ? { index } : { index, bit: Number(bit) },
        };
    }
    // A leftover colon or slash is a dialect this reader does not know.
    if (path.includes(':') || path.includes('/'))
        return { root: null, unsupported: true };
    const root = /^[A-Za-z_][A-Za-z0-9_]*/u.exec(path)?.[0];
    if (!root)
        return { root: null, unsupported: true };
    return { root, unsupported: false };
}
/** Count the displays whose text mentions the tag. */
function displaysUsing(app, name, texts) {
    if (texts === undefined)
        return 0;
    const pattern = new RegExp(`(?<![A-Za-z0-9_])${escape(name)}(?![A-Za-z0-9_])`, 'gu');
    let count = 0;
    for (const display of app.displays) {
        const text = texts.get(display.file);
        if (text === undefined)
            continue;
        if (pattern.test(text))
            count += 1;
        pattern.lastIndex = 0;
    }
    return count;
}
/**
 * Read which tags the alarm configuration watches.
 *
 * Alarm expressions use the same `{[device]Tag.bit}` form as displays, and
 * several non-expression attributes (ack, handshake, silence) can hold a tag
 * too, so every attribute value is scanned for braces rather than guessing
 * which attributes matter.
 *
 * @param text - Alarm XML from the export.
 * @returns Trigger count and the tags each trigger references.
 */
export function readAlarms(text) {
    const byTag = new Map();
    const triggers = [...text.matchAll(/<trigger\b[^>]*>/gu)];
    for (const [index, trigger] of triggers.entries()) {
        const id = /\bid="([^"]+)"/u.exec(trigger[0])?.[1] ?? `T${index + 1}`;
        for (const reference of trigger[0].matchAll(/\{([^}]*)\}/gu)) {
            const inside = reference[1] ?? '';
            const name = inside.replace(/^\[[^\]]*\]/u, '').split('.')[0]?.trim().toLowerCase() ?? '';
            if (name === '')
                continue;
            const list = byTag.get(name) ?? [];
            if (!list.includes(id))
                list.push(id);
            byTag.set(name, list);
        }
    }
    return { triggers: triggers.length, byTag };
}
/** Join the HMI export to the PLC tags. */
export function crossReference(app, plc, options = {}) {
    const limit = options.limit ?? 50;
    const byName = new Map();
    for (const tag of plc.tags)
        if (!byName.has(tag.name.toLowerCase()))
            byName.set(tag.name.toLowerCase(), tag);
    const rows = [];
    const findings = [];
    const texts = options.displays;
    const linked = new Set();
    const rootLinked = new Set();
    const alarms = options.alarms === undefined ? undefined : readAlarms(options.alarms);
    const alarmCount = (name) => alarms?.byTag.get(name.toLowerCase())?.length ?? 0;
    let memory = 0;
    let unlinked = 0;
    let unsupported = 0;
    for (const tag of app.tags) {
        // The wizard's tag CSV names the device address column `Address`; a hand-made
        // or older export may carry `DevAddress`. Read both, Address first.
        const address = (tag.raw.Address ?? tag.raw.DevAddress)?.trim() || null;
        const parsed = addressRoot(address);
        if (parsed.unsupported) {
            unsupported += 1;
            rows.push({ hmiTag: tag.name, address, plcTag: null, displays: displaysUsing(app, tag.name, texts), alarms: alarmCount(tag.name), plcUses: 0, status: 'unsupported' });
            findings.push({ code: 'ADDRESS_UNSUPPORTED', severity: 'info', subject: tag.name, detail: `${address} is not an address this reader can resolve to a Logix tag name; the link is not verified.` });
            continue;
        }
        if (parsed.root === null) {
            memory += 1;
            if (options.includeMemory === true)
                rows.push({ hmiTag: tag.name, address, plcTag: null, displays: displaysUsing(app, tag.name, texts), alarms: alarmCount(tag.name), plcUses: 0, status: 'memory' });
            continue;
        }
        const target = byName.get(parsed.root.toLowerCase());
        if (target === undefined) {
            unlinked += 1;
            rows.push({ hmiTag: tag.name, address, plcTag: null, displays: displaysUsing(app, tag.name, texts), alarms: alarmCount(tag.name), plcUses: 0, status: 'unlinked' });
            findings.push({ code: 'HMI_TAG_NOT_IN_PLC', severity: 'warning', subject: tag.name, detail: `points at ${address ?? parsed.root}, whose root ${parsed.root} no tag in this L5X declares.` });
            continue;
        }
        linked.add(target.name.toLowerCase());
        if (parsed.element !== undefined) {
            // The SLC data-table dialect joins on the file root; the element and bit
            // are structural context, compared against the declared size as written.
            rootLinked.add(target.name.toLowerCase());
            const element = parsed.element;
            const tail = `element ${element.index}${element.bit === undefined ? '' : `, bit ${element.bit}`}`;
            const note = target.dimensions === undefined
                ? `${target.name} is declared ${target.dataType} (scalar); the address carries ${tail}`
                : `${target.name} is declared ${target.dataType}[${target.dimensions}]; ${tail} ${element.index < target.dimensions ? 'within range' : 'outside the declared size'}`;
            rows.push({ hmiTag: tag.name, address, plcTag: target.name, displays: displaysUsing(app, tag.name, texts), alarms: alarmCount(tag.name), plcUses: uses(plc.texts, target.name), status: 'root_linked', note });
            continue;
        }
        rows.push({ hmiTag: tag.name, address, plcTag: target.name, displays: displaysUsing(app, tag.name, texts), alarms: alarmCount(tag.name), plcUses: uses(plc.texts, target.name), status: 'linked' });
    }
    const unused = plc.tags.filter(tag => !linked.has(tag.name.toLowerCase()));
    let unreferenced = 0;
    for (const tag of unused) {
        if (uses(plc.texts, tag.name) === 0)
            unreferenced += 1;
        if (findings.length < limit) {
            findings.push({ code: 'PLC_TAG_NOT_IN_HMI', severity: 'info', subject: tag.name, detail: `declared in ${tag.scope} scope; no HMI tag points at it.` });
        }
    }
    const alarmOnly = app.tags
        .filter(tag => alarmCount(tag.name) > 0 && displaysUsing(app, tag.name, texts) === 0)
        .map(tag => tag.name);
    const hmiNames = new Set(app.tags.map(tag => tag.name.toLowerCase()));
    const alarmUnresolved = [...(alarms?.byTag.keys() ?? [])].filter(name => !hmiNames.has(name)).sort();
    for (const name of alarmUnresolved) {
        if (findings.length >= limit)
            break;
        findings.push({ code: 'ALARM_TAG_NOT_IN_HMI', severity: 'warning', subject: name, detail: `alarm trigger(s) ${(alarms?.byTag.get(name) ?? []).join(', ')} watch this tag, which the HMI tag CSV does not declare.` });
    }
    return {
        rows: rows.slice(0, limit),
        findings: findings.slice(0, limit),
        counts: {
            hmiTags: app.tags.length,
            linked: [...linked].length,
            rootLinked: [...rootLinked].length,
            memory,
            unlinked,
            unsupported,
            plcTags: plc.tags.length,
            plcUnreferencedByHmi: unreferenced,
            alarmTriggers: alarms?.triggers ?? 0,
            alarmOnly,
            alarmUnresolved,
        },
    };
}

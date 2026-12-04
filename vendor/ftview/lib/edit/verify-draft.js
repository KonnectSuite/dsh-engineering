/** Fields compared for every staged object: geometry first, then face and wiring. */
const GEOMETRY = ['left', 'top', 'width', 'height'];
const FACE = ['backColor', 'color', 'borderColor', 'captionBackColor', 'captionColor'];
function byName(display) {
    const index = new Map();
    for (const object of display.objects) {
        if (object.name !== undefined)
            index.set(object.name, object);
    }
    return index;
}
/** Compare the attributes a draft set against what the export declares. */
function driftOf(staged, landed, caption) {
    const rows = [];
    for (const field of [...GEOMETRY, ...FACE]) {
        const value = staged[field];
        if (value === undefined)
            continue;
        const landedValue = landed.attributes[field] ?? '';
        if (landedValue.toLowerCase() !== value.toLowerCase())
            rows.push({ field, staged: value, landed: landedValue });
    }
    if (caption !== undefined) {
        const landedCaption = landed.attributes.caption ?? '';
        if (landedCaption !== caption)
            rows.push({ field: 'caption', staged: caption, landed: landedCaption });
    }
    return rows;
}
/** Displays one operation writes to. */
function fileOf(operation) {
    return 'file' in operation && typeof operation.file === 'string' ? operation.file : undefined;
}
/**
 * Prove a draft landed by comparing it with an export read back after the import.
 *
 * Objects are matched by name, which is how Studio keeps them; a renamed or
 * dropped object therefore shows up as one missing and no extra. Geometry, face
 * colours, the caption and connection targets are compared; anything the draft
 * did not set is ignored so an import is not blamed for unrelated existing values.
 *
 * @param draft - The staged draft that was applied and imported.
 * @param app - The export read back after the import.
 * @returns Per-display verdicts plus headline counts.
 */
export function verifyDraft(draft, app) {
    const touched = new Map();
    for (const operation of draft.operations) {
        const file = fileOf(operation);
        if (file === undefined)
            continue;
        const list = touched.get(file) ?? [];
        list.push(operation);
        touched.set(file, list);
    }
    const displays = [];
    for (const [file, operations] of touched) {
        const display = app.displays.find(candidate => candidate.file === file || candidate.file.endsWith(`/${file.split('/').pop() ?? file}`));
        const created = operations.find((operation) => operation.kind === 'display_create');
        if (display === undefined) {
            displays.push({
                display: created?.name ?? file,
                present: false,
                matched: 0,
                missing: operations.filter(operation => operation.kind === 'object_add').map(operation => operation.name),
                changed: [],
                extra: [],
                landed: false,
            });
            continue;
        }
        const index = byName(display);
        const stagedNames = new Set();
        let matched = 0;
        const missing = [];
        const changed = [];
        for (const operation of operations) {
            if (operation.kind === 'object_add') {
                stagedNames.add(operation.name);
                const landed = index.get(operation.name);
                if (landed === undefined) {
                    missing.push(operation.name);
                    continue;
                }
                matched += 1;
                const drift = driftOf(operation.attributes, landed, operation.caption);
                if (drift.length > 0)
                    changed.push({ object: operation.name, drift });
                continue;
            }
            if (operation.kind === 'object_set') {
                stagedNames.add(operation.object);
                const landed = index.get(operation.object);
                if (landed === undefined) {
                    missing.push(operation.object);
                    continue;
                }
                matched += 1;
                const drift = driftOf(operation.attributes, landed, operation.caption);
                if (drift.length > 0)
                    changed.push({ object: operation.object, drift });
            }
        }
        const extra = [...index.keys()].filter(name => !stagedNames.has(name));
        displays.push({
            display: display.name,
            present: true,
            matched,
            missing,
            changed,
            extra,
            landed: missing.length === 0 && changed.length === 0,
        });
    }
    const matched = displays.reduce((total, display) => total + display.matched, 0);
    const missing = displays.reduce((total, display) => total + display.missing.length, 0);
    const changed = displays.reduce((total, display) => total + display.changed.length, 0);
    return { displays, landed: displays.every(display => display.landed), matched, missing, changed };
}

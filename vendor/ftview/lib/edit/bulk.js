/** Child elements the parser reports as objects but which are not editable objects. */
const STRUCTURAL = new Set([
    'connections',
    'connection',
    'caption',
    'states',
    'state',
    'animations',
    'imagesettings',
    'displaysettings',
    'parameterfile',
    'message',
    'scada',
]);
/**
 * Whether `pattern` matches `value`, where `*` matches any run of characters.
 *
 * @param pattern - Glob with `*` wildcards.
 * @param value - Text to test.
 */
export function globMatches(pattern, value) {
    if (pattern === '*')
        return true;
    if (!pattern.includes('*'))
        return pattern.toLowerCase() === value.toLowerCase();
    const escaped = pattern.replace(/[.+?^${}()|[\]\\]/gu, '\\$&').replace(/\*/gu, '.*');
    return new RegExp(`^${escaped}$`, 'iu').test(value);
}
/**
 * Whether one object satisfies every stated part of the match.
 *
 * @param object - Parsed object.
 * @param match - Rules stated by the caller.
 */
export function matchesBulk(object, match) {
    if (STRUCTURAL.has(object.type.toLowerCase()))
        return false;
    if (match.type !== undefined && object.type.toLowerCase() !== match.type.toLowerCase())
        return false;
    if (match.name !== undefined && (object.name === undefined || !globMatches(match.name, object.name)))
        return false;
    if (match.attribute !== undefined) {
        for (const [key, wanted] of Object.entries(match.attribute)) {
            if (object.attributes[key] !== wanted)
                return false;
        }
    }
    return true;
}
/**
 * Select objects across displays, stopping at `limit`.
 *
 * @param displays - Parsed displays from the open export.
 * @param match - Rules stated by the caller.
 * @param limit - Most objects to select.
 * @param only - Display names to restrict to, if the caller named any.
 */
export function selectBulk(displays, match, limit, only) {
    const wanted = only === undefined ? undefined : new Set(only.map(name => name.toLowerCase()));
    const targets = [];
    const touched = new Set();
    let scanned = 0;
    let truncated = false;
    for (const display of displays) {
        if (wanted !== undefined && !wanted.has(display.name.toLowerCase()))
            continue;
        scanned += display.objects.length;
        for (const object of display.objects) {
            if (!matchesBulk(object, match))
                continue;
            if (targets.length >= limit) {
                truncated = true;
                break;
            }
            targets.push({ display: display.name, object: object.name ?? object.type, type: object.type });
            touched.add(display.name);
        }
        if (truncated)
            break;
    }
    return { targets, displays: [...touched], scanned, truncated };
}

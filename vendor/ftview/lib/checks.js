/**
 * Structural checks shared by the read and editing entries.
 *
 * @module dsh-engineering-ftview/checks
 */
import { STRUCTURAL_ELEMENTS } from "./model.js";
/**
 * Findings from a decoded alarm configuration.
 *
 * The alarm setup names the display the terminal opens when an alarm is
 * annunciated (`display-name`). If that display is not in the application, the
 * terminal has nowhere to show alarms, and no display review would reveal it.
 *
 * @param alarmsXml - Decoded `Alarms.xml` text.
 * @param displayNames - Display names present in the export.
 * @returns Findings for the alarm configuration.
 */
export function alarmFindings(alarmsXml, displayNames) {
    const findings = [];
    const name = /\bdisplay-name="([^"]*)"/u.exec(alarmsXml)?.[1]?.trim() ?? '';
    if (name !== '' && !displayNames.has(name)) {
        findings.push({
            rule: 'ALARM_DISPLAY_MISSING',
            severity: 'warning',
            message: `The alarm setup opens ${JSON.stringify(name)} for alarms, and this export has no display with that name.`,
            evidence: { file: 'Alarms.xml', display: name },
        });
    }
    return findings;
}
/**
 * Run the structural checks.
 *
 * @param app - Displays, tags and the diagnostics from scanning.
 * @returns Findings in rule order.
 */
export function findingsOf(app) {
    const findings = [];
    for (const error of app.tagErrors)
        findings.push({ rule: 'TAG_CSV', severity: 'warning', message: error, evidence: { file: 'tag CSV' } });
    for (const diagnostic of app.diagnostics)
        findings.push({ rule: 'UNPARSED_FILE', severity: 'warning', message: diagnostic, evidence: { file: diagnostic.split(':')[0] } });
    const displayNames = new Set();
    // Studio keeps global objects in files under a "Global Objects" folder (the
    // space is part of the default export layout); their display name is the name
    // the linkBaseObject attribute cites as its prefix before the first dot.
    const globalNames = new Set();
    for (const display of app.displays) {
        if (/global\s*objects/iu.test(display.file))
            globalNames.add(display.name);
    }
    for (const display of app.displays) {
        if (displayNames.has(display.name))
            findings.push({ rule: 'DUPLICATE_DISPLAY_NAME', severity: 'warning', message: `Two displays are named ${JSON.stringify(display.name)}.`, evidence: { display: display.name, file: display.file } });
        displayNames.add(display.name);
        // One finding per duplicated name, with how many objects carry it: a display
        // with eight "Value" objects is one defect, not eight nearly identical rows.
        // Structural children (connection rows, captions, state faces) are not
        // controls and routinely repeat — a numericDisplay's `Value` connection and a
        // button's `Indicator` are bookkeeping, so they are excluded from the census.
        const objectCounts = new Map();
        for (const object of display.objects) {
            if (object.name === undefined)
                continue;
            if (STRUCTURAL_ELEMENTS.has(object.type.toLowerCase()))
                continue;
            objectCounts.set(object.name, (objectCounts.get(object.name) ?? 0) + 1);
        }
        for (const [object, count] of objectCounts) {
            if (count < 2)
                continue;
            findings.push({
                rule: 'DUPLICATE_OBJECT_NAME',
                severity: 'warning',
                message: `Display ${JSON.stringify(display.name)} has ${count} objects named ${JSON.stringify(object)}.`,
                evidence: { display: display.name, object, count },
            });
        }
    }
    for (const display of app.displays) {
        for (const object of display.objects) {
            const image = object.attributes.imageName?.trim();
            if (image !== undefined && image !== '' && app.images !== undefined) {
                const present = app.images.some(name => name.toLowerCase() === image.toLowerCase() || name.toLowerCase().startsWith(`${image.toLowerCase()}.`));
                if (!present) {
                    findings.push({
                        rule: 'IMAGE_MISSING',
                        severity: 'warning',
                        message: `Display ${JSON.stringify(display.name)} names image ${JSON.stringify(image)}, and the export has no such file.`,
                        evidence: { display: display.name, object: object.name, image },
                    });
                }
            }
            // ME global-object chrome: an object linked by linkBaseObject draws the
            // global's faces. The value is "<global display name>.<object in it>", so
            // the global is the prefix before the first dot. If the export ships no
            // global with that name, the shared header/footer silently disappears at
            // runtime and no display review shows it.
            const base = object.attributes.linkBaseObject?.trim();
            if (base !== undefined && base !== '' && !globalNames.has(base.split('.')[0])) {
                findings.push({
                    rule: 'GLOBAL_LINK_ORPHAN',
                    severity: 'warning',
                    message: `Display ${JSON.stringify(display.name)} links ${JSON.stringify(object.name)} to global object ${JSON.stringify(base)}, and this export ships no global with that name.`,
                    evidence: { display: display.name, object: object.name, base },
                });
            }
            if (object.name === undefined || object.name === '')
                continue;
            const target = object.attributes.display ?? object.connections?.Display ?? object.connections?.display ?? '';
            if (target === '' || target.startsWith('{') || displayNames.has(target))
                continue;
            findings.push({
                rule: 'GOTO_TARGET_MISSING',
                severity: 'warning',
                message: `Display ${JSON.stringify(display.name)} sends ${JSON.stringify(object.name)} to ${JSON.stringify(target)}, but this export has no display named that.`,
                evidence: { display: display.name, object: object.name, target },
            });
        }
    }
    const tagNames = new Set();
    for (const tag of app.tags) {
        if (tagNames.has(tag.name))
            findings.push({ rule: 'DUPLICATE_TAG_NAME', severity: 'error', message: `The tag CSV declares ${JSON.stringify(tag.name)} more than once.`, evidence: { tag: tag.name } });
        tagNames.add(tag.name);
    }
    // Security gating: a display whose securityCode is anything but '*' only opens
    // for an account holding that code, and the only way to become one of those
    // accounts is a loginButton somewhere in the application. Gated screens with no
    // login path are unreachable in the terminal.
    const loginTypes = /^(loginButton|logoutButton)$/u;
    const hasLogin = app.displays.some(display => display.objects.some(object => loginTypes.test(object.type)));
    if (!hasLogin) {
        const gated = app.displays.filter(display => {
            // Studio keeps the display's security code on its <displaySettings> child,
            // which collectObjects records as an object of that type.
            const code = display.objects.find(object => object.type === 'displaySettings')?.attributes.securityCode?.trim();
            return code !== undefined && code !== '' && code !== '*';
        });
        for (const display of gated) {
            const code = display.objects.find(object => object.type === 'displaySettings')?.attributes.securityCode ?? '';
            findings.push({
                rule: 'SECURITY_GATE_UNREACHABLE',
                severity: 'warning',
                message: `Display ${JSON.stringify(display.name)} is gated by security code ${JSON.stringify(code)}, and this export has no loginButton or logoutButton anywhere: no account can reach that code.`,
                evidence: { display: display.name, securityCode: code },
            });
        }
    }
    if (tagNames.size > 0) {
        for (const display of app.displays) {
            for (const object of display.objects) {
                if (object.name === undefined || object.name === "")
                    continue;
                for (const [name, expression] of Object.entries(object.connections ?? {})) {
                    const cleaned = expression.replace(/^[{]/u, '').replace(/[}]$/u, '').trim();
                    if (cleaned.includes(']') || cleaned.includes(':'))
                        continue;
                    const root = cleaned.split(/[.[]/u)[0]?.trim() ?? '';
                    if (root === '' || /^[0-9]+$/u.test(root) || root.includes('/'))
                        continue;
                    if (tagNames.has(root))
                        continue;
                    findings.push({
                        rule: 'TAG_NOT_BOUND',
                        severity: 'warning',
                        message: `Display ${JSON.stringify(display.name)} binds ${name} to ${JSON.stringify(expression)}, but ${JSON.stringify(root)} is not a tag in this CSV.`,
                        evidence: { display: display.name, object: object.name ?? '', connection: name, expression },
                    });
                }
            }
        }
    }
    return findings;
}

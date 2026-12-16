/**
 * The FTView read surface: six intents over one opened export folder.
 *
 * @module dsh-engineering-ftview/tools
 */
import { EngineeringError, choice, integer, object, optionalInteger, optionalString, requiredString, resolveForSession, string, success, tool } from "./core.js";
import { alarmFindings, findingsOf } from "./checks.js";
import { diffObjects } from "./objects-diff.js";
import { tagDiff } from "./tag-diff.js";
import { liveMapOf } from "./live.js";
import { PHANTOM_HINTS, TYPE_GUIDE, observeObjects } from "./catalog.js";
import { vocabulary } from "./schema.js";
import { displayType, nearNames, valueList } from "./xsd.js";
import { documentApplication } from "./document.js";
import { designFindings } from "./design.js";
import { themeAudit } from "./theme-audit.js";
import { SCAFFOLD_THEME } from "./edit/scaffold.js";
import { acceptAsset, comparePackage, displayNamesIn, prepareAlarmExport, prepareComponentPackage, prepareDisplayImport, prepareTagExport } from "./studio-assets.js";
import { defaultTagCsv, exportTagSnapshot } from "./tagdb.js";
import { defaultAlarmXml, exportAlarmSnapshot } from "./alarmdb.js";
import { alarmReport } from "./alarm-report.js";
import { parseTagCsv } from "./model.js";
import { capabilities } from "./capabilities.js";
import { crossReference, readL5x } from "./cross.js";
import { tmpdir } from 'node:os';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
/** What this surface cannot prove. */
/** Palette overrides for the theme audit; malformed JSON is refused, not ignored. */
function parseTheme(json) {
    if (json === undefined || json.trim() === '')
        return undefined;
    try {
        const parsed = JSON.parse(json);
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new EngineeringError('INVALID_ARGUMENT', 'theme_json must be a JSON object of colour overrides.', 'Pass for example {"header":"#0088C8"}.');
        }
        return { ...SCAFFOLD_THEME, ...parsed };
    }
    catch (error) {
        if (error instanceof EngineeringError)
            throw error;
        throw new EngineeringError('INVALID_ARGUMENT', 'theme_json is not valid JSON.', 'Fix the JSON or omit the argument to audit against the house theme.');
    }
}
const COVERAGE = {
    complete: false,
    unverified: [
        'vendor XSD schema validation',
        'PLC binding and runtime behavior',
        'visual rendering',
        'displays or tags absent from the supplied export',
    ],
};
/** The view handle parameter, described once. */
const VIEW_ID = string('View handle returned by ftview_open. Omit when exactly one export is open in this chat.');
/** Page parameters shared by the list-shaped tools. */
const PAGE = {
    offset: integer('Number of rows to skip. Default 0.', { minimum: 0, default: 0 }),
    limit: integer('Most rows to return. Default 50, maximum 200.', { minimum: 1, maximum: 200, default: 50 }),
};
/** Slice one page. */
function page(rows, offset, limit) {
    return { rows: rows.slice(offset, offset + limit), offset, limit, total: rows.length, truncated: offset + limit < rows.length };
}
/** Display rows shared by list and compare. */
function displayRows(displays) {
    return displays.map(display => ({ name: display.name, file: display.file, objects: display.objects.length }));
}
/** Tag rows shared by list and compare. */
function tagRows(tags) {
    return tags.map(tag => ({ name: tag.name, type: tag.type, description: tag.description }));
}
/** The closest names for a not-found failure. */
function nearest(names, wanted) {
    const lower = wanted.toLowerCase();
    return names.filter(name => name.toLowerCase().includes(lower)).slice(0, 5);
}
/**
 * The read tools, bound to one chat's view store.
 *
 * @param session - View handles for the calling chat.
 * @returns Tool definitions in registration order.
 */
export function ftviewTools(session, read) {
    return [
        tool({
            name: 'ftview_open',
            description: 'Open one FactoryTalk View ME export folder and return its application summary: displays, tag rows, alarm setup files, Studio import manifests, structural diagnostics and coverage. Read-only; does not decode MER, contact a terminal, or change files.',
            parameters: object({
                root: string('Export folder containing the display XML files and the HMI tag CSV. Example: "C:/Projects/Line/ME Export".'),
            }, ['root']),
            async run(args, exec) {
                const view = await session.open(requiredString(args, 'root'), exec);
                const { app } = view;
                const alarms = app.alarmFiles.length === 0 ? '' : `, ${app.alarmFiles.length} alarm setup file(s)`;
                const manifests = app.manifestFiles.length === 0 ? '' : `, ${app.manifestFiles.length} import manifest(s)`;
                return success(`${app.name}: ${app.displays.length} displays, ${app.tags.length} tags, ${app.diagnostics.length + app.tagErrors.length} diagnostic(s)${alarms}${manifests}.`, {
                    view_id: view.id,
                    root: app.root,
                    name: app.name,
                    displays: app.displays.length,
                    tags: app.tags.length,
                    tag_files: app.tagFiles,
                    alarm_files: app.alarmFiles,
                    manifest_files: app.manifestFiles,
                    diagnostics: app.diagnostics,
                    tag_errors: app.tagErrors,
                    files: app.files.length,
                }, [
                    { tool: 'ftview_list', args: { view_id: view.id, kind: 'display' }, why: 'List the displays you can read.' },
                    { tool: 'ftview_check', args: { view_id: view.id }, why: 'See the structural findings before reporting.' },
                ], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_reload',
            description: 'Re-read one opened export folder in place and keep its view_id, so edits made outside the plugin (a re-export, a script, Studio) are visible without opening a second view. Read-only.',
            parameters: object({
                view_id: VIEW_ID,
            }, []),
            async run(args, exec) {
                const current = session.require(optionalString(args, 'view_id'), exec);
                const refreshed = await session.reload(current.id, exec);
                const changed = refreshed.added.length + refreshed.removed.length;
                return success(`${refreshed.view.app.name}: re-read ${refreshed.displays} displays, ${refreshed.tags} tags${changed === 0 ? '; no display added or removed' : `; ${refreshed.added.length} added, ${refreshed.removed.length} removed`}.`, {
                    view_id: refreshed.view.id,
                    root: refreshed.view.app.root,
                    displays: refreshed.displays,
                    tags: refreshed.tags,
                    added: refreshed.added,
                    removed: refreshed.removed,
                    alarm_files: refreshed.view.app.alarmFiles,
                    manifest_files: refreshed.view.app.manifestFiles,
                    diagnostics: refreshed.view.app.diagnostics,
                }, [
                    { tool: 'ftview_check', args: { view_id: refreshed.view.id }, why: 'Re-run the structural checks on the fresh scan.' },
                ], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_list',
            description: 'List the displays or the HMI tags in one opened export, with a name filter and paging.',
            parameters: object({
                view_id: VIEW_ID,
                kind: choice('What to list: the display files or the HMI tag rows.', ['display', 'tag']),
                filter: string('Optional case-insensitive substring for the display or tag name.'),
                ...PAGE,
            }, ['kind']),
            async run(args, exec) {
                const view = session.require(optionalString(args, 'view_id'), exec);
                const { app } = view;
                const kind = requiredString(args, 'kind');
                const filter = optionalString(args, 'filter')?.toLowerCase();
                const rows = kind === 'tag'
                    ? tagRows(filter === undefined ? app.tags : app.tags.filter(tag => tag.name.toLowerCase().includes(filter) || tag.description.toLowerCase().includes(filter)))
                    : displayRows(filter === undefined ? app.displays : app.displays.filter(display => display.name.toLowerCase().includes(filter) || display.file.toLowerCase().includes(filter)));
                const sliced = page(rows, optionalInteger(args, 'offset') ?? 0, optionalInteger(args, 'limit') ?? 50);
                return success(`${sliced.total} ${kind === 'tag' ? 'tags' : 'displays'}${sliced.truncated ? `; showing ${sliced.offset + 1}-${sliced.offset + sliced.rows.length}` : ''}.`, { kind, ...sliced }, [{ tool: 'ftview_get', args: { view_id: view.id, kind, name: 'NAME' }, why: 'Read one row in full.' }], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_get',
            description: 'Read one display or one HMI tag in full: a display exposes its named objects; a tag exposes its CSV row.',
            parameters: object({
                view_id: VIEW_ID,
                kind: choice('What to read: one display file or one HMI tag row.', ['display', 'tag']),
                name: string('Exact display name or tag name. Example: "Main" or "StartPB".'),
            }, ['kind', 'name']),
            async run(args, exec) {
                const { app } = session.require(optionalString(args, 'view_id'), exec);
                const kind = requiredString(args, 'kind');
                const name = requiredString(args, 'name');
                if (kind === 'tag') {
                    const tag = app.tags.find(candidate => candidate.name === name);
                    if (tag === undefined) {
                        const candidates = nearest(app.tags.map(candidate => candidate.name), name);
                        throw new EngineeringError('COMPONENT_NOT_FOUND', `No tag is named ${JSON.stringify(name)} in this export.`, candidates.length > 0 ? `Pass one of: ${candidates.join(', ')}.` : 'Call ftview_list with kind "tag" to see the exported tag names.', candidates);
                    }
                    return success(`Tag ${tag.name}.`, tag, [], COVERAGE);
                }
                const display = app.displays.find(candidate => candidate.name === name);
                if (display === undefined) {
                    const candidates = nearest(app.displays.map(candidate => candidate.name), name);
                    throw new EngineeringError('COMPONENT_NOT_FOUND', `No display is named ${JSON.stringify(name)} in this export.`, candidates.length > 0 ? `Pass one of: ${candidates.join(', ')}.` : 'Call ftview_list with kind "display" to see the exported display names.', candidates);
                }
                return success(`Display ${display.name}: ${display.objects.length} objects.`, { name: display.name, file: display.file, objects: display.objects.slice(0, 200), object_count: display.objects.length }, [], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_cross_reference',
            description: 'Join the HMI tags of one opened export to the tags and logic of a Studio 5000 L5X: device address to PLC tag, display usage, logic usage, and the tags that exist on only one side. SLC data-table addresses (`F9:014`, `F9[14]`, `B13[0].10`) join to their file root, with the element reported as structural context.',
            parameters: object({
                view_id: VIEW_ID,
                l5x_path: string('Path to the .L5X export the HMI talks to. Example: "C:/Projects/Line/Line.L5X".'),
                include_memory: choice('Include HMI memory tags as rows.', ['yes', 'no']),
                limit: integer('Most rows and findings to return. Default 50, maximum 200.', { minimum: 1, maximum: 200, default: 50 }),
            }, ['l5x_path']),
            async run(args, exec) {
                const view = session.require(optionalString(args, 'view_id'), exec);
                const { app } = view;
                const path = requiredString(args, 'l5x_path');
                const limit = optionalInteger(args, 'limit') ?? 50;
                if (read === undefined) {
                    throw new EngineeringError('UNAVAILABLE', 'This host exposes no filesystem reader, so the L5X cannot be opened.', 'Run inside a chat that provides a filesystem service.');
                }
                let plc;
                try {
                    plc = readL5x(await read(path));
                }
                catch (cause) {
                    throw new EngineeringError('FILE_UNREADABLE', `Cannot read an L5X at ${path}: ${cause instanceof Error ? cause.message : String(cause)}.`, 'Pass the path of a Studio 5000 L5X export on this host.');
                }
                const displays = new Map();
                const base = app.root.replace(/[\\/]+$/u, '');
                for (const display of app.displays) {
                    try {
                        const target = display.file.startsWith(`${base}/`) ? display.file : `${base}/${display.file}`;
                        displays.set(display.file, await read(target));
                    }
                    catch {
                        // A display the scan read but the filesystem no longer serves adds no usage.
                    }
                }
                let alarms;
                for (const candidate of ['Alarms/Alarms.xml', 'Alarms/alarms.xml', 'alarms/alarms.xml']) {
                    if (alarms !== undefined)
                        break;
                    try {
                        alarms = await read(`${base}/${candidate}`);
                    }
                    catch {
                        // The export may carry no alarm configuration at all.
                    }
                }
                const report = crossReference(app, plc, { limit, includeMemory: optionalString(args, 'include_memory') === 'yes', displays, alarms });
                const { counts } = report;
                return success(`${counts.linked} of ${counts.hmiTags} HMI tags resolve to ${counts.plcTags} PLC tags${counts.rootLinked === 0 ? '' : ` (${counts.rootLinked} by data-table file root)`}: ${counts.unlinked} unlinked, ${counts.memory} memory, ${counts.unsupported} unsupported; ${counts.plcUnreferencedByHmi} PLC tags are neither referenced by logic nor pointed at${counts.alarmTriggers === 0 ? '' : `; ${counts.alarmTriggers} alarm trigger(s) watch tags, ${counts.alarmOnly.length} of them on no display${counts.alarmUnresolved.length === 0 ? '' : `, and ${counts.alarmUnresolved.length} watch ${counts.alarmUnresolved.length === 1 ? 'a tag' : 'tags'} the tag CSV does not declare (${counts.alarmUnresolved.slice(0, 3).join(', ')})`}`}.`, report, [
                    { tool: 'ftview_cross_reference', args: { view_id: view.id, l5x_path: path, include_memory: 'yes' }, why: 'Include the memory tags to see every HMI tag at once.' },
                    { tool: 'l5x_find_references', args: { symbol: 'PLC_TAG' }, why: 'Read the rungs behind one PLC tag in the L5X project.' },
                ], {
                    complete: false,
                    unverified: [
                        'PLC read/write direction: the L5X text is counted, not typed, so a tag can be both read and written.',
                        'Device address shortcuts are not resolved to a controller; only the tag path after the brackets is compared.',
                        'Data-table element indices are compared as written; SLC octal addressing is not reinterpreted.',
                        'Members and array elements join to their root tag; no member-level typing is verified.',
                        'AOI-internal tags and Add-On Instruction parameters are not expanded.',
                    ],
                });
            },
        }),
        tool({
            name: 'ftview_find',
            description: 'Search one opened export by name or text across displays, display objects and HMI tags.',
            parameters: object({
                view_id: VIEW_ID,
                query: string('Text to search for, case-insensitive. Example: "StartPB".'),
                limit: integer('Most matches to return. Default 50, maximum 200.', { minimum: 1, maximum: 200, default: 50 }),
            }, ['query']),
            async run(args, exec) {
                const { app } = session.require(optionalString(args, 'view_id'), exec);
                const query = requiredString(args, 'query').toLowerCase();
                const matches = [];
                for (const display of app.displays) {
                    if (display.name.toLowerCase().includes(query) || display.file.toLowerCase().includes(query)) {
                        matches.push({ kind: 'display', where: display.file, text: display.name });
                    }
                    for (const object of display.objects) {
                        const named = object.name ?? '';
                        const values = Object.values(object.attributes);
                        const hit = named.toLowerCase().includes(query) || values.some(value => value.toLowerCase().includes(query));
                        if (hit)
                            matches.push({ kind: 'object', where: display.file, text: named === '' ? object.type : `${object.type} ${named}` });
                    }
                }
                for (const tag of app.tags) {
                    if (tag.name.toLowerCase().includes(query) || tag.description.toLowerCase().includes(query)) {
                        matches.push({ kind: 'tag', where: 'tag CSV', text: `${tag.name}${tag.description === '' ? '' : ` — ${tag.description}`}` });
                    }
                }
                const limit = optionalInteger(args, 'limit') ?? 50;
                return success(`${matches.length} match(es) for ${JSON.stringify(requiredString(args, 'query'))}${matches.length > limit ? `; showing ${limit}` : ''}.`, { query: requiredString(args, 'query'), total: matches.length, matches: matches.slice(0, limit) }, [], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_check',
            description: 'Run structural checks over one opened export: tag CSV integrity, duplicate names within displays and the tag file, files that did not parse, screens whose connection names a tag the CSV does not declare (TAG_NOT_BOUND), artwork a display names but the export does not ship (IMAGE_MISSING), a global link naming a global the export does not ship (GLOBAL_LINK_ORPHAN), a security-gated display with no login path anywhere (SECURITY_GATE_UNREACHABLE), and the alarm setup — a display-name that is missing from the export, a trigger with no message, a placeholder label, a trigger whose tag the HMI database lacks — read from Alarms/Alarms.xml or Alarms.xml when `alarms` is omitted. `coverage` names every check that did not run, such as tag binding on an export that carries no tag CSV. Vendor XSD validation and controller binding are not performed.',
            parameters: object({
                view_id: VIEW_ID,
                alarms: string('Path to an Alarms.xml for this application, from ftview_alarm_snapshot or ftview_studio_export_accept. When omitted, an Alarms.xml shipped inside the export is read automatically.'),
            }, []),
            async run(args, exec) {
                const { app } = session.require(optionalString(args, 'view_id'), exec);
                const findings = findingsOf(app);
                const requested = optionalString(args, 'alarms');
                const candidates = requested === undefined || requested === ''
                    ? [`${app.root}/Alarms/Alarms.xml`, `${app.root}/Alarms.xml`]
                    : [requested];
                let alarmsFile;
                let alarmsXml;
                if (read !== undefined) {
                    for (const candidate of candidates) {
                        try {
                            alarmsXml = await read(candidate);
                            alarmsFile = candidate;
                            break;
                        }
                        catch {
                            // try the next conventional location
                        }
                    }
                }
                if (alarmsFile !== undefined && alarmsXml !== undefined) {
                    const xml = alarmsXml;
                    const names = new Set(app.displays.map(display => display.name));
                    findings.push(...alarmFindings(xml, names));
                    const tags = new Set(app.tags.map(tag => tag.name));
                    for (const alarm of alarmReport(xml, tags).findings) {
                        findings.push({ rule: alarm.rule, severity: alarm.severity, message: alarm.detail, evidence: { subject: alarm.subject, source: alarmsFile } });
                    }
                }
                const byRule = {};
                for (const finding of findings)
                    byRule[finding.rule] = (byRule[finding.rule] ?? 0) + 1;
                // A check that could not run reads as a clean result unless the result says
                // so: an export without the tag CSV skips TAG_NOT_BOUND and the alarm tag
                // rule, so the summary and coverage both name the gap.
                const noTagCsv = app.tagFiles.length === 0;
                // The alarm file is named relative to the export so coverage stays readable.
                const relative = (path) => {
                    for (const slash of ['/', '\\']) {
                        const prefix = `${app.root.replace(/[\\/]$/u, '')}${slash}`;
                        if (path.startsWith(prefix))
                            return path.slice(prefix.length);
                    }
                    return path;
                };
                const coverage = {
                    schema: 'not run',
                    plc_binding: 'not run',
                    tag_binding: noTagCsv ? 'not run: this export has no HMI tag CSV' : `checked ${app.tags.length} tag row(s)`,
                    alarms: alarmsFile !== undefined
                        ? `reviewed ${relative(alarmsFile)}`
                        : requested === undefined || requested === ''
                            ? 'not run: this export has no alarm setup file'
                            : 'not run: the supplied alarm file could not be read',
                };
                const note = noTagCsv ? ' No HMI tag CSV, so display bindings and alarm tags were not checked.' : '';
                return success(`${findings.length} finding(s) in ${app.name}.${note}`, { total: findings.length, by_rule: byRule, findings, coverage }, [], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_compare',
            description: 'Compare two opened exports: displays added or removed, tags added or removed, tag fields that changed (type, description, device address, data source, native type, read-only), changed file hashes, and the objects inside each display that changed.',
            parameters: object({
                before_id: string('View id of the earlier export.'),
                after_id: string('View id of the later export.'),
                ...PAGE,
            }, ['before_id', 'after_id']),
            async run(args, exec) {
                const before = session.require(requiredString(args, 'before_id'), exec).app;
                const after = session.require(requiredString(args, 'after_id'), exec).app;
                const tags = tagDiff(before.tags, after.tags);
                const names = (app) => ({
                    displays: new Map(app.displays.map(display => [display.name, display.file])),
                });
                const oldNames = names(before);
                const newNames = names(after);
                const diff = (left, right) => ({
                    added: [...right.keys()].filter(name => !left.has(name)),
                    removed: [...left.keys()].filter(name => !right.has(name)),
                });
                const displayChanges = diff(oldNames.displays, newNames.displays);
                const hashOf = new Map(before.files.map(file => [file.file, file.sha256]));
                const changedFiles = after.files.filter(file => hashOf.get(file.file) !== file.sha256).map(file => file.file);
                const limit = optionalInteger(args, 'limit') ?? 50;
                const objects = diffObjects(before.displays, after.displays, limit);
                const objectCounts = objects.displays.reduce((total, display) => ({
                    added: total.added + display.added.length,
                    removed: total.removed + display.removed.length,
                    changed: total.changed + display.changed.length,
                }), { added: 0, removed: 0, changed: 0 });
                return success(`${displayChanges.added.length + displayChanges.removed.length} display change(s), ${tags.added.length + tags.removed.length} tag added or removed, ${tags.changed.length} tag field(s) changed, ${changedFiles.length} changed file(s), ${objects.changedDisplays} display(s) with object changes (${objectCounts.added} added, ${objectCounts.removed} removed, ${objectCounts.changed} changed).`, {
                    displays: displayChanges,
                    tags,
                    files_changed: changedFiles.slice(0, limit),
                    objects: objects.displays,
                    objects_truncated: objects.truncated,
                    truncated: changedFiles.length > limit,
                }, [], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_object_types',
            description: 'Catalog the object types the schema declares and the export uses, with each type’s attributes, enumerated values, allowed child elements and how often they occur. Read-only; the answer agents need before authoring an object.',
            parameters: object({
                view_id: VIEW_ID,
                type: string('Optional exact element type, e.g. "momentaryButton", to list the attributes and children the schema declares for it.'),
                all: string('Pass "true" to list every element type the installed schema declares for a display, including ones this export does not use.'),
                limit: integer('Most types to return. Defaults to 20.', { minimum: 1, maximum: 200 }),
            }, []),
            async run(args, exec) {
                const view = session.require(optionalString(args, 'view_id'), exec);
                const vocab = vocabulary();
                const catalog = observeObjects(view.app, new Set(vocab.model.displayChildren));
                const wanted = optionalString(args, 'type');
                const limit = optionalInteger(args, 'limit') ?? 20;
                if (optionalString(args, 'all') === 'true') {
                    return success(`${vocab.model.displayChildren.length} element types are declared by ${vocab.schema}; ${catalog.length} occur in this export.`, {
                        schema: vocab.schema,
                        all_types: vocab.model.displayChildren,
                        guide: TYPE_GUIDE,
                        used_types: catalog.map(entry => entry.type),
                        unused_types: vocab.model.displayChildren.filter(type => !catalog.some(entry => entry.type === type)),
                    }, [], COVERAGE);
                }
                if (wanted !== undefined) {
                    const declared = displayType(vocab.model, wanted);
                    if (declared === undefined) {
                        const near = nearNames(wanted, vocab.model.displayChildren);
                        throw new EngineeringError('COMPONENT_NOT_FOUND', `${JSON.stringify(wanted)} is not an element ${vocab.schema} declares for a display.`, PHANTOM_HINTS[wanted] ?? `ftview_object_types with all="true" lists the ${vocab.model.displayChildren.length} element names the schema declares. ${near.length > 0 ? `Nearest: ${near.join(', ')}.` : ''}`, near);
                    }
                    const entry = catalog.find(candidate => candidate.type === wanted);
                    const attributes = Object.entries(declared.attributes).map(([name, attribute]) => ({
                        name,
                        required: attribute.required,
                        ...(attribute.values === undefined || attribute.values.length === 0 ? {} : { values: valueList(attribute.values) }),
                        ...(attribute.default === undefined ? {} : { default: attribute.default }),
                    }));
                    return success(`${wanted}: ${vocab.schema} declares ${attributes.length} attribute(s) and ${declared.children.length} child element(s); ${entry === undefined ? 'this export has none of them yet' : `${entry.used} present`}.`, {
                        type: wanted,
                        schema: vocab.schema,
                        present: entry?.used ?? 0,
                        ...(entry === undefined ? {} : { names: entry.names }),
                        children: declared.children,
                        ...(declared.requiredChildren.length === 0 ? {} : { required_children: declared.requiredChildren }),
                        required_attributes: attributes.filter(attribute => attribute.required).map(attribute => attribute.name),
                        attributes,
                        ...(TYPE_GUIDE[wanted] === undefined ? {} : { craft: TYPE_GUIDE[wanted] }),
                    }, [], COVERAGE);
                }
                return success(`${catalog.length} object type(s) observed; top: ${catalog.slice(0, 5).map(entry => `${entry.type} (${entry.used})`).join(', ')}.`, { types: catalog.slice(0, limit), truncated: catalog.length > limit }, [], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_design_check',
            description: 'Rule-based HMI design checks from the engineering corpus: touch targets (VIEW-HPM-02), missing captions (VIEW-HPM-01), text contrast (VIEW-COLOR-01) and reachability (VIEW-NAV-01).',
            parameters: object({
                view_id: VIEW_ID,
                limit: integer('Most findings to return. Defaults to 40.', { minimum: 1, maximum: 200 }),
            }, []),
            async run(args, exec) {
                const view = session.require(optionalString(args, 'view_id'), exec);
                const limit = optionalInteger(args, 'limit') ?? 40;
                const findings = designFindings(view.app);
                const count = (severity) => findings.filter(finding => finding.severity === severity).length;
                return success(`${findings.length} design finding(s): ${count('error')} error, ${count('warning')} warning, ${count('info')} info.`, { findings: findings.slice(0, limit), truncated: findings.length > limit }, [], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_theme_audit',
            description: 'Measure every display against the house theme: backdrop, header band, footer band and how much of the palette it already uses. Read-only; pairs with ftview_draft_restyle.',
            parameters: object({
                view_id: VIEW_ID,
                theme_json: string('Optional palette overrides, e.g. {"header":"#0088C8"}.'),
                limit: integer('Most rows to return. Defaults to 40.', { minimum: 1, maximum: 200 }),
            }, []),
            async run(args, exec) {
                const view = session.require(optionalString(args, 'view_id'), exec);
                const overrides = parseTheme(optionalString(args, 'theme_json'));
                const audit = themeAudit(view.app, overrides);
                const limit = optionalInteger(args, 'limit') ?? 40;
                return success(`${audit.conforming} of ${audit.total} display(s) follow the house theme; ${audit.total - audit.conforming} need a restyle.`, {
                    conforming: audit.conforming,
                    total: audit.total,
                    displays: audit.rows.slice(0, limit),
                    findings: audit.findings,
                }, [{ tool: 'ftview_draft_restyle', args: { view_id: view.id }, why: 'Repaint a display in the palette the audit measured against.' }], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_live_map',
            description: 'Map the export’s HMI tags to controller tags using the tag CSV Address column, and report how many can be live. Read-only: no controller contact and no invented values.',
            parameters: object({
                view_id: VIEW_ID,
                limit: integer('Most tag rows to return. Defaults to 40.', { minimum: 1, maximum: 500 }),
                live_only: string('Pass "true" to return only controller-backed tags.'),
            }, []),
            async run(args, exec) {
                const view = session.require(optionalString(args, 'view_id'), exec);
                const map = liveMapOf(view.app);
                const limit = optionalInteger(args, 'limit') ?? 40;
                const liveOnly = optionalString(args, 'live_only') === 'true';
                const rows = (liveOnly ? map.tags.filter(tag => tag.live) : map.tags).slice(0, limit);
                const summary = `${map.totals.live} of ${map.totals.all} tag(s) name a controller tag; ${map.totals.memory} are memory, ${map.totals.direct} use a direct address; topics: ${map.topics.join(', ') || 'none'}.`;
                return success(summary, {
                    application: map.application,
                    totals: map.totals,
                    topics: map.topics,
                    devices: map.devices,
                    tags: rows,
                    truncated: rows.length < (liveOnly ? map.tags.filter(tag => tag.live).length : map.tags.length),
                }, [
                    {
                        tool: 'ftview_live_map',
                        args: { view_id: view.id, live_only: 'true' },
                        why: 'A live preview reads these controller tags over EtherNet/IP once a route is configured; memory tags are shown as not-live rather than made up.',
                    },
                ], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_studio_export_prepare',
            description: 'Plan a fresh tag-database or alarm export for one application: resolve its .med, confirm the vendor wizard, and return the exact wizard steps and destination file. Pass export_root to have the wizard write the snapshot straight into an export folder (Tags/ or Alarms/) instead of the project store. Does not click anything.',
            parameters: object({
                application: string('Application name as ftview_apps lists it.'),
                kind: choice('Asset kind to prepare: tags or alarms. Defaults to tags.', ['tags', 'alarms']),
                export_root: string('Optional export folder to write the snapshot into directly (Tags/ or Alarms/), instead of the project store.'),
            }, ['application']),
            async run(args) {
                const application = requiredString(args, 'application');
                const kind = optionalString(args, 'kind') ?? 'tags';
                const exportRoot = optionalString(args, 'export_root');
                try {
                    const plan = kind === 'alarms' ? prepareAlarmExport(application, undefined, exportRoot) : prepareTagExport(application, undefined, undefined, exportRoot);
                    return success(`Prepared ${kind === 'alarms' ? 'alarm' : 'tag'} export for ${application}: run the wizard, then accept ${plan.destination}.`, plan, [], COVERAGE);
                }
                catch (error) {
                    throw new EngineeringError('EXPORT_PREPARE_FAILED', error instanceof Error ? error.message : String(error), 'Check the application name with ftview_apps and that the host has FactoryTalk View installed.');
                }
            },
        }),
        tool({
            name: 'ftview_studio_export_accept',
            description: 'Validate a tag CSV or alarm XML produced by Rockwell’s wizards, count its contents and optionally copy it into an export folder. Refuses empty or wrong-shaped files.',
            parameters: object({
                kind: choice('Asset kind to accept: tags (CSV) or alarms (XML).', ['tags', 'alarms']),
                source: string('File the wizard wrote.'),
                destination: string('Optional export folder, or an exact .csv/.xml target.'),
            }, ['kind', 'source']),
            async run(args) {
                const kind = requiredString(args, 'kind');
                const source = requiredString(args, 'source');
                try {
                    const accepted = acceptAsset(kind, source, optionalString(args, 'destination'));
                    return success(`Accepted ${kind}: ${accepted.entries} entr(ies), ${accepted.bytes} byte(s) from ${accepted.modified}${accepted.copiedTo === undefined ? '' : `, copied to ${accepted.copiedTo}`}.`, accepted, [], COVERAGE);
                }
                catch (error) {
                    throw new EngineeringError('EXPORT_ACCEPT_FAILED', error instanceof Error ? error.message : String(error), 'Point source at the file the wizard wrote; tags need the ";Tag Type, Tag Name" header, alarms need an <alarms> root.');
                }
            },
        }),
        tool({
            name: 'ftview_tag_snapshot',
            description: 'Write the application tag CSV without the tag wizard: attaches a copy of the application tag database (TAG\\<app>.MDF) to the local SQL Server instance and renders the wizard-identical CSV, including folder rows, ordering, labels and embedded newlines. Use instead of ftview_studio_export_prepare for tags; the wizard remains the fallback when no SQL Server client tools or instance exist.',
            parameters: object({
                application: string('Application name as ftview_apps lists it.'),
                output: string('Optional CSV path to write. Defaults to <project store>\\<application>\\<application>-Tags.CSV.'),
            }, ['application']),
            async run(args) {
                const application = requiredString(args, 'application');
                const output = optionalString(args, 'output') ?? defaultTagCsv(application);
                const snapshot = exportTagSnapshot(application, output);
                return success(`Tag snapshot for ${application}: ${snapshot.tags} tag(s), ${snapshot.folders} folder(s), ${snapshot.bytes} byte(s) at ${snapshot.path}, read from ${snapshot.instance}.`, snapshot, [], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_document',
            description: 'Write a documentation bundle for an opened export into a NEW folder: overview.md, displays.csv, tags.csv and bindings.csv. The bundle states object counts per display, which tags each display reads and which bindings name a tag the export does not declare, so a panel builder or reviewer gets a handover without opening Studio. Read-only over the export; writes only the new folder.',
            parameters: object({
                view_id: VIEW_ID,
                output_root: string('New folder for the bundle. It must not exist. Example: "C:/Projects/Line/documentation".'),
            }, ['output_root']),
            async run(args, exec) {
                const view = session.require(optionalString(args, 'view_id'), exec);
                const requested = requiredString(args, 'output_root').replace(/[\\/]+$/u, '');
                const probe = resolveForSession(requested, exec.cwd, 'output_root');
                if (existsSync(probe)) {
                    throw new EngineeringError('OUTPUT_EXISTS', `${probe} already exists.`, 'Name a new folder; this tool never overwrites a previous bundle.');
                }
                const bundle = documentApplication(view.app);
                const written = [];
                mkdirSync(probe, { recursive: true });
                for (const [name, content] of Object.entries({
                    'overview.md': bundle.overview,
                    'displays.csv': bundle.displays,
                    'tags.csv': bundle.tags,
                    'bindings.csv': bundle.bindings,
                })) {
                    const path = join(probe, name);
                    writeFileSync(path, content, 'utf8');
                    written.push(path);
                }
                return success(`Documentation for ${view.app.name}: ${bundle.counts.displays} display(s), ${bundle.counts.tags} tag(s), ${bundle.counts.bindings} binding(s) (${bundle.counts.missing} naming an undeclared tag) in ${written.length} file(s) at ${probe}.` + (bundle.counts.navigation > 0 ? ` ${bundle.counts.navigation} screen jump(s) are listed in overview.md.` : '') +
                    (bundle.counts.unverified > 0 ? ` No tag table travelled with this export, so ${bundle.counts.unverified} binding(s) carry no tag and cannot be verified.` : ''), { application: view.app.name, output_root: probe, counts: bundle.counts, files: written }, [
                    { tool: 'ftview_check', why: 'Confirm the findings the bundle summarises before sending it on.' },
                ], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_alarm_snapshot',
            description: 'Write the alarm configuration XML without the Alarm Import Export Wizard: decodes M_Alarms\\MachineAlarms.mal (OLE2 compound file) into the wizard-identical <alarms> document, including triggers, messages, colours, flags and the settings block. Use instead of ftview_studio_export_prepare for alarms; the wizard remains the fallback for older database versions or when decoding is refused.',
            parameters: object({
                application: string('Application name as ftview_apps lists it.'),
                output: string('Optional XML path to write. Defaults to <project store>\\<application>\\<application>-Alarms.xml.'),
            }, ['application']),
            async run(args) {
                const application = requiredString(args, 'application');
                const output = optionalString(args, 'output') ?? defaultAlarmXml(application);
                const snapshot = exportAlarmSnapshot(application, output);
                return success(`Alarm snapshot for ${application}: ${snapshot.triggers} trigger(s), ${snapshot.messages} message(s), ${snapshot.bytes} byte(s) at ${snapshot.path}, decoded from ${snapshot.mal}.`, snapshot, [], COVERAGE);
            },
        }),
        tool({
            name: 'ftview_alarm_report',
            description: 'Review an Alarms.xml: every trigger and message, plus findings a reviewer can act on — a trigger with no message, a wizard placeholder label, two triggers watching the same expression, an orphaned message, blank message text. Read-only; it needs no Studio and no controller, and it cannot prove runtime behaviour.',
            parameters: object({
                path: string('Alarms.xml path, or a folder that contains it (an export, or <project store>\\<application>).'),
                tags: string('Optional HMI tag CSV for the same application; every trigger watching a tag it does not define is reported as unresolved.'),
                limit: integer('Most triggers and messages to list. Defaults to 50, at most 200.', { minimum: 1, maximum: 200 }),
            }, ['path']),
            async run(args) {
                const requested = resolve(requiredString(args, 'path'));
                const limit = optionalInteger(args, 'limit') ?? 50;
                const file = existsSync(requested) && statSync(requested).isDirectory() ? join(requested, 'Alarms.xml') : requested;
                if (!existsSync(file)) {
                    throw new EngineeringError('NOT_FOUND', `No Alarms.xml at ${requested}.`, 'Pass the file itself or a folder that holds it, for example an export with Alarms/Alarms.xml.');
                }
                const tagsPath = optionalString(args, 'tags');
                const hmiTags = tagsPath === undefined || tagsPath === '' ? undefined : new Set(parseTagCsv(readFileSync(resolve(tagsPath), 'utf8')).rows.map(row => row.name));
                const report = alarmReport(readFileSync(file, 'utf8'), hmiTags);
                const warning = report.findings.filter(finding => finding.severity === 'warning').length;
                const triggers = report.triggers.slice(0, limit);
                const messages = report.messages.slice(0, limit);
                return success(`Alarm review of ${basename(file)}: ${report.counts.triggers} trigger(s), ${report.counts.messages} message(s), ${report.findings.length} finding(s) (${warning} warning).` +
                    (report.counts.withoutMessage === 0 ? '' : ` ${report.counts.withoutMessage} trigger(s) have no message.`) +
                    (report.counts.placeholderLabels === 0 ? '' : ` ${report.counts.placeholderLabels} still carry placeholder labels.`) +
                    (report.counts.tagsNotInHmi === 0 ? '' : ` ${report.counts.tagsNotInHmi} tag(s) are missing from the HMI database.`), {
                    path: file,
                    counts: report.counts,
                    unresolvedTags: report.unresolvedTags,
                    triggers,
                    messages,
                    findings: report.findings,
                    truncated: report.triggers.length > triggers.length || report.messages.length > messages.length,
                }, [], {
                    complete: true,
                    unverified: [
                        'that a trigger fires, is acknowledged or is prioritized correctly at runtime',
                        'that an operator can read a message on a terminal',
                    ],
                });
            },
        }),
        tool({
            name: 'ftview_studio_import_prepare',
            description: 'Package displays from an applied export for Studio’s Graphics Import Export Wizard: copies the selected <gfx> display XML files and writes the gfxImport batch file, then returns the wizard steps. Does not import by itself.',
            parameters: object({
                export_root: string('Applied export folder that contains Displays/.'),
                displays: string('Display names to import, separated by commas, without .xml.'),
                output_root: string('Optional new folder for the package; defaults to a folder under the system temp directory.'),
                mode: choice('Import mode: create new displays, or update existing ones.', ['create', 'update']),
                current_export: string('Optional export of the application as it stands now; each display it already holds is written as an update instead of a create, so one batch cannot fail on a display that exists.'),
                skip_unchanged: choice('With current_export: leave out displays whose objects already match the application, so the import only touches what changed.', ['no', 'yes']),
            }, ['export_root', 'displays']),
            async run(args, exec) {
                const exportRoot = resolveForSession(requiredString(args, 'export_root'), exec.cwd, 'export_root');
                const names = requiredString(args, 'displays').split(',').map(name => name.trim()).filter(name => name !== '');
                const requestedOutput = optionalString(args, 'output_root');
                const outputRoot = requestedOutput === undefined ? join(tmpdir(), `ftview-import-${Date.now().toString(36)}`) : resolveForSession(requestedOutput, exec.cwd, 'output_root');
                try {
                    const mode = optionalString(args, 'mode') === 'update' ? 'update' : 'create';
                    const currentRoot = optionalString(args, 'current_export');
                    const existing = currentRoot === undefined || currentRoot === '' ? undefined : displayNamesIn(resolveForSession(currentRoot, exec.cwd, 'current_export'));
                    const before = existing === undefined ? undefined : comparePackage(exportRoot, resolveForSession(currentRoot, exec.cwd, 'current_export'), names, 'export');
                    const skipped = optionalString(args, 'skip_unchanged') === 'yes' && before !== undefined ? before.unchanged : [];
                    const packaged = names.filter(name => !skipped.includes(name));
                    if (packaged.length === 0) {
                        throw new EngineeringError('NO_CHANGES', 'Every packaged display already matches the application, so there is nothing to import.', 'Drop skip_unchanged to re-import them anyway, or edit a display before packaging.');
                    }
                    const plan = prepareDisplayImport(exportRoot, packaged, outputRoot, mode, existing);
                    const unknown = existing === undefined ? [] : packaged.filter(name => !existing.includes(name));
                    const comparison = currentRoot === undefined || currentRoot === '' ? undefined : comparePackage(outputRoot, resolveForSession(currentRoot, exec.cwd, 'current_export'), packaged);
                    const unrendered = names.filter(name => !session.wasRendered(name));
                    const note = unrendered.length === 0
                        ? 'Every packaged display was drawn in this chat.'
                        : `${unrendered.length} of ${names.length} packaged display(s) were never drawn here (${unrendered.join(', ')}); draw them before importing.`;
                    return success(`Packaged ${plan.displays.length} display(s) for import: ${plan.created} create, ${plan.updated} update${comparison === undefined ? '' : `, ${comparison.unchanged.length} already identical`}; batch file ${plan.manifest}${skipped.length === 0 ? '' : `; left out ${skipped.join(', ')}`}. ${note}`, { ...plan, unrendered, newDisplays: unknown, comparison, skipped }, unrendered.length === 0
                        ? []
                        : [{ tool: 'ftview_render', args: { displays_json: JSON.stringify(unrendered) }, why: 'Look at these screens before asking for an import; the render reports objects outside the canvas or overflowing their box.' }], COVERAGE);
                }
                catch (error) {
                    if (error instanceof EngineeringError)
                        throw error;
                    throw new EngineeringError('IMPORT_PREPARE_FAILED', error instanceof Error ? error.message : String(error), 'Pass an applied export folder and display names it actually contains; each display file must be a <gfx> document.');
                }
            },
        }),
        tool({
            name: 'ftview_component_package',
            description: 'Package display XML from an applied export for Studio’s Add Component Tool: copies the component files and writes the component list file (<hmi><category><component/></category></hmi>), then returns the SEAddComponent command line. Does not install by itself; $AddComponent.txt beside the list file is the install log, exit 0 installed and 1 refused.',
            parameters: object({
                application: string('Application name as ftview_apps lists it.'),
                export_root: string('Applied export folder that contains Displays/.'),
                components: string('Component (display) names to install, separated by commas, without .xml.'),
                category: string('Category to install into: Graphics;Displays, Graphics;Global Objects, Graphics;Images, Graphics;DisplayFolders or Graphics;GlobalObjectsFolders. Defaults to Graphics;Displays.'),
                target_folder: string('Folder inside the application the components land in. Defaults to the root of the category; a folder name creates that folder in the Explorer (measured: an empty folder attribute installs at the root, and "\\" creates a folder with no name).'),
                overwrite: choice('Append overwrite to the command: replace components the application already has.', ['no', 'yes']),
                output_root: string('Optional new folder for the package; defaults to a folder under the system temp directory.'),
            }, ['application', 'export_root', 'components']),
            async run(args, exec) {
                const application = requiredString(args, 'application');
                const exportRoot = resolveForSession(requiredString(args, 'export_root'), exec.cwd, 'export_root');
                const names = requiredString(args, 'components').split(',').map(name => name.trim()).filter(name => name !== '');
                const category = optionalString(args, 'category') ?? 'Graphics;Displays';
                const requestedOutput = optionalString(args, 'output_root');
                const outputRoot = requestedOutput === undefined ? join(tmpdir(), `ftview-components-${Date.now().toString(36)}`) : resolveForSession(requestedOutput, exec.cwd, 'output_root');
                try {
                    const plan = prepareComponentPackage(application, exportRoot, names, outputRoot, category, optionalString(args, 'target_folder') ?? '', optionalString(args, 'overwrite') === 'yes');
                    return success(`Packaged ${plan.components.length} component(s) for ${application} into ${category}: list file ${plan.listFile}. Run ${plan.command}, then read ${plan.logFile}.`, plan, [{ tool: 'ftview_studio_export_prepare', why: 'After the install, export the application and check the component appears in it.' }], COVERAGE);
                }
                catch (error) {
                    if (error instanceof EngineeringError)
                        throw error;
                    throw new EngineeringError('COMPONENT_PACKAGE_FAILED', error instanceof Error ? error.message : String(error), 'Pass the application, an applied export folder with Displays/, and component names it contains. Component names cannot carry % . " : ? * < > # { } - [ ] \' \\ / ; = & +.');
                }
            },
        }),
        tool({
            name: 'ftview_capabilities',
            description: 'Report what this host can do with FactoryTalk View: Studio and tag-wizard presence, installed Gfx schema versions, application count, and which steps need a running Studio. Read-only.',
            parameters: object({}, []),
            async run() {
                const report = capabilities();
                return success(`FTView host: ${report.applications} application(s); schemas ${report.schemas.length === 0 ? 'none' : report.schemas.join(', ')}; tags ${report.tags}, alarms ${report.alarms}, import ${report.import}.`, report, [], COVERAGE);
            },
        }),
    ];
}

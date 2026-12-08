/**
 * `ecad_status`: the one probe every other tool trusts.
 *
 * It answers what the editor is, what the plugin is, which features the skills
 * may promise, and what changed since the snapshot. It never writes.
 *
 * @module dsh-engineering-electrical/tools/status
 */
import { defineTool } from "../core/tool.js";
import { failure } from "../core/errors.js";
import { EcadError } from "../core/errors.js";
import { describePair, drift, FEATURES, featureState, HOST_TOOLS, MODULE_CLASSES, SNAPSHOT, TEMPLATES, TESTED_VERSIONS } from "../contract.js";
import { discoverEditor } from "../mcp.js";
import { parseAbout, parseCircuits, parseSymbols } from "../oce.js";
import { PLUGIN_ID, readCommandIds, readPlugin, readState, runCommand, withClient } from "./support.js";
/** The skill names this row registers. */
export const SKILLS = [
    'ecad-electrical-designer',
    'cad-drafting',
    'cad-sheet-set',
    'ecad-symbol-authoring',
    'ecad-project-books',
];
/** Build the status tool. */
export function statusTool(config) {
    return defineTool({
        name: 'ecad_status',
        description: 'Probe the editor and the Electrical plugin before any drawing work: OpenCAD Studio build/API, plugin id/version/loaded tools, the live symbol and circuit counts, which contract features are available, and every drift finding since the snapshot. Read-only. Call this first; when the plugin or a command is missing it says so with the fix instead of letting a later tool guess.',
        parameters: {
            type: 'object',
            properties: {
                workFolder: { type: 'string', description: 'Optional project folder; when set, the probe reports that managed mode will confine file writes to it.' },
                managed: { type: 'boolean', description: 'Force managed mode on/off for the probe (default: on when a work folder is set).' },
            },
            required: [],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const { exe, tried } = discoverEditor({ exe: config.exe });
                if (exe === undefined) {
                    throw new EcadError('EDITOR_NOT_FOUND', 'OpenCAD Studio was not found, so the Electrical plugin cannot be probed and no drawing can be authored.', 'Install the OpenCAD Studio desktop build, then set the row\'s `exe` (or OCS_EXE) to OpenCADStudio.exe. The drawing preview still works without it.', [], { tried });
                }
                const probe = await withClient(config, args, async (client) => {
                    const state = await readState(client);
                    const plugin = await readPlugin(client);
                    const pluginVersion = plugin === undefined
                        ? undefined
                        : typeof plugin['version'] === 'string'
                            ? plugin['version']
                            : typeof plugin['api_version'] === 'number'
                                ? undefined
                                : undefined;
                    const pluginTools = plugin !== undefined && Array.isArray(plugin['tools'])
                        ? plugin['tools'].map(tool => String(tool['name'] ?? '')).filter(name => name !== '')
                        : [];
                    const hostApi = plugin !== undefined && typeof plugin['api_version'] === 'number' ? plugin['api_version'] : undefined;
                    const aboutResult = await runCommand(client, 'ECAD_ABOUT', state.documentId);
                    const about = parseAbout(aboutResult.text);
                    const commands = await readCommandIds(client);
                    const symbolsResult = await runCommand(client, 'ECAD_SYMS', state.documentId);
                    const symbols = parseSymbols(symbolsResult.text);
                    let circuits = [];
                    let circuitError;
                    try {
                        const circuitResult = await runCommand(client, 'ECAD_CIRCUIT', state.documentId);
                        circuits = parseCircuits(circuitResult.text);
                    }
                    catch (error) {
                        circuitError = error instanceof Error ? error.message : String(error);
                    }
                    const live = {
                        ...(plugin === undefined ? {} : { pluginId: PLUGIN_ID }),
                        ...(pluginVersion === undefined ? {} : { pluginVersion }),
                        ...(hostApi === undefined ? {} : { hostApi }),
                        ...(pluginTools.length === 0 ? {} : { pluginTools }),
                        ...(commands.length === 0 ? {} : { commands }),
                        hostTools: [...HOST_TOOLS],
                    };
                    const features = Object.keys(FEATURES).map(feature => featureState(feature, live));
                    const moduleFeature = features.find(feature => feature.feature === 'modules');
                    const templateFeature = features.find(feature => feature.feature === 'templates');
                    const findings = drift(live);
                    const openDocument = state.documents.find(document => document.id === state.documentId);
                    return {
                        editor: { exe, tried, api: hostApi ?? null, documents: state.documents, active: openDocument ?? null },
                        plugin: {
                            installed: plugin !== undefined,
                            version: about.version ?? pluginVersion ?? null,
                            id: about.pluginId ?? (plugin === undefined ? null : PLUGIN_ID),
                            symbols,
                            circuits,
                            circuitError: circuitError ?? null,
                            tools: pluginTools,
                            commands,
                            about: about.lines.slice(0, 12),
                        },
                        capabilities: {
                            modules: {
                                supported: moduleFeature?.available === true,
                                classes: MODULE_CLASSES,
                                reason: moduleFeature?.reason ?? 'No modules feature is declared.',
                            },
                            templates: {
                                supported: templateFeature?.available === true,
                                names: TEMPLATES,
                                install: 'content\\templates\\install-templates.ps1 installs into %APPDATA%\\OpenCADStudio\\templates; managed mode cannot write there.',
                                reason: templateFeature?.reason ?? 'No templates feature is declared.',
                            },
                            testedVersions: TESTED_VERSIONS,
                        },
                        features,
                        available: plugin !== undefined && features.some(feature => feature.available),
                        drift: findings,
                        managed: typeof args['workFolder'] === 'string' && args['workFolder'].trim() !== '',
                        snapshot: SNAPSHOT,
                        skills: SKILLS,
                        summary: describePair(live),
                        warnings: [
                            ...(plugin === undefined ? ['The Electrical plugin is not loaded in this editor; the CAD tools still work, the electrical tools refuse.'] : []),
                            ...(findings.some(finding => finding.kind === 'missing') ? findings.filter(finding => finding.kind === 'missing').map(finding => finding.message) : []),
                            ...(pluginVersion === undefined && plugin !== undefined ? ['The plugin entry did not carry a version string; the About block is the authority.'] : []),
                            ...(circuitError === undefined ? [] : [`ECAD_CIRCUIT could not be read: ${circuitError}`]),
                        ],
                    };
                });
                return {
                    ok: true,
                    summary: `${probe.summary}. ${probe.plugin.installed ? `${String(probe.plugin.version ?? 'unknown')} plugin, ${String(probe.plugin.symbols.loaded)} symbols, ${String(probe.plugin.circuits.length)} circuits.` : 'No Electrical plugin.'}`,
                    data: probe,
                    next: probe.plugin.installed
                        ? [
                            { tool: 'ecad_project', args: { action: 'TOC', path: '<project.json>' }, why: 'see the sheets a job already has before adding one.' },
                            { tool: 'ecad_symbols', args: {}, why: 'read the live library before choosing a family and symbol.' },
                        ]
                        : [{ tool: 'ecad_docs', args: { action: 'read', name: 'mcp-bridge' }, why: 'read what the plugin needs and where the editor build comes from.' }],
                    coverage: {
                        complete: probe.plugin.installed,
                        unverified: probe.warnings,
                    },
                };
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}

/**
 * `ecad_profile`: read a drawing set's own conventions before authoring.
 *
 * @module dsh-engineering-electrical/tools/profile
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineTool, optionalString, requiredString } from "../core/tool.js";
import { failure } from "../core/errors.js";
import { profileDrawing } from "../profile.js";
import { artifactDir, fileStem } from "./support.js";
/** Build the profile tool. */
export function profileTool(config) {
    return defineTool({
        name: 'ecad_profile',
        description: 'Infer an existing drawing set\'s conventions from a DXF: layer names and colours, tag shapes (such as -K#), wire-number shapes (such as #/#), and title-block labels, each with the examples and a confidence. Use it before authoring so the sheet follows the office instead of a default. A DWG is refused with the conversion fix; confidence is a hypothesis until the person confirms it.',
        parameters: {
            type: 'object',
            properties: {
                path: { type: 'string', description: 'DXF file to read (ASCII DXF).' },
                save: { type: 'boolean', description: 'Write the profile JSON into the workspace as evidence.' },
                name: { type: 'string', description: 'File stem for the saved profile.' },
                confirm: { type: 'string', description: 'Optional note recording that a person confirmed the conventions; stored with the report.' },
            },
            required: ['path'],
            additionalProperties: false,
        },
        async execute(args) {
            try {
                const path = requiredString(args, 'path');
                const report = await profileDrawing(path);
                let artifact;
                if (args['save'] === true) {
                    const directory = artifactDir(config, undefined, args['workFolder'] === undefined ? undefined : { cwd: String(args['workFolder']) });
                    await mkdir(directory, { recursive: true });
                    artifact = resolve(directory, `${fileStem(optionalString(args, 'name') ?? 'profile')}.json`);
                    await writeFile(artifact, JSON.stringify({ ...report, confirmed: optionalString(args, 'confirm') ?? null }, undefined, 2), 'utf8');
                }
                return {
                    ok: true,
                    summary: `${report.path}: ${String(report.layers.length)} layer(s), tags ${report.conventions.tags.pattern}, wires ${report.conventions.wires.pattern}, title block ${String(Object.keys(report.conventions.titleBlock.labels).length)} label(s).`,
                    data: { ...report, confirmed: optionalString(args, 'confirm') ?? null, ...(artifact === undefined ? {} : { artifact }) },
                    next: [
                        { tool: 'ecad_layout', args: { action: 'setup' }, why: 'set up the sheet from the inferred paper, scale and layer scheme.' },
                        { tool: 'ecad_docs', args: { action: 'read', name: 'cad-sheet' }, why: 'read the sheet and title-block conventions the profile is compared against.' },
                    ],
                    coverage: {
                        complete: report.warnings.length === 0,
                        unverified: report.warnings,
                    },
                };
            }
            catch (error) {
                return failure(error);
            }
        },
    });
}

/**
 * The documentation and generation-reference tools.
 *
 * `l5x_list_instructions` is the catalog the composer validates against, exposed so a
 * caller can read operand order instead of guessing it. `l5x_document_project` builds
 * the handover bundle into a new folder: it writes documents, never the project.
 *
 * @module dsh-engineering-l5x/tools/document
 */
import { DOCUMENT_PARTS, buildDocumentation } from "../engine/documentation.js";
import { printPdf } from "../engine/render-ladder.js";
import { INSTRUCTIONS } from "../engine/instructions.js";
import { alternateMnemonic } from "../engine/mnemonics.js";
import { L5xError } from "../core/errors.js";
import { success } from "../core/result.js";
import { choice, integer, list, object, string } from "../core/params.js";
import { PROJECT_ID, optionalString, requiredString, tool } from "./common.js";
/** What a catalog listing cannot establish. */
const CATALOG_COVERAGE = {
    complete: false,
    unverified: [
        'vendor instructions outside this catalog',
        'operand coercion the controller applies at compile time',
        'runtime behavior',
    ],
};
/** What a generated document bundle cannot establish. */
const DOCUMENT_COVERAGE = {
    complete: false,
    unverified: [
        'narrative prose: the bundle carries structure, citations and existing descriptions only',
        'cause-and-effect and FAT/SAT documents are not generated',
        'runtime behavior and anything outside the export (HMI, produced/consumed tags, drivers)',
    ],
};
/** One catalog row as the tool returns it. */
function catalogRow(instruction) {
    const alternate = alternateMnemonic(instruction.name);
    return {
        name: instruction.name,
        category: instruction.category,
        summary: instruction.summary,
        operands: instruction.operands.map(slot => ({ name: slot.name, kind: slot.kind, required: slot.optional !== true, ...(slot.writable === true ? { writable: true } : {}), ...(slot.immediate === true ? { immediate: true } : {}), ...(slot.tagOnly === true ? { tag_only: true } : {}), ...(slot.arrayElement === true ? { array_element: true } : {}), ...(slot.arrayTag === true ? { array_tag: true } : {}), ...(slot.arrayOrElement === true ? { array_or_element: true } : {}), ...(slot.noArray === true ? { no_array: true } : {}), ...(slot.minimum === undefined ? {} : { minimum: slot.minimum }), ...(slot.maximum === undefined ? {} : { maximum: slot.maximum }), ...(slot.types === undefined ? {} : { types: slot.types }), ...(slot.rest === true ? { rest: true } : {}) })),
        // Logix Designer 36 renamed sixteen instructions (EQU/EQ, SQR/SQRT, …). The row
        // carries the other published spelling so a caller does not have to know which
        // one this export happens to read; l5x_compose_rung accepts either.
        ...(alternate === undefined ? {} : { also_published_as: alternate }),
        // A row whose operand list this catalogue cannot model says so, instead of listing zero
        // operands and letting a reader believe the instruction takes none.
        ...(instruction.notModelled === true ? { operands_modelled: false, note: 'operands not modelled: compose this rung with l5x_draft_rung text instead' } : {}),
    };
}
/**
 * The documentation tools.
 *
 * @param session - Project handles for the calling chat.
 * @returns Tool definitions in registration order.
 */
export function documentTools(session) {
    return [
        tool({
            name: 'l5x_list_instructions',
            description: 'List the ladder instructions the composer validates: mnemonic, category, summary and operand slots with their kinds, whether a slot must be a tag (writable, or tag_only when it is read rather than written), whether it must name an array element (array_element), a whole array tag (array_tag), or must not name a whole array (no_array), a minimum or maximum value where the vendor enforces one (minimum, maximum), an accepted type where the vendor restricts it (types), plus the other published spelling when Logix Designer 36 renamed the instruction (also_published_as). Read it before composing a rung instead of guessing operand order.',
            parameters: object({
                filter: string('Case-insensitive substring matched against the instruction name, category or summary.'),
                category: string('Only instructions in this category, for example "Comparison".'),
                limit: integer('Maximum rows to return.', { minimum: 1, maximum: 200, default: 100 }),
            }, []),
            async run(args) {
                const filter = (optionalString(args, 'filter') ?? '').toLowerCase();
                const category = (optionalString(args, 'category') ?? '').toLowerCase();
                const limit = typeof args.limit === 'number' ? Math.min(Math.max(Math.trunc(args.limit), 1), 200) : 100;
                const rows = INSTRUCTIONS
                    .filter(instruction => category === '' || instruction.category.toLowerCase() === category)
                    .filter(instruction => filter === '' || instruction.name.toLowerCase().includes(filter)
                    || instruction.category.toLowerCase().includes(filter)
                    || instruction.summary.toLowerCase().includes(filter));
                return success(`${rows.length} instruction(s)${category === '' ? '' : ` in ${category}`}${filter === '' ? '' : ` matching ${JSON.stringify(filter)}`}; showing ${Math.min(rows.length, limit)}.`, {
                    total: rows.length,
                    categories: [...new Set(INSTRUCTIONS.map(instruction => instruction.category))],
                    rows: rows.slice(0, limit).map(catalogRow),
                }, [{ tool: 'l5x_compose_rung', why: 'Compose a rung from the instruction and its operand order.' }], CATALOG_COVERAGE);
            },
        }),
        tool({
            name: 'l5x_document_project',
            description: 'Write a documentation bundle for the open project into a NEW folder: project summary (with Safety and Add-On Instructions tables), I/O list, tag CSVs (including the Studio Tags and Comments shape) and logic documentation — per-program rungs with their comments and referenced tags, decoded function block and sequential function chart elements, and one file per add-on instruction documenting its own routines. Counts program and AOI routines separately, and writes one printable report whose ladder is drawn inside the page. Never writes to the export.',
            parameters: object({
                output_root: string('New folder for the bundle. It must not exist. Example: "C:/Projects/Line/documentation".'),
                include: list('Optional parts to produce; default all. One of project, io, tags, rungs, report.', choice('One part.', DOCUMENT_PARTS)),
                programs: list('Optional program names to restrict the bundle to.', string('Program name.')),
                routines: list('Optional routine names to restrict the rung documentation to.', string('Routine name.')),
                rungs_per_file: integer('Most rungs per rung-documentation file before a continuation file is written. Defaults to 200.', { minimum: 1, maximum: 2000 }),
                report_format: choice('Report file to write for the report part: html (default), pdf, or both. A PDF needs Chrome or Edge on this machine.', ['html', 'pdf', 'both']),
                report_notes: string('Optional path to a Markdown file holding your own narrative — what changed and why — printed as the report\'s Changes section, ahead of the logic the generator draws itself.'),
                project_id: PROJECT_ID,
            }, ['output_root']),
            async run(args, exec) {
                const project = await session.require(optionalString(args, 'project_id'), exec);
                const outputRoot = requiredString(args, 'output_root');
                const include = Array.isArray(args.include) && args.include.length > 0
                    ? args.include.map(String)
                    : undefined;
                const unknown = include?.filter(part => !DOCUMENT_PARTS.includes(part));
                if (unknown !== undefined && unknown.length > 0) {
                    throw new L5xError('INVALID_ARGUMENT', `Unknown part(s): ${unknown.join(', ')}.`, `Pass any of: ${DOCUMENT_PARTS.join(', ')}.`);
                }
                if (await session.exists(outputRoot, exec)) {
                    throw new L5xError('OUTPUT_EXISTS', `A file or folder already exists at ${outputRoot}.`, 'Pass a new output_root; the generator never merges into an existing folder.');
                }
                // The writer's own prose, when supplied, becomes the report's Changes section.
                const notesPath = optionalString(args, 'report_notes');
                const notes = notesPath === undefined ? undefined : await session.readTextAt(notesPath, exec);
                const bundle = buildDocumentation(project, {
                    ...(include === undefined ? {} : { include }),
                    ...(Array.isArray(args.programs) ? { programs: args.programs.map(String) } : {}),
                    ...(Array.isArray(args.routines) ? { routines: args.routines.map(String) } : {}),
                    ...(typeof args.rungs_per_file === 'number' ? { rungsPerFile: args.rungs_per_file } : {}),
                    ...(notes === undefined ? {} : { notes }),
                });
                const written = [];
                for (const [path, text] of bundle.files) {
                    const destination = await session.writeTextAt(`${outputRoot.replace(/[\\/]+$/u, '')}/${path}`, text, exec);
                    written.push({ path: destination, bytes: new TextEncoder().encode(text).length });
                }
                // The report is HTML from a pure generator; a PDF is the same page printed by
                // the local browser. Absence of a browser is reported, never silently skipped.
                const format = optionalString(args, 'report_format') ?? 'html';
                const wantsReport = include === undefined || include.includes('report');
                let reportPdf;
                let reportPdfUnavailable;
                if (wantsReport && (format === 'pdf' || format === 'both')) {
                    const html = written.find(entry => entry.path.endsWith('report.html'));
                    if (html === undefined) {
                        reportPdfUnavailable = 'the report part was not written';
                    }
                    else {
                        const pdfPath = html.path.replace(/report\.html$/u, 'report.pdf');
                        if (await printPdf(html.path, pdfPath))
                            reportPdf = pdfPath;
                        else
                            reportPdfUnavailable = 'no Chrome or Edge on this machine, so report.html is the printable copy';
                    }
                }
                return success(`Wrote ${written.length} file(s) for ${bundle.counts.programs} program(s), ${bundle.counts.routines} routine(s)${(project.protectedRoutines ?? 0) === 0 ? '' : ` plus ${project.protectedRoutines} source-protected`}${bundle.counts.aoiRoutines === 0 ? '' : ` and ${bundle.counts.aoiRoutines} AOI routine(s) (${bundle.counts.aoiRungs} rung(s))`}, ${bundle.counts.rungs} rung(s) (${bundle.counts.comments} commented) to ${outputRoot}.`, {
                    output_root: outputRoot,
                    files: written,
                    counts: bundle.counts,
                    excluded: bundle.excluded,
                    report: { format, pdf: reportPdf ?? null, unavailable: reportPdfUnavailable ?? null },
                }, [{ tool: 'l5x_draft_rung_comment', why: 'Write the approved narrative back as rung comments, then apply the draft.' }], DOCUMENT_COVERAGE);
            },
        }),
    ];
}

/**
 * Batch instruction replacement over an open export.
 *
 * A migration like OSR → ONS was run by hand twice in one real session: scan every
 * routine, rewrite each site, and keep the result reviewable. This module does the
 * reading and rewriting; the tool stages one `replace_rung` draft operation per changed
 * rung, so `l5x_draft_validate` and `l5x_draft_apply` keep their own gates.
 *
 * The rewrite is a source-extent splice, not a re-serialization: the parser retains each
 * instruction's exact extent, so untouched instructions keep the text the export carried
 * and only the found instruction's span changes. Every spliced rung is then validated by
 * `checkRungText` — the same gate `l5x_draft_rung` applies — and the whole batch is
 * refused when any single site fails.
 *
 * @module dsh-engineering-l5x/engine/bulk-replace
 */
import { L5xError } from "../core/errors.js";
import { instructionByName } from "./instructions.js";
import { checkRungText } from "./change-set.js";
import { parseRung } from "./logic-syntax.js";
const MNEMONIC = /^[A-Za-z_][A-Za-z0-9_]*$/u;
/** The catalog's canonical name for a mnemonic, or its upper-case text when uncatalogued. */
function canonical(name) {
    return instructionByName(name)?.name ?? name.toUpperCase();
}
/** Collect every instruction node whose canonical name is the target, branches included. */
function collectMatches(nodes, target, out) {
    for (const node of nodes) {
        if (node.kind === 'branch') {
            for (const path of node.paths)
                collectMatches(path, target, out);
            continue;
        }
        if (canonical(node.name) === target)
            out.push({ start: node.start, end: node.end, operands: node.operands });
    }
}
/** The text of one parsed operand, from its own source extent. */
function operandText(tokens, source) {
    return tokens.length === 0 ? '' : source.slice(tokens[0].start, tokens[tokens.length - 1].end).trim();
}
/**
 * Validate the request before any scanning: mnemonics are identifiers, every operand
 * spec carries exactly one of source/value, and a catalogued target takes exactly the
 * operand count the catalog declares (a `rest` slot or an unmodelled instruction skips
 * the arity check — `checkRungText` gates each site anyway).
 */
function validateRequest(request) {
    if (!MNEMONIC.test(request.instruction))
        throw new L5xError('INVALID_BULK_REPLACE', `instruction "${request.instruction}" is not a mnemonic`, 'Pass the instruction name as Studio writes it, e.g. "OSR".');
    if (!MNEMONIC.test(request.to))
        throw new L5xError('INVALID_BULK_REPLACE', `to "${request.to}" is not a mnemonic`, 'Pass the replacement instruction name, e.g. "ONS".');
    if (request.operands.length === 0)
        throw new L5xError('INVALID_BULK_REPLACE', 'operands must name at least one operand', 'Pass the replacement instruction\'s operands: {"source": N} copies operand N of each found instruction, {"value": "..."} writes a literal.');
    request.operands.forEach((spec, index) => {
        const hasSource = spec.source !== undefined;
        const hasValue = spec.value !== undefined;
        if (hasSource === hasValue)
            throw new L5xError('INVALID_BULK_REPLACE', `operand ${String(index)} needs exactly one of source or value`, 'Pass {"source": N} to copy operand N of each found instruction, or {"value": "..."} to write a literal.');
        if (hasSource && (!Number.isInteger(spec.source) || spec.source < 0))
            throw new L5xError('INVALID_BULK_REPLACE', `operand ${String(index)} source must be a non-negative integer`, 'Pass the 0-based operand index to copy from each found instruction.');
    });
    const target = instructionByName(request.to);
    if (target !== undefined && !target.notModelled && !target.operands.some(slot => slot.rest === true)
        && request.operands.length !== target.operands.length) {
        throw new L5xError('INVALID_BULK_REPLACE', `${target.name} takes ${String(target.operands.length)} operand(s) per the catalog, and the mapping supplies ${String(request.operands.length)}`, `Check ${target.name}'s operands with l5x_list_instructions, then map each one.`);
    }
}
/**
 * Scan every program routine in the export for one instruction and produce the rewritten
 * rung per site. Refuses the whole request when any site cannot be mapped or validated,
 * so a partial batch never reaches the draft.
 */
export function scanInstructionSites(project, request) {
    validateRequest(request);
    const target = canonical(request.instruction);
    const sites = [];
    const unparseable = [];
    const aoiInstances = [];
    let instances = 0;
    let scannedRoutines = 0;
    let scannedRungs = 0;
    const routines = request.program === undefined
        ? project.document.routines
        : project.document.routines.filter(routine => routine.program.toLowerCase() === request.program.toLowerCase());
    for (const routine of routines) {
        if (routine.body.type !== 'RLL')
            continue;
        scannedRoutines += 1;
        for (const entry of routine.body.rungs) {
            scannedRungs += 1;
            const parsed = parseRung(entry.text);
            if (parsed.issues.length > 0) {
                unparseable.push({ program: routine.program, routine: routine.name, rung: entry.number });
                continue;
            }
            const matches = [];
            collectMatches(parsed.nodes, target, matches);
            if (matches.length === 0)
                continue;
            instances += matches.length;
            // Splice right-to-left so each replacement keeps the offsets of the ones before it.
            let text = entry.text;
            for (const match of [...matches].sort((a, b) => b.start - a.start)) {
                const parts = request.operands.map((spec, index) => {
                    if (spec.source !== undefined) {
                        const tokens = match.operands[spec.source];
                        if (tokens === undefined)
                            throw new L5xError('BULK_MAPPING', `${routine.program}::${routine.name}#${String(entry.number)}: ${request.instruction} carries ${String(match.operands.length)} operand(s), and the mapping copies operand ${String(spec.source)}, which does not exist`, 'Map only the operands the found instruction actually carries, or split the migration.');
                        return operandText(tokens, entry.text);
                    }
                    return spec.value;
                });
                text = text.slice(0, match.start) + `${request.to}(${parts.join(',')})` + text.slice(match.end);
            }
            const checked = checkRungText(text);
            sites.push({ program: routine.program, routine: routine.name, rung: entry.number, before: entry.text, after: checked.text });
        }
    }
    for (const aoi of project.document.aois) {
        for (const routine of aoi.routines) {
            if (routine.body.type !== 'RLL')
                continue;
            let count = 0;
            for (const entry of routine.body.rungs) {
                const parsed = parseRung(entry.text);
                if (parsed.issues.length > 0)
                    continue;
                const matches = [];
                collectMatches(parsed.nodes, target, matches);
                count += matches.length;
            }
            if (count > 0)
                aoiInstances.push({ aoi: aoi.name, routine: routine.name, count });
        }
    }
    return { sites, instances, scannedRoutines, scannedRungs, aoiInstances, unparseable };
}

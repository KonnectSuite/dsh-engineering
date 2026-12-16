/**
 * The online-supervised entry's offline half: SDK status, ACD export, L5X
 * verification, routine build into a new ACD, and review-evidence checking.
 *
 * No tool here contacts a controller. Upload, mode change and download belong
 * to the controller tools, which require per-call human approval and are not
 * part of this entry yet.
 *
 * @module dsh-engineering-l5x/tools/studio
 */
import { createHash, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { L5xError } from "../core/errors.js";
import { success } from "../core/result.js";
import { integer, list, object, objectItem, string } from "../core/params.js";
import { editOfflineAcd, exportAcdToL5x, studioSdkStatus, verifyOfflineL5x, } from "../engine/studio-sdk.js";
import { engineeringCapabilities } from "../engine/capabilities.js";
import { routineEditPlan } from "../engine/acd-edit.js";
import { editIoDescriptionsInAcd, readModuleDescription } from "../engine/io-description.js";
import { reviewDownloadSource } from "../engine/download-review.js";
import { verifyReviewEvidence } from "../engine/review-evidence.js";
import { PROJECT_ID, optionalString, requiredString, tool } from "./common.js";
/** Build verdicts come from Studio, not from this plugin. */
const STUDIO_COVERAGE = {
    complete: false,
    unverified: [
        'the build verdict is Studio 5000\'s; this plugin reports it',
        'runtime behavior',
        'controller state and online logic',
    ],
};
/**
 * The studio tools, bound to one chat's projects and export provenance.
 *
 * @param session - Project handles for the calling chat.
 * @param state - ACD export records for the calling chat.
 * @returns Tool definitions in registration order.
 */
export function studioTools(session, state) {
    return [
        tool({
            name: 'l5x_studio_sdk_status',
            description: 'Preflight the Logix Designer SDK service, FactoryTalk Linx services, SDK package, .NET and installed Studio versions. Call before any SDK tool; no project or controller operation.',
            parameters: object({}),
            async run(_args, _exec) {
                const status = await studioSdkStatus();
                return success(status.available ? 'The Studio 5000 SDK is available for offline work.' : `The Studio 5000 SDK is unavailable: ${status.reason}`, status, status.available ? [{ tool: 'l5x_studio_capabilities', why: 'See what this SDK release can do for the open project.' }] : [], STUDIO_COVERAGE);
            },
        }),
        tool({
            name: 'l5x_studio_capabilities',
            description: 'Report offline, SDK, revision-specific build, reference and live-read capabilities with next steps. Optional project_id checks the selected revision; no controller contact.',
            parameters: object({ project_id: PROJECT_ID }, []),
            async run(args, exec) {
                const status = await studioSdkStatus();
                const projectArg = optionalString(args, 'project_id');
                const project = projectArg === undefined ? undefined : await session.require(projectArg, exec);
                return success(`Studio capabilities for ${project?.document.controller.name ?? 'this machine'}.`, engineeringCapabilities(status, project), [{ tool: 'l5x_studio_sdk_status', why: 'Inspect the SDK services in detail.' }], STUDIO_COVERAGE);
            },
        }),
        tool({
            name: 'l5x_export_acd_to_l5x',
            description: 'Export one existing offline ACD to a new full L5X with the running Logix Designer SDK service. No controller connection or upload; refuses to overwrite. A small project takes 17-29 s: say it will take a moment instead of appearing hung.',
            parameters: object({
                acd_path: string('Existing offline ACD. Example: "C:/Projects/Line/Line.ACD".'),
                output_path: string('New .L5X path to write. It must not exist.'),
            }, ['acd_path', 'output_path']),
            async run(args, exec) {
                const started = Date.now();
                const acdPath = await session.resolvePath(requiredString(args, 'acd_path'), exec);
                const outputPath = await session.resolvePath(requiredString(args, 'output_path'), exec);
                const result = await exportAcdToL5x(acdPath, outputPath, exec.signal);
                state.record(exec, {
                    acdPath: result.source_acd,
                    l5xPath: result.output_path,
                    acdSha256: result.source_sha256,
                    l5xSha256: result.output_sha256,
                });
                return success(`Exported ${result.source_acd} to ${result.output_path} in ${Math.round((Date.now() - started) / 1_000)} s.`, { ...result, elapsed_ms: Date.now() - started }, [{ tool: 'l5x_open_project', args: { path: result.output_path }, why: 'Open the exported L5X to read it.' }], STUDIO_COVERAGE);
            },
        }),
        tool({
            name: 'l5x_verify_offline_l5x',
            description: 'Import a full L5X into a new offline ACD and build it with the Studio SDK. The SDK opens a project with the Logix Designer release that matches the export revision, so that release must be installed — otherwise it answers STUDIO_VERSION_UNAVAILABLE and names the versions it has. A build then needs project revision 37+; probe=true attempts a lower revision and reports the SDK error. A safety controller is attempted, and the SDK result is reported; a controller name this chat already imported aborts with XMLSrv_E_IMPORT_ABORTED_NO_CHANGES. One build takes about 20 s. No controller operation.',
            parameters: object({
                project_id: PROJECT_ID,
                baseline_id: string('Project handle of the unchanged baseline export this draft came from. Example: "3f2c...".'),
                output_path: string('New .ACD path to write. It must not exist.'),
                probe: { type: 'boolean', default: false, description: 'Attempt the build on a revision below 37 and report the SDK error instead of refusing early.' },
            }, ['baseline_id', 'output_path']),
            async run(args, exec) {
                const started = Date.now();
                const project = await session.require(optionalString(args, 'project_id'), exec);
                const baseline = await session.require(requiredString(args, 'baseline_id'), exec);
                const controllerName = project.document.controller.name;
                const earlierImports = state.importedNames(exec);
                const nameDefects = moduleNameDefects(project.xml);
                if (nameDefects.length > 0) {
                    throw new L5xError('IMPORT_MODULE_NAME_ILLEGAL', `The Studio SDK importer aborts on a module whose Name is not a legal Logix identifier (${nameDefects.join(', ')}): the import returns XMLSrv_E_IMPORT_ABORTED_NO_CHANGES, so a build cannot prove anything.`, 'Module Name carries letters, digits and underscores only, starting with a letter or underscore. Put the label with its punctuation in the module <Description>, not in Name.');
                }
                const review = reviewDownloadSource(baseline, project);
                if (!existsSync(project.path)) {
                    throw new L5xError('FILE_NOT_FOUND', `The export ${project.path} is no longer on disk, so there is nothing to verify.`, 'Reopen the export with l5x_open_project — a draft applied in this chat has to be reopened — then retry with a new .ACD path.');
                }
                const captured = state.forL5x(exec, baseline.path);
                const baselineVerified = captured?.l5xSha256 === baseline.sha256;
                if (!baselineVerified) {
                    throw new L5xError('BASELINE_NOT_EXPORTED_IN_CHAT', `The file passed as baseline_id (${baseline.requestedPath}) was not written by l5x_export_acd_to_l5x in this chat, so the SDK build would spend itself before this blocker was reported.`, 'Export the source ACD with l5x_export_acd_to_l5x, open that exact L5X with l5x_open_project, and pass its project_id as baseline_id.');
                }
                const outputPath = await session.resolvePath(requiredString(args, 'output_path'), exec);
                const build = await verifyOfflineL5x(project, outputPath, exec.signal, { probeBuild: args.probe === true });
                // Record the attempt whatever the outcome: the SDK registers a controller name it has opened,
                // and the next import of that same name is what aborts with no diagnostic.
                const repeated = earlierImports.includes(controllerName);
                state.recordImport(exec, controllerName);
                const blockers = [
                    ...review.blockers,
                    ...(baselineVerified ? [] : ['Baseline is not an L5X exported from an ACD in this chat; export the ACD with l5x_export_acd_to_l5x and open that L5X']),
                ];
                const abort = importAbortAdvice(`${build.sdk_error ?? ''}\n${build.log ?? ''}`, { controllerName, repeated });
                const advice = build.offline_build === 'failed' ? abort : null;
                const eligible = build.offline_build === 'passed' && blockers.length === 0 && build.output_path !== null && build.output_sha256 !== null;
                const verificationId = eligible ? randomUUID() : null;
                if (verificationId !== null) {
                    state.addVerified(exec, verificationId, {
                        path: build.output_path,
                        sha256: build.output_sha256,
                        baselinePath: baseline.path,
                        sourcePath: project.path,
                        review: { baseline_sha256: review.baseline_sha256, source_sha256: review.source_sha256 },
                    });
                }
                return success(`Offline build ${build.offline_build}; ${blockers.length} blocker(s).${advice === null ? '' : ` ${advice}`}`, {
                    ...build,
                    controller_name: controllerName,
                    controller_name_imported_earlier: repeated,
                    elapsed_ms: Date.now() - started,
                    baseline_sha256: baseline.sha256,
                    baseline_acd_sha256: captured?.acdSha256 ?? null,
                    change_count: review.change_count,
                    change_summary: review.changes.slice(0, 30).map(change => ({ kind: change.kind, component: change.component, key: change.key })),
                    safety_changed: review.safety_changed,
                    failure_advice: advice,
                    blockers,
                    download_ready: eligible,
                    verification_id: verificationId,
                }, [], STUDIO_COVERAGE);
            },
        }),
        tool({
            name: 'l5x_build_acd_from_draft',
            description: 'Import one changed existing RLL or ST routine into a NEW offline ACD copy, build it, export it, and check preservation. No controller connection; requires the original ACD and a baseline exported in this chat.',
            parameters: object({
                acd_path: string('Original offline ACD the baseline was exported from.'),
                baseline_id: string('Project handle of the unchanged baseline export.'),
                project_id: PROJECT_ID,
                program: string('Program that owns the changed routine. Example: "MainProgram".'),
                routine: string('Routine whose edited logic is imported. Example: "MainRoutine".'),
                output_path: string('New .ACD path to write. It must not exist.'),
                result_export_path: string('New .L5X path for the built ACD export. It must not exist.'),
            }, ['acd_path', 'baseline_id', 'program', 'routine', 'output_path', 'result_export_path']),
            async run(args, exec) {
                const baseline = await session.require(requiredString(args, 'baseline_id'), exec);
                const draft = await session.require(optionalString(args, 'project_id'), exec);
                const program = requiredString(args, 'program');
                const routine = requiredString(args, 'routine');
                routineEditPlan(baseline, draft, program, routine);
                const acdPath = await session.resolvePath(requiredString(args, 'acd_path'), exec);
                const acdSha256 = createHash('sha256').update(await readFile(acdPath)).digest('hex');
                const captured = state.forL5x(exec, baseline.path);
                if (captured?.acdSha256 !== acdSha256 || captured.l5xSha256 !== baseline.sha256) {
                    throw new L5xError('BASELINE_MISMATCH', 'The baseline was not exported from this ACD in this chat, or either file has changed since.', 'Export the source ACD with l5x_export_acd_to_l5x, open that exact L5X, and keep both files unchanged.');
                }
                const outputPath = await session.resolvePath(requiredString(args, 'output_path'), exec);
                const exportPath = await session.resolvePath(requiredString(args, 'result_export_path'), exec);
                const build = await editOfflineAcd(acdPath, draft, program, routine, outputPath, exportPath, exec.signal);
                const review = reviewDownloadSource(baseline, draft);
                const passed = build.offline_build === 'passed' && build.result_export_path !== null && build.output_path !== null && build.output_sha256 !== null;
                const eligible = passed && review.blockers.length === 0;
                const verificationId = eligible ? randomUUID() : null;
                if (verificationId !== null) {
                    state.addVerified(exec, verificationId, {
                        path: build.output_path,
                        sha256: build.output_sha256,
                        baselinePath: baseline.path,
                        sourcePath: draft.path,
                        review: { baseline_sha256: review.baseline_sha256, source_sha256: review.source_sha256 },
                    });
                }
                return success(`Offline ACD build ${build.offline_build}${build.failure_stage === null ? '' : ` at ${build.failure_stage}`}.`, {
                    ...build,
                    change_count: review.change_count,
                    blockers: review.blockers,
                    download_ready: eligible,
                    verification_id: verificationId,
                    controller_operation: 'none',
                    next_step: eligible
                        ? 'Download the built ACD with l5x_download_project and its verification_id after per-call approval.'
                        : passed
                            ? 'Read the review blockers; the build is not eligible for download.'
                            : 'Read the build log; the source ACD was preserved and a failed output is not verified.',
                }, [], STUDIO_COVERAGE);
            },
        }),
        tool({
            name: 'l5x_edit_io_descriptions',
            description: 'Use this for I/O module descriptions, per-channel comments and engineering units — then a new offline ACD. Never hand-edit module XML, and never regex the L5X. Edits one I/O module description and per-channel comments or engineering units in a NEW offline ACD, builds it, exports it, and reports what changed. Only descriptions and text: module configuration, ranges, and wiring are untouched. No controller connection — the machine keeps running, and the result is a file: importing it is a separate Studio step. Requires the original ACD and a baseline exported in this chat.',
            parameters: object({
                acd_path: string('Original offline ACD the baseline was exported from.'),
                baseline_id: string('Project handle of the unchanged baseline export.'),
                module: string('Module name exactly as in the project. Example: "Local:1".'),
                description: string('New module description. Omit to leave the module description unchanged.'),
                channels: list('Channel or point descriptions to set. Omit for a module-description-only edit.', objectItem('One channel edit.', {
                    channel: integer('Zero-based channel or point index. Example: 0.', { minimum: 0, maximum: 99 }),
                    operand: string('Exact operand instead of channel. Example: ".CH00.DATA" or ".PT00.DATA".'),
                    description: string('New channel or point description.'),
                    engineering_units: string('New engineering-unit label, for example "PSI".'),
                })),
                output_path: string('New .ACD path to write. It must not exist.'),
                result_export_path: string('New .L5X path for the built ACD export. It must not exist.'),
            }, ['acd_path', 'baseline_id', 'module', 'output_path', 'result_export_path']),
            async run(args, exec) {
                const baseline = await session.require(requiredString(args, 'baseline_id'), exec);
                const module = requiredString(args, 'module');
                readModuleDescription(baseline.xml, module);
                const channels = (Array.isArray(args.channels) ? args.channels : []).map(value => {
                    const row = value;
                    return {
                        ...(typeof row.channel === 'number' ? { channel: row.channel } : {}),
                        ...(typeof row.operand === 'string' ? { operand: row.operand } : {}),
                        ...(typeof row.description === 'string' ? { description: row.description } : {}),
                        ...(typeof row.engineering_units === 'string' ? { engineering_units: row.engineering_units } : {}),
                    };
                });
                const acdPath = await session.resolvePath(requiredString(args, 'acd_path'), exec);
                const acdSha256 = createHash('sha256').update(await readFile(acdPath)).digest('hex');
                const captured = state.forL5x(exec, baseline.path);
                if (captured?.acdSha256 !== acdSha256 || captured.l5xSha256 !== baseline.sha256) {
                    throw new L5xError('BASELINE_MISMATCH', 'The baseline was not exported from this ACD in this chat, or either file has changed since.', 'Export the source ACD with l5x_export_acd_to_l5x, open that exact L5X, and keep both files unchanged.');
                }
                const outputPath = await session.resolvePath(requiredString(args, 'output_path'), exec);
                const exportPath = await session.resolvePath(requiredString(args, 'result_export_path'), exec);
                const patch = {
                    module,
                    ...(typeof args.description === 'string' ? { description: args.description } : {}),
                    channels,
                };
                const built = await editIoDescriptionsInAcd(acdPath, baseline, patch, outputPath, exportPath, exec.signal);
                const passed = built.output_path !== null;
                const blockers = passed
                    ? built.applied ? [] : ['The built ACD does not show the requested description; read the build log']
                    : ['The SDK build did not produce an ACD'];
                const eligible = passed && built.applied && built.changes.length > 0;
                const verificationId = eligible ? randomUUID() : null;
                if (verificationId !== null && built.output_path !== null) {
                    state.addVerified(exec, verificationId, {
                        path: built.output_path,
                        sha256: createHash('sha256').update(await readFile(built.output_path)).digest('hex'),
                        baselinePath: baseline.path,
                        sourcePath: baseline.path,
                        review: { baseline_sha256: baseline.sha256, source_sha256: baseline.sha256 },
                    });
                }
                return success(`I/O description edit ${passed ? 'built' : 'failed'}${built.signature_removed ? '; the build removed the safety signature' : ''}.`, {
                    ...built,
                    change_count: built.changes.length,
                    review_change_count: built.changes.length,
                    blockers,
                    safety_signature_before: built.before_signature,
                    safety_signature_after: built.after_signature,
                    safety_signature_removed: built.signature_removed,
                    safety_changed: built.before_signature !== built.after_signature,
                    download_ready: eligible,
                    verification_id: verificationId,
                    controller_operation: 'none',
                    next_step: eligible
                        ? 'Download the built ACD with l5x_download_project and its verification_id after per-call approval.'
                        : passed
                            ? 'Read the build log; the output is not eligible for download.'
                            : 'Read the build log; the source ACD was preserved and a failed output is not verified.',
                }, [], STUDIO_COVERAGE);
            },
        }),
        tool({
            name: 'l5x_studio_review_evidence',
            description: 'Before reporting Studio findings, verify exact program, routine and rung or ST line names with verbatim quotes. Does not verify interpretation or runtime behavior.',
            parameters: object({
                project_id: PROJECT_ID,
                citations: string('Citations to verify, one per line or as JSON. Example: "MainProgram/MainRoutine rung 4: XIC(Start)OTE(Run);"'),
            }, ['citations']),
            async run(args, exec) {
                const project = await session.require(optionalString(args, 'project_id'), exec);
                return success('Review evidence checked against the export.', verifyReviewEvidence(project, requiredString(args, 'citations')), [], STUDIO_COVERAGE);
            },
        }),
    ];
}
/**
 * Why an export belongs to a GuardLogix or Compact GuardLogix safety controller, most specific first.
 *
 * The element form (<SafetyTask>) is what older exports write; newer exports name the task and
 * program in an attribute and mark them with Class="Safety", which the element-only check missed.
 * Detection is diagnostic only: no policy refusal keys off it any more.
 */
export function safetyEvidence(xml) {
    const evidence = [];
    if (/<(SafetyTask|SafetyProgram)\b/u.test(xml))
        evidence.push('a SafetyTask or SafetyProgram element');
    if (/SafetySignature\s*=/iu.test(xml))
        evidence.push('a stored safety signature');
    if (/Class\s*=\s*"Safety"/u.test(xml))
        evidence.push('a program with Class="Safety"');
    if (/Type\s*=\s*"SAFETY"/iu.test(xml))
        evidence.push('a module typed SAFETY');
    if (/<SafetyNetworkNumber\b/u.test(xml))
        evidence.push('a SafetyNetworkNumber element');
    if (/SafetyNetwork(?:Number)?\s*=\s*"16#/iu.test(xml))
        evidence.push('safety network ports');
    // The attribute's presence says nothing: a GuardLogix export carries SafetyInfo even when
    // the safety portion is unused (SafetyLocked="false"). Only the value does.
    if (/SafetyLocked\s*=\s*"true"/iu.test(xml))
        evidence.push('a safety-locked controller');
    return evidence;
}
/** True when the export belongs to a GuardLogix or Compact GuardLogix safety controller. */
export function isSafetyProject(xml) {
    return safetyEvidence(xml).length > 0;
}
/**
 * Module Names that the Studio SDK importer refuses. A colon in a module Name
 * ("Local:1" as a label) aborted an import of a non-safety project with
 * XMLSrv_E_IMPORT_ABORTED_NO_CHANGES, and no l5x_run_checks rule saw it, so the
 * defect is named here before any build is spent.
 */
export function moduleNameDefects(xml) {
    const defects = [];
    const pattern = /<Module\b[^>]*?\bName\s*=\s*"([^"]*)"/gu;
    for (const match of xml.matchAll(pattern)) {
        const name = match[1];
        if (name !== undefined && !/^[A-Za-z_][A-Za-z0-9_]*$/u.test(name)) {
            defects.push(`Name="${name}"`);
        }
    }
    return [...new Set(defects)];
}
/**
 * Guidance for an import the SDK aborts without producing a change. The public symptom is
 * XMLSrv_E_IMPORT_ABORTED_NO_CHANGES; the observed causes are a safety controller, a signature
 * the importer will not recompute, a baseline that was never exported in-chat, a module
 * Name carrying characters the importer rejects (a colon was observed), and a controller name
 * the SDK still holds from an earlier import. The last one is the failure a caller cannot see:
 * the same file aborts again and again with no diagnostic, so when this chat already imported
 * that name the advice says so instead of listing causes in the abstract.
 *
 * @param text - Build output the abort is detected in.
 * @param context - Controller name of the export and whether this chat imported it before.
 * @returns The advice, or null when the text is not an abort.
 */
export function importAbortAdvice(text, context) {
    if (!/IMPORT_ABORTED_NO_CHANGES/iu.test(text))
        return null;
    const registration = context?.repeated === true
        ? ` This chat already opened a controller named ${context.controllerName ?? 'this controller'}, and the SDK keeps that registration: a second import of the same name aborts identically, whatever the file contains.`
        : '';
    return `The SDK importer aborted without changes (XMLSrv_E_IMPORT_ABORTED_NO_CHANGES).${registration} Observed causes: a safety controller; an L5X whose safety signature must be recomputed; a baseline that was not exported from an ACD in this chat; a module Name containing characters illegal in a Logix identifier (a colon was observed); and a controller name the SDK already holds. A retry cannot change it, so repair in this order: restart the Logix Designer SDK service (or close Studio) to clear a stale controller registration and retry once; check the module Names; then import the L5X in Studio 5000 and build there, or prove the change with l5x_run_checks plus a targeted read. Do not rename the controller to dodge a collision: the download review compares its name with the baseline's.`;
}

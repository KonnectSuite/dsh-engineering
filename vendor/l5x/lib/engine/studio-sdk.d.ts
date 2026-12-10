import { type ProjectSnapshot } from '../session.ts';
import type { LogicSample } from './observations.ts';
export interface SdkStatus {
    available: boolean;
    reason: string;
    sdk_service_status?: string;
    activation_service_status?: string;
    communication_services?: {
        readonly factorytalk_linx: string;
        readonly factorytalk_linx_02: string;
        readonly rslinx_classic: string;
    };
    live_communications_available?: boolean;
    sdk_root: string;
    client_package?: string;
    bridge_built: boolean;
    /** Minimum project revision the SDK can open. */
    open_supported_project_revisions: '31+';
    /** Minimum project revision whose Logix Designer engine supports Build. */
    build_supported_project_revisions: '37+';
    /** Highest installed Logix Designer release, which is the SDK release axis. */
    sdk_release: number | null;
    installed_studio_versions: readonly number[];
}
/**
 * Pick the installed Logix Designer SDK client package.
 *
 * The SDK release moves with Studio 5000: v36 shipped client 2.1.974 and v37 ships
 * 2.2.1109. Pinning one filename made the SDK report "Compatible SDK client package not
 * installed" on a newer, perfectly usable install. Choose the highest installed version
 * instead, and let NuGet resolve it from the SDK's own folder.
 *
 * @param files - File names in the SDK's dotnet folder.
 * @returns The nupkg file to reference, or undefined when none is installed.
 */
export declare function selectSdkClientPackage(files: readonly string[]): string | undefined;
export declare function parseSdkServiceState(output: string): string;
export declare function hasLiveCommunicationsService(states: readonly string[]): boolean;
export declare function sdkDiagnosticLines(output: string): string[];
export declare function studioSdkStatus(): Promise<SdkStatus>;
/** Export one existing ACD as a new full L5X; this never connects to a controller. */
export declare function exportAcdToL5x(acdPath: string, outputPath: string, signal?: AbortSignal): Promise<object>;
/**
 * What to do after one offline verification attempt.
 *
 * A failed build can come back with no diagnostic line at all — the Studio engine stops and
 * reports nothing — and telling a reader to "read diagnostics" when the list is empty is advice
 * that cannot be followed. The gates to check are stated instead.
 *
 * @param result - The observed outcome of the attempt.
 * @returns The next step, in the reader's terms.
 */
export declare function verifyNextStep(result: {
    readonly passed: boolean;
    readonly failureStage: string | null;
    readonly sdkError: string | null;
    readonly diagnosticCount: number;
    /** Last progress line the bridge printed, when there was one. */
    readonly reached?: string | null;
}): string;
export declare function verifyOfflineL5x(project: ProjectSnapshot, outputPath: string, signal?: AbortSignal, options?: {
    readonly probeBuild?: boolean;
}): Promise<object>;
/** Work only on a fresh ACD copy; this bridge command has no controller route. */
export declare function editOfflineAcd(acdPath: string, draft: ProjectSnapshot, program: string, routine: string, outputPath: string, exportPath: string, signal?: AbortSignal): Promise<{
    offline_build: string;
    source_acd_sha256: string;
    output_path: string | null;
    output_sha256: string | null;
    result_export_path: string | null;
    log: string;
    partial_output_path: string | null;
    failure_stage: string | null;
    import_errors: number | null;
}>;
export interface ModuleEditSdkResult {
    readonly output_path: string | null;
    readonly result_export_path: string | null;
    readonly before_signature: string | null;
    readonly after_signature: string | null;
    readonly signature_removed: boolean;
    readonly log: string;
    readonly failure_stage: string | null;
    readonly import_errors: number | null;
}
/**
 * Edit a module's description and channel text through the SDK's partial module import.
 *
 * This is deliberately separate from `editOfflineAcd`: a module is not a routine, the
 * import target is the module element, and the bridge needs the module name to report
 * which signature it found before and after the build.
 */
export declare function editModulesInAcd(acdPath: string, draft: ProjectSnapshot, moduleExportXml: string, moduleName: string, outputPath: string, exportPath: string, signal?: AbortSignal): Promise<ModuleEditSdkResult>;
export declare function readControllerMode(project: ProjectSnapshot, commPath: string, signal?: AbortSignal, snapshotPath?: string): Promise<object>;
/** Read the exported Controller attribute, never an instruction string or a guessed route. */
export declare function savedL5xCommPath(xml: string): string;
/** Inspect the path recorded in one project, without browsing drivers or going online. */
export declare function readProjectCommPath(inputPath: string, signal?: AbortSignal): Promise<object>;
export declare function rememberControllerRoute(ip: string, projectPath: string, route: string): Promise<void>;
export declare function inheritControllerRoute(sourcePath: string, targetPath: string): Promise<void>;
export declare function validateControllerIp(ip: string): string;
/** A saved Linx route is usable only when its final IP hop is the user's exact target. */
export declare function validateControllerRoute(ip: string, route: string): string;
/** Resolve a route from the named project and cache it only while that exact file hash is unchanged. */
export declare function resolveControllerRoute(ip: string, projectPath: string, signal?: AbortSignal): Promise<string>;
export type LiveScalarType = 'BOOL' | 'INT' | 'DINT' | 'REAL';
export interface LiveWatchTag {
    readonly name: string;
    readonly data_type: LiveScalarType;
}
/** Wire result from the bounded read-only SDK sampler. */
export interface LiveSamplingResult {
    snapshot_path: string;
    snapshot_sha256: string;
    communications_path: string;
    requested_interval_ms: number;
    sample_count: number;
    tags: readonly LiveWatchTag[];
    samples: LogicSample[];
    timing: {
        average_sweep_ms: number;
        max_sweep_ms: number;
        average_observed_interval_ms: number | null;
    };
    operation: 'read_only';
    note: string;
}
/** Validate SDK sample wire data, including identity, per-tag type, quality and timestamps.
 * @param text - JSON emitted by the owned bridge.
 * @param tags - exact requested watch list.
 * @returns a validated sweep.
 */
export declare function decodeLogicSample(text: string, tags: readonly LiveWatchTag[]): LogicSample;
export declare function validateLiveSampling(tags: readonly LiveWatchTag[], sampleCount: number, intervalMs: number): void;
/** Read repeated sweeps through one open SDK project. Actual sweep timing is returned; the requested interval is not guaranteed. */
export declare function sampleLiveTags(snapshotPath: string, commPath: string, tags: readonly LiveWatchTag[], sampleCount: number, intervalMs: number, signal?: AbortSignal): Promise<LiveSamplingResult>;
export declare function readLiveTag(snapshotPath: string, commPath: string, tag: string, dataType: LiveScalarType, signal?: AbortSignal): Promise<object>;
export declare function readLiveDint(snapshotPath: string, commPath: string, tag: string, signal?: AbortSignal): Promise<object>;
export declare function captureControllerSnapshot(commPath: string, outputPath: string, signal?: AbortSignal): Promise<object>;
export declare function controllerUploadPreflight(commPath: string, outputPath: string): Promise<string>;
export interface ControllerActionFile {
    path: string;
    sha256: string;
}
export declare function controllerActionPreflight(acdPath: string, commPath: string): Promise<ControllerActionFile>;
export declare function goOnline(acdPath: string, commPath: string, signal?: AbortSignal): Promise<object>;
export declare function readControllerModeForAction(file: ControllerActionFile, commPath: string, signal?: AbortSignal): Promise<string>;
export declare function changeControllerMode(file: ControllerActionFile, commPath: string, mode: string, expectedMode: string, signal?: AbortSignal): Promise<object>;
export declare function downloadProject(file: ControllerActionFile, commPath: string, signal?: AbortSignal): Promise<object>;

/**
 * What this host can honestly say about MotionWorks IEC.
 *
 * MotionWorks IEC is a Windows application and it is not installed everywhere.
 * The bundle must answer with a probe result — what was looked for and where —
 * rather than with a claimed pass. This module owns the known v3 release line,
 * the probe, the stubbable engine seam and the NOT_INSTALLED envelope.
 *
 * @module dsh-engineering-mwi/core/host
 */
import type { EngineResult } from './code-engine.ts';
import { type Success } from './result.ts';
/** The product this bundle drives. */
export declare const MWI_PRODUCT = "MotionWorks IEC 3 Pro";
/**
 * The published MotionWorks IEC v3 release line.
 *
 * The "1.19" that old notes recorded is the Ade/math-library version, not a
 * product release; no MotionWorks IEC release numbered 1.19 exists.
 */
export declare const MWI_KNOWN_VERSIONS: readonly ["3.0.3", "3.1.0", "3.2.0", "3.3.0", "3.4.0", "3.5.0", "3.6.0", "3.6.1", "3.7.0", "3.7.5"];
/** The most recent known v3 release. */
export declare const MWI_LATEST_KNOWN_VERSION = "3.7.5";
/** The known v3 line as one human-readable range. */
export declare const MWI_VERSION_LINE = "3.0.3\u20133.7.5";
/** One row of the known-version table. */
export interface MwiKnownVersion {
    /** Three-part product version. */
    readonly version: string;
    /** Release date when it is documented; null when it is not verified here. */
    readonly release: string | null;
    /** Where the row comes from. */
    readonly note: string;
}
/** The published v3 releases this bundle recognises, oldest first. */
export declare const MWI_VERSION_TABLE: readonly MwiKnownVersion[];
/** One parsed version string, keeping the four-part build when it was recorded. */
export interface MwiVersionInfo {
    /** Three-part product version. */
    readonly version: string;
    /** Fourth component of a four-part install version, when present. */
    readonly build: string | null;
    /** The version as recorded, three or four parts. */
    readonly display: string;
    /** Whether the three-part version is on the known v3 line. */
    readonly known: boolean;
}
/**
 * Parse a MotionWorks IEC version out of an About string, uninstall database row
 * or directory name.
 *
 * @param text - Text that may contain a three- or four-part version.
 * @returns The parsed version, or undefined when the text has none.
 */
export declare function normalizeMwiVersion(text: string): MwiVersionInfo | undefined;
/** Where a probe looked, and what it found there. */
export interface MwiProbeLocation {
    /** What kind of location this is. */
    readonly kind: 'platform' | 'directory' | 'file' | 'registry' | 'process' | 'help-tree' | 'env';
    /** The concrete path, key or variable that was inspected. */
    readonly where: string;
    /** Whether the probe found the installation there. */
    readonly found: boolean;
    /** Anything worth stating about that location. */
    readonly note?: string;
    /** Versions recorded at that location, when it reported any. */
    readonly versions?: readonly string[];
}
/** One uninstall-database row a probe can consume. */
export interface MwiUninstallEntry {
    /** DisplayName value. */
    readonly displayName: string;
    /** DisplayVersion value. */
    readonly displayVersion: string | null;
    /** InstallLocation value. */
    readonly installLocation: string | null;
}
/** Inputs a probe can vary; tests pass fakes instead of touching the host. */
export interface MwiProbeDeps {
    /** Defaults to `process.platform`. */
    readonly platform?: string;
    /** Defaults to `process.env`. */
    readonly env?: Readonly<Record<string, string | undefined>>;
    /** Defaults to `fs.existsSync`. */
    readonly exists?: (path: string) => boolean;
    /** Defaults to `fs.readdirSync`. */
    readonly readDir?: (path: string) => readonly string[];
    /** Defaults to a read-only `reg query` over the machine uninstall keys. */
    readonly uninstallRegistry?: () => readonly MwiUninstallEntry[];
    /** Defaults to reading the executable's file version resource via PowerShell. */
    readonly fileVersion?: (exePath: string) => string;
}
/** The honest host answer the tools and the envelope share. */
export interface MwiProbe {
    /** The host platform that was inspected. */
    readonly platform: string;
    /** Whether any MotionWorks IEC 3 installation was detected. */
    readonly installed: boolean;
    /** Normalised three-part versions detected, oldest first. */
    readonly versions: readonly string[];
    /** Versions exactly as recorded (three- or four-part). */
    readonly displays: readonly string[];
    /** The known v3 release line. */
    readonly known_versions: readonly string[];
    /** The most recent known release. */
    readonly latest_known: string;
    /** The known line as a range. */
    readonly version_line: string;
    /** Every location the probe inspected, with its result. */
    readonly looked_for: readonly MwiProbeLocation[];
    /** What to do when the installation is absent. */
    readonly fix: string;
    /** One sentence describing the detection result. */
    readonly detail: string;
    /** The first installation root that was found, when there was one. */
    readonly install_root?: string;
}
/** What the honest NOT_INSTALLED answer is asked about. */
export type MwiCapability = 'compile' | 'live' | 'profile';
/** The answer for one capability on a host without the IDE. */
export interface MwiCapabilityAnswer {
    /** Always false: this type is the not-runnable answer. */
    readonly runnable: false;
    /** The capability that was asked about. */
    readonly capability: MwiCapability;
    /** The machine-readable code. */
    readonly code: 'NOT_INSTALLED';
    /** One sentence naming the result and the probe. */
    readonly message: string;
    /** What to do to make it runnable elsewhere. */
    readonly fix: string;
    /** Every location the probe inspected. */
    readonly looked_for: readonly MwiProbeLocation[];
    /** Versions the probe detected (empty when nothing was found). */
    readonly installed_versions: readonly string[];
    /** The known v3 release line. */
    readonly known_versions: readonly string[];
}
/** The engine surface the reads use, injectable without Python. */
export interface EngineLike {
    /** Run one engine verb. */
    run(verb: string, request: Readonly<Record<string, unknown>>, timeoutMs?: number, signal?: AbortSignal): Promise<EngineResult>;
}
/** One stubbed engine verb. */
export type StubEngineHandler = (request: Readonly<Record<string, unknown>>) => EngineResult;
/**
 * Probe the host for a MotionWorks IEC installation.
 *
 * The probe never starts the IDE and never invents a result: it reports every
 * location it inspected, whether that location exists, and the versions found.
 *
 * @param deps - Fakes for tests; omitted, the real host is inspected once.
 * @returns The probe result.
 */
export declare function probeMwiHost(deps?: MwiProbeDeps): MwiProbe;
/** A probe fixture for tests and for injected adapters. */
export declare function mwiProbeStub(overrides?: Partial<MwiProbe>): MwiProbe;
/** The honest not-runnable answer for one capability. */
export declare class MwiHostAdapter {
    readonly probe: MwiProbe;
    /**
     * @param probe - Host probe result; defaults to the real probe.
     */
    constructor(probe?: MwiProbe);
    /**
     * Answer one capability from the probe.
     *
     * @param kind - Capability asked about.
     * @returns The answer, runnable only when the IDE was detected.
     */
    capability(kind: MwiCapability): MwiCapabilityAnswer;
    /**
     * The not-runnable success envelope, or undefined when the IDE was found.
     *
     * @param kind - Capability asked about.
     * @returns The honest envelope, or undefined on a host with the IDE.
     */
    notRunnable(kind: MwiCapability): Success<Record<string, unknown>> | undefined;
    /**
     * Refuse a capability with the shared NOT_INSTALLED error.
     *
     * @param kind - Capability asked about.
     */
    requireRunnable(kind: MwiCapability): void;
    /** The fix for one capability. */
    private fix;
}
/**
 * Build an engine stub tests can inject without Python.
 *
 * @param handlers - One response builder per engine verb.
 * @returns An engine that answers every verb.
 */
export declare function createStubEngine(handlers?: Readonly<Record<string, StubEngineHandler>>): EngineLike;
/** The Python engine behind the stubbed seam. */
export declare class MwiEngineHost {
    private readonly engine;
    readonly probe: MwiProbe;
    /**
     * @param engine - The engine surface; a stub in tests.
     * @param probe - The host probe result asked about.
     */
    constructor(engine: EngineLike, probe?: MwiProbe);
    /** Run one engine verb. */
    run(verb: string, request: Readonly<Record<string, unknown>>, timeoutMs?: number, signal?: AbortSignal): Promise<EngineResult>;
}

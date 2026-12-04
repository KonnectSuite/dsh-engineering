/**
 * The wire results the drawing pane consumes, and the reader for the cached
 * render-model artifact.
 *
 * `ecad/open` returns a short envelope plus a workspace-relative `modelPath`;
 * the full `EcadSheetModel` lives in the artifact the host wrote there, and the
 * pane reads it back through the same chunked, version-checked workspace reader
 * the ladder face uses. Keeping that read here makes it testable with a fake
 * byte source, and keeps the transport out of the React component.
 *
 * @module dsh-engineering-ecad/client/artifacts
 */
import type { EcadSheetModel, EcadTitleBlock } from '../engine/types.ts';
/** Bytes per read request. */
export declare const PREVIEW_CHUNK: number;
/** Largest artifact this pane will read. */
export declare const PREVIEW_LIMIT: number;
/** One layout summary returned by `ecad/open`. */
export interface EcadLayoutSummary {
    readonly id: string;
    readonly name: string;
    readonly kind: 'model' | 'paper';
    readonly entities: number;
}
/** How a drawing was converted before the sheet model was built. */
export interface EcadConversion {
    /**
     * The converter the host used, when it names one (for example `acadrust`).
     * The pane only prints it; it never decides fidelity from it.
     */
    readonly converter?: string;
    /** The converter's own version. */
    readonly version?: string;
    /** Warnings the converter reported; the pane shows the count and their text. */
    readonly warnings?: readonly string[] | number;
    /** Any other field the service adds; the pane ignores what it does not name. */
    readonly [key: string]: unknown;
}
/** The successful `ecad/open` envelope. */
export interface EcadOpenEnvelope {
    readonly path: string;
    /** Source format; absent means DXF, the format the first service release read. */
    readonly format?: string;
    /** Conversion provenance, present when the source was not read directly. */
    readonly converted?: EcadConversion;
    readonly sourceBytes?: number;
    readonly version: string;
    readonly dxfVersion: string;
    readonly units: number;
    readonly layouts: readonly EcadLayoutSummary[];
    readonly entities: number;
    readonly unsupported: number;
    readonly approximate: number;
    readonly truncated: boolean;
    readonly titleBlock?: EcadTitleBlock;
    /** Workspace-relative path of the cached render model. */
    readonly modelPath: string;
    /** False when the ECAD row has writes switched off. */
    readonly writes: boolean;
}
/** A failure envelope the panel can show as code/message/fix. */
export interface EcadFailure {
    readonly code: string;
    readonly message: string;
    readonly fix: string;
}
/** What the service reports about the DWG converter behind it. */
export interface EcadDwgState {
    readonly available: boolean;
    readonly kind?: string;
    readonly version?: string;
    readonly versions?: readonly string[];
}
/**
 * The `ecad/capabilities` report the pane reads before offering an edit.
 *
 * The host owns the write switch and the converter; the face only mirrors what
 * it reports and never guesses that an edit can be applied.
 */
export interface EcadCapabilities {
    readonly contractVersion?: number;
    readonly engine?: string;
    readonly writes: boolean;
    readonly dwg?: EcadDwgState;
    readonly profileSource?: string;
    readonly maxFileBytes?: number;
    readonly workspace?: string;
}
/** What one drawing open produced. */
export type EcadOpenResult = {
    readonly ok: true;
    readonly summary: EcadOpenEnvelope;
    readonly model: EcadSheetModel;
    /** The service's own capability report, when it answered; absent is not "writes off". */
    readonly capabilities?: EcadCapabilities;
} | {
    readonly ok: false;
    readonly error: EcadFailure;
};
/** Opens one drawing; implemented by the registration, injected into the body. */
export type EcadOpen = (address: string, signal: AbortSignal) => Promise<EcadOpenResult>;
/** One page of a chunked workspace read. */
export interface EcadBytePage {
    readonly data: Uint8Array;
    readonly eof: boolean;
    readonly version?: string;
    readonly bytes?: number;
}
/** The workspace reader the pane reads the artifact through. */
export type EcadReadBytes = (sessionId: string, path: string, options: {
    readonly range: {
        readonly offset: number;
        readonly length: number;
    };
}, signal: AbortSignal) => Promise<{
    readonly ok: true;
    readonly value: EcadBytePage;
} | {
    readonly ok: false;
    readonly error: {
        readonly message: string;
    };
}>;
/** The parsed render-model artifact. */
export interface EcadPreviewArtifact {
    readonly model: EcadSheetModel;
    readonly version?: string;
    readonly generatedAt?: string;
}
/**
 * The source format a sheet was read from.
 *
 * The first service release read DXF only and sent no `format`, so an absent
 * field means DXF; anything the service names is lower-cased for display and
 * compared without a second table in the face.
 * @param summary - the open envelope, when one exists.
 * @returns the format name, `dxf` when the envelope carries none.
 */
export declare function sourceFormatOf(summary: {
    readonly format?: string;
} | undefined): string;
/** The conversion provenance the pane prints, normalised from the wire. */
export interface EcadConversionSummary {
    readonly converter?: string;
    readonly version?: string;
    /** How many warnings the converter reported. */
    readonly warnings: number;
    /** The warning texts, when the service carries them. */
    readonly warningTexts: readonly string[];
}
/**
 * Read the conversion provenance of one open result.
 *
 * A DWG source is converted before the sheet model exists, and the service
 * states which converter did it and what it warned about. The pane shows that
 * provenance instead of claiming the conversion is faithful.
 * @param converted - the envelope's `converted` block, when present.
 * @returns the normalised provenance; `warnings: 0` when nothing was reported.
 */
export declare function conversionOf(converted: EcadConversion | undefined): EcadConversionSummary;
/**
 * A failure that carries the wire shape the panel displays.
 */
export declare class EcadArtifactError extends Error {
    /** Machine-readable failure class. */
    readonly code: string;
    /** What the reader should do. */
    readonly fix: string;
    /**
     * @param code - machine-readable failure class.
     * @param message - what went wrong.
     * @param fix - what the reader should do instead.
     */
    constructor(code: string, message: string, fix: string);
}
/**
 * Read one text file through the chunked workspace API.
 *
 * The read is refused rather than truncated when the source changes mid-read or
 * grows past {@link PREVIEW_LIMIT}, matching how the ladder face reads an L5X.
 *
 * @param read - the workspace file reader.
 * @param sessionId - session that owns the workspace.
 * @param path - workspace-relative path.
 * @param signal - cancellation.
 * @param chunk - bytes per request.
 * @returns the decoded text and the version the read settled on.
 */
export declare function readWorkspaceText(read: EcadReadBytes, sessionId: string, path: string, signal: AbortSignal, chunk?: number): Promise<{
    readonly text: string;
    readonly version?: string;
}>;
/**
 * Unwrap the Remote carrier's successful-result wrapper.
 *
 * A `ctx.remote.ecad.*` call resolves to `{ ok: true, value }` on success, where
 * `value` is the service's own envelope; a failed call resolves to
 * `{ ok: false, error }`. The pane works with the service envelope, so it must
 * unwrap the success wrapper — reading `modelPath` off the wrapper instead made
 * every live preview report an unreadable artifact. Failures and plain values
 * pass through unchanged, so a test double that returns the envelope directly
 * keeps working.
 * @param result - what the Remote method resolved to.
 * @returns the service envelope, or the input when it is not a success wrapper.
 */
export declare function unwrapRemoteValue(result: unknown): unknown;
/**
 * Parse the cached render-model artifact.
 * @param text - the artifact's JSON text.
 * @returns the model and its provenance.
 */
export declare function parsePreviewArtifact(text: string): EcadPreviewArtifact;
/**
 * Read and parse the cached render model.
 * @param read - the workspace file reader.
 * @param sessionId - session that owns the workspace.
 * @param path - workspace-relative artifact path.
 * @param signal - cancellation.
 * @returns the parsed artifact.
 */
export declare function readPreviewArtifact(read: EcadReadBytes, sessionId: string, path: string, signal: AbortSignal): Promise<EcadPreviewArtifact>;

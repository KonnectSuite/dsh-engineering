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
/** Bytes per read request. */
export const PREVIEW_CHUNK = 1024 * 1024;
/** Largest artifact this pane will read. */
export const PREVIEW_LIMIT = 64 * 1024 * 1024;
/**
 * The source format a sheet was read from.
 *
 * The first service release read DXF only and sent no `format`, so an absent
 * field means DXF; anything the service names is lower-cased for display and
 * compared without a second table in the face.
 * @param summary - the open envelope, when one exists.
 * @returns the format name, `dxf` when the envelope carries none.
 */
export function sourceFormatOf(summary) {
    const format = summary?.format;
    return typeof format === 'string' && format !== '' ? format.toLowerCase() : 'dxf';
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
export function conversionOf(converted) {
    const warnings = converted?.warnings;
    const warningTexts = Array.isArray(warnings) ? warnings.filter((warning) => typeof warning === 'string') : [];
    const count = typeof warnings === 'number' && Number.isFinite(warnings) ? Math.max(0, Math.trunc(warnings)) : warningTexts.length;
    return {
        ...(typeof converted?.converter === 'string' && converted.converter !== '' ? { converter: converted.converter } : {}),
        ...(typeof converted?.version === 'string' && converted.version !== '' ? { version: converted.version } : {}),
        warnings: count,
        warningTexts,
    };
}
/**
 * A failure that carries the wire shape the panel displays.
 */
export class EcadArtifactError extends Error {
    /** Machine-readable failure class. */
    code;
    /** What the reader should do. */
    fix;
    /**
     * @param code - machine-readable failure class.
     * @param message - what went wrong.
     * @param fix - what the reader should do instead.
     */
    constructor(code, message, fix) {
        super(message);
        this.name = 'EcadArtifactError';
        this.code = code;
        this.fix = fix;
    }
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
export async function readWorkspaceText(read, sessionId, path, signal, chunk = PREVIEW_CHUNK) {
    const chunks = [];
    let offset = 0;
    let version;
    let total = 0;
    while (true) {
        signal.throwIfAborted();
        const result = await read(sessionId, path, { range: { offset, length: chunk } }, signal);
        if (!result.ok)
            throw new EcadArtifactError('ECAD_PREVIEW_READ', result.error.message, 'Reload the drawing; the preview artifact could not be read.');
        const page = result.value;
        if (version !== undefined && page.version !== undefined && version !== page.version) {
            throw new EcadArtifactError('ECAD_PREVIEW_CHANGED', `"${path}" changed while the preview was being read`, 'Reload the drawing so the preview is rebuilt from the current source.');
        }
        version = page.version;
        total += page.data.length;
        if (total > PREVIEW_LIMIT || (page.bytes !== undefined && page.bytes > PREVIEW_LIMIT)) {
            throw new EcadArtifactError('ECAD_PREVIEW_TOO_LARGE', `"${path}" is larger than ${PREVIEW_LIMIT} bytes`, 'Open the drawing in the drawing tools instead; the pane will not read a preview this large.');
        }
        chunks.push(page.data);
        offset += page.data.length;
        if (page.eof)
            break;
        if (page.data.length === 0) {
            throw new EcadArtifactError('ECAD_PREVIEW_READ', `"${path}" returned an empty page before its end`, 'Reload the drawing; the preview artifact is incomplete.');
        }
    }
    const decoder = new TextDecoder('utf-8', { fatal: true });
    let text = '';
    for (const part of chunks)
        text += decoder.decode(part, { stream: true });
    text += decoder.decode();
    return { text, version };
}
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
export function unwrapRemoteValue(result) {
    if (result !== null && typeof result === 'object') {
        const wrapper = result;
        if (wrapper.ok === true && 'value' in wrapper)
            return wrapper.value;
    }
    return result;
}
/**
 * Parse the cached render-model artifact.
 * @param text - the artifact's JSON text.
 * @returns the model and its provenance.
 */
export function parsePreviewArtifact(text) {
    let parsed;
    try {
        parsed = JSON.parse(text);
    }
    catch {
        throw new EcadArtifactError('ECAD_PREVIEW_INVALID', 'the cached preview is not valid JSON', 'Reload the drawing so the host writes the preview again.');
    }
    const payload = parsed !== null && typeof parsed === 'object' ? parsed : undefined;
    const model = payload?.model;
    if (payload?.schema !== 1 || model === null || typeof model !== 'object') {
        throw new EcadArtifactError('ECAD_PREVIEW_INVALID', 'the cached preview is not a schema-1 sheet model', 'Reload the drawing so the host writes the preview again.');
    }
    const sheet = model;
    if (typeof sheet.path !== 'string' || !Array.isArray(sheet.layouts) || sheet.layouts.length === 0 || sheet.stats === undefined || !Array.isArray(sheet.layers)) {
        throw new EcadArtifactError('ECAD_PREVIEW_INVALID', 'the cached preview is missing the model fields the pane draws', 'Reload the drawing so the host writes the preview again.');
    }
    return {
        model: sheet,
        ...(typeof payload.version === 'string' ? { version: payload.version } : {}),
        ...(typeof payload.generatedAt === 'string' ? { generatedAt: payload.generatedAt } : {}),
    };
}
/**
 * Read and parse the cached render model.
 * @param read - the workspace file reader.
 * @param sessionId - session that owns the workspace.
 * @param path - workspace-relative artifact path.
 * @param signal - cancellation.
 * @returns the parsed artifact.
 */
export async function readPreviewArtifact(read, sessionId, path, signal) {
    const { text } = await readWorkspaceText(read, sessionId, path, signal);
    return parsePreviewArtifact(text);
}

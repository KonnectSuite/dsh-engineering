/**
 * The ECAD engine: a plain Node library over `@mlightcad/data-model`.
 *
 * Every entry point takes and returns JSON-shaped values (or DXF bytes), so the
 * same functions serve the bundle's tools, its `ecad` service and the tests.
 * The only class that crosses the boundary is the database handle inside an
 * {@link OpenedSheet}, which is what the edit path needs.
 *
 * There is no default export: a caller imports exactly what it uses.
 *
 * @module dsh-engineering-ecad/engine
 */
// Errors.
export { EcadError, isEcadError } from "./errors.js";
// Parsing.
export { DEFAULT_MAX_FILE_BYTES, fileStem, hasDxfEof, isDxfBytes, openSheet, sha256 } from "./parse.js";
// The render model.
export { buildSheetModel, DEFAULT_MAX_ENTITIES_PER_LAYOUT, DEFAULT_MAX_INSERT_DEPTH, entityBounds, unionBounds } from "./model.js";
// Title blocks and index sheets.
export { detectTitleBlock, extractInsertAttributes, fieldOfLabel, isOpenedSheet, pairTitleBlockValues, TITLE_BLOCK_FIELDS } from "./titleblock.js";
export { detectIndexSheet } from "./index-sheet.js";
// Profiles.
export { DEFAULT_DEVICE_TAG_PATTERN, DEFAULT_SHEET_REFERENCE_PATTERN, DEFAULT_WIRE_LABEL_PATTERN, defaultProfile, inferProfile, isEcadProfile, loadProfile, serializeProfile, validateProfile } from "./profile.js";
// Cross-reference, checks and diff.
export { crossReference } from "./crossref.js";
export { numericSuffix, profileFields, runChecks } from "./checks.js";
export { diffSheetModels } from "./diff.js";
// Rendering.
export { renderLayoutSvg, renderStackSvg } from "./render.js";
// Writing and write verification.
export { dxfBytes, verifyWritten, writeAndVerify } from "./dxf.js";
// Small helpers the panel and the tools share.
export { aciPaletteCss, aciToCss, aciToRgb, rgbToCss } from "./palette.js";
export { decodeDxfText, decodeMText, normalizeLabel, singleLine, textWidthEm } from "./text.js";

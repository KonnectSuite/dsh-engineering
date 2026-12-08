/**
 * Every tool the Electrical Designer row registers.
 *
 * @module dsh-engineering-electrical/tools
 */
import { annotateTool, blocksTool, drawTool, editTool, layersTool, layoutTool, measureTool, plotTool } from "./drawing.js";
import { deviceTool, harvestTool, placeTool, wireTool } from "./authoring.js";
import { moduleTool } from "./modules.js";
import { docsTool } from "./docs-tool.js";
import { profileTool } from "./profile-tool.js";
import { drawingsTool, projectTool } from "./projects.js";
import { captureTool, reportTool, verifyTool } from "./reporting.js";
import { statusTool } from "./status.js";
import { symbolsTool } from "./symbols.js";
/** The electrical group. */
export function electricalTools(config) {
    return [
        statusTool(config),
        profileTool(config),
        projectTool(config),
        drawingsTool(config),
        symbolsTool(config),
        placeTool(config),
        wireTool(config),
        deviceTool(config),
        reportTool(config),
        verifyTool(config),
        captureTool(config),
        harvestTool(config),
        moduleTool(config),
        docsTool(config),
    ];
}
/** The CAD group. */
export function cadTools(config) {
    return [
        drawTool(config),
        editTool(config),
        annotateTool(config),
        layersTool(config),
        blocksTool(config),
        layoutTool(config),
        plotTool(config),
        measureTool(config),
    ];
}
/** All twenty-two tools, in registration order. */
export function allTools(config, includeCad = true) {
    return [...electricalTools(config), ...(includeCad ? cadTools(config) : [])];
}
export { statusTool } from "./status.js";
export { profileTool } from "./profile-tool.js";
export { projectTool, drawingsTool } from "./projects.js";
export { symbolsTool } from "./symbols.js";
export { placeTool, wireTool, deviceTool, harvestTool } from "./authoring.js";
export { moduleTool } from "./modules.js";
export { reportTool, verifyTool, captureTool } from "./reporting.js";
export { docsTool } from "./docs-tool.js";
export { drawTool, editTool, annotateTool, layersTool, blocksTool, layoutTool, plotTool, measureTool } from "./drawing.js";

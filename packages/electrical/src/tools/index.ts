/**
 * Every tool the Electrical Designer row registers.
 *
 * @module dsh-engineering-electrical/tools
 */

import type { ToolDefinition } from '../core/tool.ts'
import { annotateTool, blocksTool, drawTool, editTool, layersTool, layoutTool, measureTool, plotTool } from './drawing.ts'
import { deviceTool, harvestTool, placeTool, wireTool } from './authoring.ts'
import { moduleTool } from './modules.ts'
import { docsTool } from './docs-tool.ts'
import { profileTool } from './profile-tool.ts'
import { drawingsTool, projectTool } from './projects.ts'
import { captureTool, reportTool, verifyTool } from './reporting.ts'
import { statusTool } from './status.ts'
import { symbolsTool } from './symbols.ts'
import type { RowConfig } from './support.ts'

/** The electrical group. */
export function electricalTools(config: RowConfig): ToolDefinition[] {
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
  ]
}

/** The CAD group. */
export function cadTools(config: RowConfig): ToolDefinition[] {
  return [
    drawTool(config),
    editTool(config),
    annotateTool(config),
    layersTool(config),
    blocksTool(config),
    layoutTool(config),
    plotTool(config),
    measureTool(config),
  ]
}

/** All twenty-two tools, in registration order. */
export function allTools(config: RowConfig, includeCad = true): ToolDefinition[] {
  return [...electricalTools(config), ...(includeCad ? cadTools(config) : [])]
}

export { statusTool } from './status.ts'
export { profileTool } from './profile-tool.ts'
export { projectTool, drawingsTool } from './projects.ts'
export { symbolsTool } from './symbols.ts'
export { placeTool, wireTool, deviceTool, harvestTool } from './authoring.ts'
export { moduleTool } from './modules.ts'
export { reportTool, verifyTool, captureTool } from './reporting.ts'
export { docsTool } from './docs-tool.ts'
export { drawTool, editTool, annotateTool, layersTool, blocksTool, layoutTool, plotTool, measureTool } from './drawing.ts'
export type { RowConfig } from './support.ts'
/**
 * The reference cluster: find logic, follow a symbol, resolve an address, map
 * one tag's element usage.
 *
 * The old surface answered "where is this used" with five tools. This module
 * answers it with three names that state their intent - `l5x_find_references`,
 * `l5x_trace_dependencies`, `l5x_resolve_tag` - plus `l5x_usage_map` for element/bit
 * allocation, and `l5x_search_logic` for text that is not a symbol.
 *
 * @module dsh-engineering-l5x/tools/references
 */
import type { ToolDefinition } from '../core/tool.ts';
import type { ProjectSession } from '../session.ts';
/**
 * The reference tools, bound to one chat's project store.
 *
 * @param session - Project handles for the calling chat.
 * @returns Tool definitions in registration order.
 */
export declare function referenceTools(session: ProjectSession): readonly ToolDefinition[];

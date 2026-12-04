/**
 * Tools that reach the installed ME engine.
 *
 * These are the only entry points that talk to Studio's world: listing the
 * applications it knows and exporting one to a folder. Both are read-only with
 * respect to the project.
 *
 * @module dsh-engineering-ftview/vendor-tools
 */
import { type FsService, type ToolDefinition } from './core.ts';
import type { ViewSession } from './session.ts';
/**
 * The vendor tools.
 *
 * @param fs - Filesystem provider used to resolve the destination folder.
 * @param session - When supplied, a fresh export is opened for authoring in the same call,
 *   because the next step is always to look at what was exported.
 * @returns Tool definitions.
 */
export declare function vendorTools(fs: FsService, session?: ViewSession): readonly ToolDefinition[];

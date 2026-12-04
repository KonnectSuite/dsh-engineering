/**
 * The read row: the saved project model, code, help and review evidence.
 *
 * Reads describe the saved project. Anything that needs the loaded IDE instance
 * belongs to the session or verify rows and says so in its own coverage.
 *
 * @module dsh-engineering-mwi/tools/read
 */
import { type ToolDefinition } from '../core/tool.ts';
import { type ReadService } from '../read/service.ts';
/** How the tools reach the read service; injectable for tests. */
export type ReadFactory = (workspace: string) => ReadService;
/**
 * The read tools.
 *
 * @param readsOf - Read service factory; defaults to the cached workspace runtime.
 * @returns Tool definitions in registration order.
 */
export declare function readTools(readsOf?: ReadFactory): readonly ToolDefinition[];

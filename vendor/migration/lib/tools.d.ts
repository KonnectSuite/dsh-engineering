/**
 * The migration tools: assess a legacy export, lint the `.L5K` a wizard
 * produced, compare it with the migrated project, resolve what the conversion
 * could not translate, and write the report a person signs off from.
 *
 * They are deliberately thin readers. Only `migration_report` writes, and it
 * writes the report alone — never the project. Nothing here contacts a
 * controller, and nothing claims a migration is correct: the tools describe what
 * the files say, so the engineer decides with evidence in hand.
 *
 * @module dsh-engineering-migration/tools
 */
import { type FsService, type SandboxPolicyResolver, type ToolDefinition } from './core/tool.ts';
/**
 * Build the migration tools.
 *
 * @param fs - The filesystem provider the composition supplies.
 * @returns The two tool definitions, in registration order.
 */
export declare function migrationTools(fs: FsService, policy?: SandboxPolicyResolver): readonly ToolDefinition[];

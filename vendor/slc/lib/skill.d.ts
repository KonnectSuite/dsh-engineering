/**
 * The `rslogix-500` skill: the packaged procedure for reading an RSLogix 500
 * project, plus the boundary the host relies on (read-only, offline, no vendor
 * application writes).
 *
 * @module dsh-engineering-slc/skill
 */
import type { PluginContext } from './core/tool.ts';
/** The skill identity the host registers. */
export declare const SKILL: {
    readonly name: "rslogix-500";
    readonly description: "Read an RSLogix 500 (SLC 500 and MicroLogix) project: open a text export, read ladder in neutral text, census the I/O footprint, read the documentation exports, name the processor and status words. Read-only and offline; never edits a project.";
    readonly whenToUse: "Use when the operator names an RSLogix 500 project, a .SLC or .RSS project, or a .EAS/.ERP/.EIC/.ESG documentation export, or asks about SLC 500 instructions, addressing, data files, I/O slots, processor status or legacy-project conversion.";
};
/** Register the skill when the host exposes a skills service. */
export declare function apply(ctx: PluginContext): Promise<void>;

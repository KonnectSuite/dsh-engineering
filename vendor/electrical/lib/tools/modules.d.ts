/**
 * `ecad_module`: the module builder surface added in plugin 0.11.0.
 *
 * A module is one device record over a run of positions. The plugin owns the
 * class data and the one-tag/one-undo rules; this tool only composes the
 * command, proves the feature against the live manifest, and reads the
 * placement sentence back instead of assuming the write landed.
 *
 * @module dsh-engineering-electrical/tools/modules
 */
import { type ToolDefinition } from '../core/tool.ts';
import { type RowConfig } from './support.ts';
/** One class line from `ECAD_MODULE`. */
export interface ModuleClass {
    readonly id: string;
    readonly detail: string;
}
/** Parse the library listing. */
export declare function parseModuleClasses(text: string): {
    classes: ModuleClass[];
    count?: number;
};
/** The placement sentence, when the plugin wrote one. */
export interface PlacementLine {
    readonly id?: string;
    readonly at?: string;
    readonly sheet?: string;
    readonly positions?: string;
    readonly tag?: string;
    readonly elements?: number;
    readonly undo?: number;
    readonly allocatedTo?: string;
}
/** Parse `MODULE place …` and its allocation line. */
export declare function parsePlacement(text: string): PlacementLine;
/** Build the module tool. */
export declare function moduleTool(config: RowConfig): ToolDefinition;

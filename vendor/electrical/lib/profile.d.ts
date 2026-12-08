/**
 * House-convention inference from an existing drawing set (DXF).
 *
 * The plugin's own `profile` work is a reader: it learns the layer scheme, tag
 * and wire-number shapes, and the title-block labels an office already uses, so
 * the designer follows the set instead of imposing a default. This module reads
 * the ASCII DXF interchange form (what the editor and most exporters write)
 * and reports each convention with the evidence and a confidence.
 *
 * A DWG is deliberately refused: its object stream is not a documented text
 * format, and guessing from bytes would be worse than asking for a DXF.
 *
 * @module dsh-engineering-electrical/profile
 */
/** One layer the drawing carries. */
export interface ProfileLayer {
    readonly name: string;
    readonly color?: number;
    readonly linetype?: string;
}
/** The inferred conventions. */
export interface InferredConventions {
    readonly tags: {
        pattern: string;
        examples: string[];
        confidence: number;
    };
    readonly wires: {
        pattern: string;
        examples: string[];
        confidence: number;
    };
    readonly layers: {
        wire: string | null;
        device: string | null;
        tag: string | null;
        note: string | null;
        border: string | null;
        confidence: number;
    };
    readonly titleBlock: {
        labels: Record<string, string>;
        confidence: number;
    };
}
/** What the profile reports. */
export interface ProfileReport {
    readonly path: string;
    readonly layers: readonly ProfileLayer[];
    readonly blocks: readonly string[];
    readonly texts: readonly string[];
    readonly units?: number;
    readonly conventions: InferredConventions;
    readonly warnings: readonly string[];
}
/** Read a DXF text file. */
export declare function readDxf(path: string): Promise<{
    text: string;
    displayPath: string;
}>;
/** The entities the profile needs. */
interface Drawn {
    layers: Map<string, ProfileLayer>;
    blocks: Set<string>;
    texts: string[];
    inserts: string[];
    units?: number;
}
/** Walk the pair stream for the table, block and entity records of interest. */
declare function scan(text: string): Drawn;
/** Infer the conventions from one drawing. */
export declare function inferProfile(path: string, drawn: ReturnType<typeof scan>): ProfileReport;
/** Read and profile one DXF. */
export declare function profileDrawing(path: string): Promise<ProfileReport>;
export {};

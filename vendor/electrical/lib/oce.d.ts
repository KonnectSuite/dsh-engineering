/**
 * The OpenCadElectrical command vocabulary: builders that keep the plugin's
 * one-token field rules, and parsers that turn its log lines into rows.
 *
 * The plugin's contract is prose plus `KEY=VALUE` lines. Builders sanitise only
 * what the plugin itself sanitises (`|` in a tag or description becomes `/`),
 * and every parser keeps the raw text beside the parsed rows so an unexpected
 * line is visible instead of silently dropped.
 *
 * @module dsh-engineering-electrical/oce
 */
/** One placed device request. */
export interface DevicePlacement {
    readonly family: string;
    readonly symbol: string;
    readonly tag: string;
    readonly description?: string;
    readonly x: number;
    readonly y: number;
}
/** A wire segment. */
export interface WireSegment {
    readonly x1: number;
    readonly y1: number;
    readonly x2: number;
    readonly y2: number;
    readonly tag?: string;
}
/** Build the single-write-path placement line. */
export declare function atCommand(placement: DevicePlacement, force?: boolean): string;
/** Build the terminal line. */
export declare function terminalAt(x: number, y: number): string;
/** Build a wire segment; `tag` empty lets the plugin auto-number. */
export declare function wireDraw(segment: WireSegment): string;
/** Number the nearest line at a point. */
export declare function wireNearest(tag: string, x: number, y: number): string;
/** Place a wire-number point (the spaced form the plugin documents). */
export declare function wireTag(tag: string, x: number, y: number): string;
/** Record one declared rating. */
export declare function rate(tag: string, key: string, value: string): string;
/** Draw an association between two declared terminals. */
export declare function associate(tagA: string, terminalA: string, tagB: string, terminalB: string): string;
/** Re-aim every association line. */
export declare const RECOMPUTE = "ECAD_RECOMPUTE";
/** Edit a device's tag/description through the pick dispatch step. */
export declare function edit(tag: string, x: number, y: number, kind?: 'TAG' | 'DESC' | 'BOTH', nextTag?: string, nextDescription?: string): string;
/** The project verbs the plugin accepts. */
export type ProjectVerb = 'NEW' | 'ADD' | 'SYNC' | 'TOC' | 'BOM' | 'SHEETBOM' | 'XREF' | 'REFONLY' | 'SNAP' | 'COMMIT' | 'DRIFT';
/** Build one project command. */
export declare function projectCommand(path: string, verb: ProjectVerb, args?: readonly (string | number)[]): string;
/** Place a stored circuit at a point. */
export declare function circuitPlace(id: string, x: number, y: number): string;
/** Capture a region as a stored circuit. */
export declare function circuitSave(name: string, region: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
}): string;
/** Harvest a symbol from a drawing region. */
export declare function harvestCommand(harvest: {
    name: string;
    family: string;
    kind: string;
    region: {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
    };
    mode: string;
    ratings?: string;
    terminals?: string;
    destination?: string;
}): string;
/** The report kinds. */
export type ReportKind = 'DEVICE' | 'TERMINAL' | 'WIRE' | 'ALL';
/** Build a report command. */
export declare function reportCommand(kind: ReportKind): string;
/** Format a coordinate the way the plugin parses it. */
export declare function formatNumber(value: number): string;
/** One parsed plugin line. */
export interface ParsedLine {
    readonly raw: string;
    readonly kind: string;
    readonly fields: Readonly<Record<string, string>>;
}
/** Parse `key=value` pairs from one line, keeping the first token as the kind. */
export declare function parseLine(line: string): ParsedLine;
/** Parse every non-empty line, with the lines that carry no `=` kept raw. */
export declare function parseLines(text: string): ParsedLine[];
/** What `ECAD_ABOUT` said. */
export interface AboutReport {
    readonly version?: string;
    readonly pluginId?: string;
    readonly symbols?: {
        loaded: number;
        builtin: number;
        manifests: number;
        errors: number;
    };
    readonly lines: readonly string[];
}
/** Read the About block. */
export declare function parseAbout(text: string): AboutReport;
/** What `ECAD_SYMS` said. */
export interface SymbolsReport {
    readonly loaded: number;
    readonly builtin: number;
    readonly manifests: number;
    readonly errors: number;
    readonly lines: readonly string[];
}
/** Read the symbol summary line. */
export declare function parseSymbols(text: string): SymbolsReport;
/** One stored circuit. */
export interface CircuitRow {
    readonly id: string;
    readonly name?: string;
    readonly devices?: number;
    readonly wires?: number;
    readonly entities?: number;
    readonly raw: string;
}
/** Read the circuit list, tolerating both `CIRCUIT id ...` and key=value lines. */
export declare function parseCircuits(text: string): CircuitRow[];
/** One report row: the first token is the record class. */
export interface ReportRow {
    readonly record: string;
    readonly fields: Readonly<Record<string, string>>;
    readonly raw: string;
}
/** Parse report lines, skipping the plugin's prose headings. */
export declare function parseReport(text: string): {
    rows: ReportRow[];
    totals: Record<string, number>;
    lines: string[];
};
/** One allocation line emitted when a stored circuit re-tags a device. */
export interface Allocation {
    readonly record?: string;
    readonly old: string;
    readonly next: string;
    readonly raw: string;
}
/** Read `alloc record=... old=... new=...` lines. */
export declare function parseAllocations(text: string): Allocation[];
/** Read the association recompute summary. */
export declare function parseRecompute(text: string): {
    seen?: number;
    moved?: number;
    same?: number;
    lines: string[];
};
/** Parse one `ECAD_PROJ` table into rows; the shape differs by verb, so the raw
 * lines travel beside a best-effort field map. */
export declare function parseProjectTable(text: string): {
    rows: ParsedLine[];
    lines: string[];
};

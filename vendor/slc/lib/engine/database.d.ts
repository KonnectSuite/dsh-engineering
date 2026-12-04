/**
 * Reader for the RSLogix 500 documentation exports (`.EAS`, `.ERP`, `.EIC`,
 * `.ESG`, `.CSV`).
 *
 * The documentation export is the highest-fidelity offline path we have: it is
 * machine-readable, it survives without an installed RSLogix 500, and it is not
 * the `.SLC` project text (which truncates symbols to 15 characters). The field
 * order is documented in the authored corpus, so a header row is accepted when
 * it names the address; a headerless export is accepted only when the first
 * cell of the first row already looks like an address.
 *
 * @module dsh-engineering-slc/engine/database
 */
/** One documentation row. */
export interface DatabaseRow {
    address: string;
    symbol: string;
    description: string;
    scope: string;
    raw: string[];
}
/** The parsed documentation export. */
export interface DatabaseExport {
    path: string;
    format: 'csv' | 'tab' | 'pipe';
    /** How the columns were recognised: a header row or one of the vendor layouts. */
    layout: 'header' | 'eas' | 'erp' | 'headerless';
    header: string[];
    rows: DatabaseRow[];
    warnings: string[];
}
/** The failure a documentation export reports. */
export declare class SlcDatabaseError extends Error {
    readonly code: string;
    readonly fix: string;
    constructor(code: string, message: string, fix: string);
}
/** Parse one documentation export; an unrecognised format is a typed failure. */
export declare function parseDatabaseExport(text: string, path: string): DatabaseExport;
/** The format name the answer reports. */
export declare function databaseFormatName(format: DatabaseExport['format']): string;

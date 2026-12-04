/**
 * Validate display XML against the installed FactoryTalk View schema.
 *
 * The vendor ships `Gfx-ME*.xsd` with Studio. Rather than re-implement an XSD
 * engine, this module asks .NET (through PowerShell) to validate in process,
 * which is exact and needs no third-party package. When the schema or the host
 * is unavailable the caller gets a clear `schema_unavailable` result instead of
 * a silent pass.
 *
 * @module dsh-engineering-ftview/schema
 */
import { type Coverage } from './core.ts';
import { type SchemaModel, type SchemaSnapshot } from './xsd.ts';
/** One file's validation outcome. */
export interface SchemaFinding {
    /** File or display name the finding belongs to. */
    readonly file: string;
    /** Schema message, already rendered by .NET. */
    readonly message: string;
    /** True when the schema rejected the document. */
    readonly error: boolean;
}
/** One validation run. */
export interface SchemaValidation {
    /** Schema file used, or the reason validation could not run. */
    readonly schema?: string;
    /** Findings across every document. */
    readonly findings: readonly SchemaFinding[];
    /** True when validation actually ran. */
    readonly ran: boolean;
    /** Why it could not run, when it did not. */
    readonly unavailable?: string;
}
/** Coverage note shared by every schema-dependent operation. */
export declare const SCHEMA_COVERAGE: Coverage;
/** The schema directory, or undefined when Studio is not installed here. */
export declare function schemaDirectory(): string | undefined;
/** Every installed schema version, newest last. */
export declare function schemaVersions(): readonly string[];
/** The declared schema of one display, from `xsi:noNamespaceSchemaLocation`. */
export declare function declaredSchema(xml: string): string | undefined;
/**
 * Pick the schema file for one document.
 *
 * A display names its schema; if that file is not installed, the newest
 * installed schema is used and the caller is told which one ran.
 *
 * @param xml - Display XML, used only for its declared schema.
 * @returns Absolute schema path and its file name, or undefined.
 */
export declare function schemaFor(xml: string): {
    path: string;
    name: string;
} | undefined;
/** The vocabulary a draft is written against, and where it came from. */
export interface Vocabulary {
    /** The resolved model: element types, their attributes and their children. */
    readonly model: SchemaModel;
    /** `installed` when it came from this host's Studio, `bundled` otherwise. */
    readonly source: 'installed' | 'bundled';
    /** The schema file name the vocabulary came from. */
    readonly schema: string;
}
/**
 * The model of one installed schema, newest when no version is named.
 *
 * @param version - ME major version, e.g. 16. Omit for the newest installed.
 * @returns The resolved model, or undefined when no matching schema is installed.
 */
export declare function installedSchema(version?: number): SchemaModel | undefined;
/**
 * The snapshot committed with the bundle, used when no Studio schema is here.
 *
 * @returns The snapshot, or undefined when it is missing or unreadable.
 */
export declare function bundledSchema(): SchemaSnapshot | undefined;
/**
 * The vocabulary to draft against: this host's schema when Studio is installed,
 * the bundled snapshot otherwise. Reads and drafts work without Studio, so the
 * fallback is not an error — but the caller is told which one answered.
 *
 * @param version - ME major version to prefer, usually the export's own. When
 * that version is not installed the newest installed schema answers, because
 * the vendor software on this host is the authority for what it will accept.
 * @returns The model and its source.
 * @throws EngineeringError when neither the host nor the bundle can answer.
 */
export declare function vocabulary(version?: number): Vocabulary;
/**
 * The ME major version a new display should declare, as the export writes it.
 *
 * The hard-coded `17` this module once defaulted to is a defect: Studio's Add
 * Component Tool resolves the schema name against the schemas its own release
 * installed, so a display tagged for a release the host never installed imports
 * as an empty display. The answer is the newest schema this machine can see,
 * falling back to the bundled snapshot's version when no Studio is installed.
 *
 * @returns The major version as a decimal string, e.g. "16".
 */
export declare function defaultSchemaVersion(): string;
/** The newest ME major version this host can draft against, when one is installed. */
export declare function installedSchemaVersion(): number | undefined;
/** The bytes of one file, hashed for the snapshot's provenance. */
export declare function sha256(text: string): string;
/** One item handed to the validator. */
export interface SchemaDocument {
    /** Name reported in findings. */
    readonly file: string;
    /** Display XML. */
    readonly xml: string;
}
/**
 * Validate one batch of display documents against the installed schema.
 *
 * @param documents - Documents to check; an empty list runs nothing.
 * @param executable - PowerShell to use; defaults to `powershell.exe`.
 * @returns Findings, whether validation ran, and the schema used.
 */
export declare function validateSchema(documents: readonly SchemaDocument[], executable?: string): Promise<SchemaValidation>;

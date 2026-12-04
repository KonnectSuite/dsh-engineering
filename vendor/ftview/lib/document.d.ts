import type { Application } from './model.ts';
/**
 * Documentation bundle for one opened export: a readable overview plus three
 * spreadsheets (displays, HMI tags, bindings) that a panel builder or a
 * reviewer can hand to someone who has never opened Studio.
 *
 * Pure text generation: the tool decides where the files go, so this module
 * stays testable without a filesystem.
 */
export interface DocumentCounts {
    readonly displays: number;
    readonly tags: number;
    readonly bindings: number;
    readonly missing: number;
    readonly unverified: number;
    readonly navigation: number;
}
export interface DocumentBundle {
    readonly overview: string;
    readonly displays: string;
    readonly tags: string;
    readonly bindings: string;
    readonly counts: DocumentCounts;
}
/**
 * The tag an expression reads, without the program scope, member or bit:
 * `{[Cutter]Alarm_Word.0}` becomes `Alarm_Word`, `Motor_Run` stays as it is.
 * Returns undefined when the expression names nothing (a literal).
 */
export declare function expressionTag(expression: string): string | undefined;
/** Every binding in the application, one row per connection. */
export declare function bindingsOf(application: Application): {
    rows: {
        display: string;
        object: string;
        connection: string;
        expression: string;
        tag: string;
        status: string;
    }[];
};
/** Every screen-to-screen jump this application declares. */
export declare function navigationOf(application: Application): {
    rows: {
        from: string;
        object: string;
        target: string;
    }[];
};
/** Build the four files of a documentation bundle. */
export declare function documentApplication(application: Application): DocumentBundle;

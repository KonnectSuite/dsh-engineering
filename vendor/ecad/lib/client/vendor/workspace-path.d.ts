/**
 * The `dsh-resource://file/…` address grammar, kept here because the viewer
 * face is bundled on its own.
 *
 * The AryaCode client build inlines `@deepseek-ai/dsh-util-workspace-path` into
 * every client package that uses it; this repository has no harness packages, so
 * the two functions the face needs are maintained as a copy and wired in by
 * `scripts/build-viewer-face.mjs`. Keep them byte-compatible with the upstream
 * module: the address a viewer receives is built by the shell with these exact
 * rules, and a divergence shows up as a preview that cannot open its own file.
 * @module
 */
/** The parts of a `dsh-resource://file/…` address. */
export type FileAddress = {
    readonly scope: 'session' | 'absolute';
    readonly sessionId?: string;
    readonly path: string;
};
/** Build the address of a file read through one Session. */
export declare function sessionFileAddress(sessionId: string, path: string): string;
/** Read a file address back into its parts without resolving `.` or `..`. */
export declare function parseFileAddress(address: string): FileAddress | undefined;
/** Whether a path uses a Windows drive or UNC prefix. */
export declare function isWindowsStylePath(value: string): boolean;
/** Whether a path is absolute in either spelling the Host accepts. */
export declare function isAbsoluteWorkspacePath(path: string): boolean;
/** The address for a path as a caller holds it. */
export declare function fileAddressFor(sessionId: string, cwd: string | undefined, path: string): string;

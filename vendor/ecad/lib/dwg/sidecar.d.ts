/**
 * The native fallback transport: `packages/ecad/bin/dsh-ecad-dwg[.exe]`.
 *
 * Built from the same Rust source as the wasm module (`src/bin/sidecar.rs`),
 * used when a host cannot instantiate the wasm asset. The ABI is byte-in/byte-
 * out like the wasm one; only the plumbing differs, because a process needs
 * files.
 *
 * Every call gets its own `mkdtemp` directory under `os.tmpdir()`, so two
 * concurrent conversions never share a path, and the directory is removed in a
 * `finally` whether the conversion succeeded, failed or timed out.
 *
 * @module dsh-engineering-ecad/dwg/sidecar
 */
import type { DwgBackend } from './backend.ts';
/** True when the native binary is installed and executable-sized. */
export declare function sidecarPresent(): boolean;
/**
 * Load the sidecar backend, or `null` when the binary is not installed.
 *
 * Checks the file before spawning anything, so a package without the native
 * build answers "unavailable" without starting a process.
 */
export declare function loadSidecarBackend(): Promise<DwgBackend | null>;

/**
 * The wasm transport: `packages/ecad/assets/acadrust.wasm` instantiated by hand.
 *
 * ## Why no wasm-bindgen
 *
 * The module is a plain `cdylib` for `wasm32-unknown-unknown` with a raw C ABI
 * (see `packages/ecad/rust/src/lib.rs`). Its only import is
 * `env.ecad_host_now_millis`, which acadrust uses for elapsed-time diagnostics.
 * That means the loader is `new WebAssembly.Instance` plus an alloc/copy/free
 * dance — no generated glue, no `wasm-bindgen` in the dependency graph, and no
 * toolchain step between `cargo build` and the committed asset.
 *
 * ## State
 *
 * One compiled module is kept for the process. One instance serves a small
 * bounded batch of conversions, then a fresh instance replaces it: the Rust
 * allocator inside `acadrust` retains memory across calls, and a long-lived
 * instance eventually aborted with `memory access out of bounds`. Four
 * conversions per instance keeps that growth bounded without creating an
 * instance per call (which made sustained conversion work allocate many wasm
 * memories faster than the JavaScript heap collected them).
 *
 * A trap (acadrust aborts a malformed input rather than unwinding) drops the
 * instance, so the next call starts clean.
 *
 * @module dsh-engineering-ecad/dwg/wasm
 */
import type { DwgBackend } from './backend.ts';
/** Where the build script writes the module. */
export declare const WASM_ASSET_URL: import("url").URL;
/** True when the committed asset exists and is not empty. */
export declare function wasmAssetPresent(): boolean;
/**
 * Load the wasm backend, or `null` when the asset is not installed.
 *
 * Reads, compiles and probes the module but converts nothing. Throws when the
 * asset exists and cannot be used: a corrupt or ABI-mismatched module is a
 * packaging defect, not a reason to silently fall back to another transport.
 */
export declare function loadWasmBackend(): Promise<DwgBackend | null>;

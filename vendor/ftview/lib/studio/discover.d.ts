/**
 * Bounded discovery of FactoryTalk View Studio ME tooling.
 *
 * Reads directories through the filesystem provider, never executes anything.
 * A missing install is reported as such; absence of a utility is not an error,
 * because the manual Studio workflow does not need it.
 *
 * @module dsh-engineering-ftview/studio/discover
 */
import type { FsService } from '../core.ts';
/** One executable the discovery found. */
export interface DiscoveredUtility {
    readonly path: string;
    readonly bytes: number;
    readonly sha256: string;
}
/** What the discovery found. */
export interface StudioDiscovery {
    readonly searched: readonly string[];
    readonly products: readonly string[];
    readonly schemas: readonly string[];
    readonly utilities: readonly DiscoveredUtility[];
    readonly help: readonly string[];
    readonly truncated: boolean;
}
/** Known install roots for FactoryTalk View on Windows. */
export declare const DEFAULT_SEARCH_ROOTS: readonly string[];
/**
 * Discover View Studio tooling under the configured roots.
 *
 * @param fs - Filesystem provider.
 * @param roots - Absolute roots to search.
 * @param signal - Cancellation.
 * @returns What was found, plus the roots that were searched.
 */
export declare function discoverStudio(fs: FsService, roots: readonly string[], signal: AbortSignal | undefined): Promise<StudioDiscovery>;

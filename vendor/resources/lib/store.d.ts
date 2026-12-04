/**
 * Chat-scoped storage for house-style profiles.
 *
 * A profile is produced by a product tool call and consumed by a generation tool
 * later in the same conversation, so it lives in memory under a short handle. It
 * is rebuilt from the project whenever the agent asks again; nothing is written
 * to disk.
 *
 * @module dsh-engineering-resources/store
 */
import type { StyleProfile } from './profile.ts';
/**
 * Remember one profile under its handle.
 *
 * @param id - Handle from `profileId`.
 * @param profile - The validated profile.
 */
export declare function rememberProfile(id: string, profile: StyleProfile): void;
/** The profile for one handle, when it is still in memory. */
export declare function getProfile(id: string): StyleProfile | undefined;
/** Drop every profile; tests use this between cases. */
export declare function clearProfiles(): void;

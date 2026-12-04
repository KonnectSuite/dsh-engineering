/** Capability guidance separates offline analysis, SDK builds and live diagnostics. */
import type { SdkStatus } from './studio-sdk.ts';
import type { ProjectSnapshot } from '../session.ts';
/** Resolve an installed SDK report against the selected export revision.
 * @param sdk - local dependency observations, without controller contact.
 * @param project - optional selected export.
 * @returns capability availability and concrete workflow steps.
 */
export declare function engineeringCapabilities(sdk: SdkStatus, project?: ProjectSnapshot): object;

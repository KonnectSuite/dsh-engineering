/**
 * Design checks for a FactoryTalk View export.
 *
 * These are the rules from the `view` domain of the engineering corpus that can
 * be decided from the export alone: touch-target size (`VIEW-HPM-02`), a control
 * with no caption (`VIEW-HPM-01`), contrast of text on its own background
 * (`VIEW-COLOR-01`) and displays nothing navigates to (`VIEW-NAV-01`). Every
 * finding names the rule it comes from so a review can cite the page.
 *
 * @module dsh-engineering-ftview/design
 */
import type { Finding } from './checks.ts';
import type { Application } from './model.ts';
/** Contrast ratio between two colours. */
export declare function contrastRatio(foreground: string, background: string): number;
export declare function designFindings(app: Application): Finding[];

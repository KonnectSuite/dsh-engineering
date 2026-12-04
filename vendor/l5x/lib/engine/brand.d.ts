/**
 * The AryaCode brand, as a generated document uses it.
 *
 * The tokens come from the production brand kit (`tools/brand.mjs` there is the
 * single source of truth): ink `#0F141B`, the blue `#2B6CFF`, the cyan `#00E0D2`
 * and the violet `#8A5CFF` the logo's frame gradients run through, plus Sora for
 * text and JetBrains Mono for code and ladder labels.
 *
 * The kit's assets travel with this package under `assets/brand`, so a document
 * generated on a machine that has never seen the brand kit still carries the
 * mark and the typefaces. When an asset is missing — an older install, a pruned
 * package — every value falls back to the system stack and the mark is omitted;
 * a report never fails because branding is unavailable.
 *
 * @module dsh-engineering-l5x/engine/brand
 */
/** Brand copy and colours, mirroring the kit. */
export declare const BRAND: {
    readonly name: "AryaCode";
    readonly wordmarkLead: "Arya";
    readonly wordmarkTrail: "Code";
    readonly tagline: "Your AI coding companion";
    readonly ink: "#0F141B";
    readonly inkSoft: "#171D26";
    readonly blue: "#2B6CFF";
    readonly cyan: "#00E0D2";
    readonly violet: "#8A5CFF";
    readonly light: "#E6E8EB";
    readonly rule: "#D8DDE4";
    readonly muted: "#5A6472";
};
/** The mark as a data URI, or undefined when it is not installed. */
export declare function brandMarkDataUri(): string | undefined;
/**
 * `@font-face` rules for the brand typefaces, or an empty string.
 *
 * Embedded rather than linked: a report is one file that has to print the same
 * on a machine that has none of our fonts installed.
 */
export declare function brandFontCss(): string;
/** The version this package is, printed in a document's footer. */
export declare function brandPackageVersion(): string | undefined;
/** The lockup a document prints: mark, wordmark and tagline. */
export declare function brandLockupHtml(): string;

/** Element positions in the original export, including its start and closing tags. */
export interface XmlRegion {
    readonly kind: string;
    readonly attributes: Readonly<Record<string, string>>;
    readonly start: number;
    readonly contentStart: number;
    readonly contentEnd: number;
    readonly end: number;
    readonly children: readonly XmlRegion[];
    readonly selfClosing: boolean;
}
/** Locate elements in XML that has already passed the L5X parser.
 * @param xml - Validated export text.
 * @returns Source regions; malformed or unsupported markup throws before editing.
 */
export declare function xmlRegions(xml: string): readonly XmlRegion[];
/** Find exactly one direct child, with optional case-insensitive Logix name matching.
 * @param parents - Source regions to search.
 * @param kind - XML element name.
 * @param name - Optional Name attribute.
 * @returns Unique matching region, or throws for absent or ambiguous targets.
 */
export declare function uniqueRegion(parents: readonly XmlRegion[], kind: string, name?: string): XmlRegion;

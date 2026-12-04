import type { L5xDocument, L5xTag } from '../model/types.ts';
export declare function aliasesOf(document: L5xDocument): ReadonlyMap<string, string>;
export declare function engineeringTags(document: L5xDocument): readonly (L5xTag & {
    readonly aliasFor?: string;
})[];
/** Module attributes and every port, excluding runtime data values and export formatting. */
export declare function moduleConfigurations(document: L5xDocument): {
    name: string;
    catalogNumber: string;
    parentModule: string;
    parentPortId: string;
    major: string;
    minor: string;
    inhibited: string;
    ports: {
        id: string;
        address: string;
        type: string;
        upstream: string;
    }[];
}[];

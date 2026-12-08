/**
 * The CAD drafting builders: the host's typed entity, layer, block, layout and
 * plot operations, with the house conventions the electrical sheets use.
 *
 * Nothing here re-implements geometry. A builder validates the shape the model
 * asked for, fills the defaults the skills teach (layer, paper text height) and
 * returns the `ocs_execute` request body; the editor's kernel does the rest and
 * reports the handles.
 *
 * @module dsh-engineering-electrical/cad
 */
/** One primitive the draw tool accepts. */
export type DrawPrimitive = {
    readonly type: 'line';
    readonly start: [number, number];
    readonly end: [number, number];
    readonly layer?: string;
    readonly color?: number;
} | {
    readonly type: 'circle';
    readonly center: [number, number];
    readonly radius: number;
    readonly layer?: string;
} | {
    readonly type: 'arc';
    readonly center: [number, number];
    readonly radius: number;
    readonly start_angle_deg: number;
    readonly end_angle_deg: number;
    readonly layer?: string;
} | {
    readonly type: 'polyline';
    readonly vertices: Array<[number, number]>;
    readonly closed?: boolean;
    readonly layer?: string;
} | {
    readonly type: 'rectangle';
    readonly corner: [number, number];
    readonly opposite: [number, number];
    readonly layer?: string;
} | {
    readonly type: 'polygon';
    readonly center: [number, number];
    readonly radius: number;
    readonly sides: number;
    readonly layer?: string;
} | {
    readonly type: 'point';
    readonly location: [number, number];
    readonly layer?: string;
} | {
    readonly type: 'solid';
    readonly corners: Array<[number, number]>;
    readonly layer?: string;
} | {
    readonly type: 'hatch';
    readonly boundary: Array<[number, number]>;
    readonly pattern?: string;
    readonly solid?: boolean;
    readonly pattern_scale?: number;
    readonly pattern_angle_deg?: number;
    readonly layer?: string;
} | {
    readonly type: 'spline';
    readonly fit_points: Array<[number, number]>;
    readonly layer?: string;
};
/** The `entities_create` definition one primitive becomes. */
export interface HostEntity {
    readonly type: string;
    readonly [field: string]: unknown;
}
/**
 * Translate one primitive into the host's typed definition.
 *
 * Rectangles and regular polygons become `LwPolyline` because the host has no
 * rectangle entity; a hatch boundary must be closed and have at least three
 * distinct points, which the host validates again.
 */
export declare function primitiveToEntity(primitive: DrawPrimitive): HostEntity;
/** One annotation the annotate tool accepts. */
export type Annotation = {
    readonly type: 'text';
    readonly value: string;
    readonly position: [number, number];
    readonly height?: number;
    readonly rotation_deg?: number;
    readonly style?: string;
    readonly layer?: string;
} | {
    readonly type: 'mtext';
    readonly value: string;
    readonly position: [number, number];
    readonly height?: number;
    readonly width?: number;
    readonly layer?: string;
} | {
    readonly type: 'leader';
    readonly points: Array<[number, number]>;
    readonly text: string;
    readonly height?: number;
    readonly layer?: string;
};
/** Paper text height for a sheet scale, with the plugin's 2.5 mm floor. */
export declare function paperTextHeight(scaleDenominator: number, paperHeightMm?: number): number;
/**
 * Translate one annotation.
 *
 * A leader has no host entity, so it is a two-point polyline plus a Text at the
 * tail, which is what the editor's own LEADER command draws for a simple note.
 * The host reports one handle set for the batch; the two entities stay one
 * undo step.
 */
export declare function annotationToEntities(annotation: Annotation, defaultLayer?: string): HostEntity[];
/** The layer scheme the skills teach. */
export interface LayerSpec {
    readonly name: string;
    readonly color: number;
    readonly linetype?: string;
    readonly lineweight?: number;
    readonly description: string;
}
/** The default electrical layer scheme. */
export declare const LAYER_SCHEME: readonly LayerSpec[];
/** One line in the `-LAYER` creation command. */
export declare function layerCreateCommand(spec: LayerSpec): string;
/** The `set_properties` update for one layer record, when it already exists. */
export declare function layerUpdate(spec: LayerSpec): {
    collection: 'layers';
    name: string;
    updates: Array<{
        path: string;
        value: unknown;
    }>;
};
/** A page setup request. */
export interface PageSetup {
    readonly layout: string;
    readonly paper: string;
    readonly orientation?: 'Portrait' | 'Landscape';
    readonly scale?: string;
    readonly area?: 'extents' | 'display' | 'limits' | 'layout' | 'window';
    readonly window?: [number, number, number, number];
    readonly plot_style?: string;
    readonly fit?: boolean;
    readonly center?: boolean;
}
/** Build a `page_setup_set` request. */
export declare function pageSetupRequest(setup: PageSetup): Record<string, unknown>;
/** A plot request. */
export interface PlotRequest {
    readonly path: string;
    readonly layout?: string;
    readonly paper?: string;
    readonly orientation?: 'Portrait' | 'Landscape';
    readonly scale?: string;
    readonly area?: 'extents' | 'display' | 'limits' | 'layout' | 'window';
    readonly window?: [number, number, number, number];
    readonly per_page?: boolean;
    readonly plot_style?: string;
    readonly fit?: boolean;
    readonly center?: boolean;
    readonly merge_lines?: boolean;
}
/** Build a `plot` request, with its file argument explicit. */
export declare function plotRequest(plot: PlotRequest): Record<string, unknown>;
/**
 * Build a batch request for `ocs_execute`.
 *
 * The editor requires a caller-generated `request_id`; the caller threads one
 * through a whole multi-step write so a retry after a timeout is recognised.
 */
export declare function executeRequest(request: Record<string, unknown>, requestId: string, documentId?: number, revision?: number): Record<string, unknown>;
/** A new request id, in the shape the editor accepts (opaque, short). */
export declare function newRequestId(prefix?: string): string;

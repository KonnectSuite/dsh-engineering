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

import { EcadError } from './core/errors.ts'

/** One primitive the draw tool accepts. */
export type DrawPrimitive =
  | { readonly type: 'line'; readonly start: [number, number]; readonly end: [number, number]; readonly layer?: string; readonly color?: number }
  | { readonly type: 'circle'; readonly center: [number, number]; readonly radius: number; readonly layer?: string }
  | { readonly type: 'arc'; readonly center: [number, number]; readonly radius: number; readonly start_angle_deg: number; readonly end_angle_deg: number; readonly layer?: string }
  | { readonly type: 'polyline'; readonly vertices: Array<[number, number]>; readonly closed?: boolean; readonly layer?: string }
  | { readonly type: 'rectangle'; readonly corner: [number, number]; readonly opposite: [number, number]; readonly layer?: string }
  | { readonly type: 'polygon'; readonly center: [number, number]; readonly radius: number; readonly sides: number; readonly layer?: string }
  | { readonly type: 'point'; readonly location: [number, number]; readonly layer?: string }
  | { readonly type: 'solid'; readonly corners: Array<[number, number]>; readonly layer?: string }
  | { readonly type: 'hatch'; readonly boundary: Array<[number, number]>; readonly pattern?: string; readonly solid?: boolean; readonly pattern_scale?: number; readonly pattern_angle_deg?: number; readonly layer?: string }
  | { readonly type: 'spline'; readonly fit_points: Array<[number, number]>; readonly layer?: string }

/** A point the host accepts (2D is promoted to a 3D tuple). */
function xyz(point: readonly [number, number]): [number, number, number] {
  return [point[0], point[1], 0]
}

/** The `entities_create` definition one primitive becomes. */
export interface HostEntity {
  readonly type: string
  readonly [field: string]: unknown
}

/**
 * Translate one primitive into the host's typed definition.
 *
 * Rectangles and regular polygons become `LwPolyline` because the host has no
 * rectangle entity; a hatch boundary must be closed and have at least three
 * distinct points, which the host validates again.
 */
export function primitiveToEntity(primitive: DrawPrimitive): HostEntity {
  switch (primitive.type) {
    case 'line':
      return { type: 'Line', start: xyz(primitive.start), end: xyz(primitive.end), ...(primitive.layer === undefined ? {} : { layer: primitive.layer }), ...(primitive.color === undefined ? {} : { color: primitive.color }) }
    case 'circle':
      return { type: 'Circle', center: xyz(primitive.center), radius: primitive.radius, ...(primitive.layer === undefined ? {} : { layer: primitive.layer }) }
    case 'arc':
      return { type: 'Arc', center: xyz(primitive.center), radius: primitive.radius, start_angle_deg: primitive.start_angle_deg, end_angle_deg: primitive.end_angle_deg, ...(primitive.layer === undefined ? {} : { layer: primitive.layer }) }
    case 'polyline': {
      if (primitive.vertices.length < 2) throw new EcadError('INVALID_GEOMETRY', 'A polyline needs at least two vertices.', 'Pass at least two [x, y] points.')
      return { type: 'LwPolyline', vertices: primitive.vertices.map(vertex => xyz(vertex)), closed: primitive.closed === true, ...(primitive.layer === undefined ? {} : { layer: primitive.layer }) }
    }
    case 'rectangle': {
      const [x1, y1] = primitive.corner
      const [x2, y2] = primitive.opposite
      if (x1 === x2 || y1 === y2) throw new EcadError('INVALID_GEOMETRY', 'A rectangle needs two distinct corners on both axes.', 'Pass a corner and the opposite corner with different x and y values.')
      return {
        type: 'LwPolyline',
        vertices: [xyz([x1, y1]), xyz([x2, y1]), xyz([x2, y2]), xyz([x1, y2])],
        closed: true,
        ...(primitive.layer === undefined ? {} : { layer: primitive.layer }),
      }
    }
    case 'polygon': {
      if (primitive.sides < 3) throw new EcadError('INVALID_GEOMETRY', 'A polygon needs at least three sides.', 'Pass sides >= 3.')
      const vertices: Array<[number, number, number]> = []
      for (let index = 0; index < primitive.sides; index += 1) {
        const angle = (2 * Math.PI * index) / primitive.sides
        vertices.push(xyz([primitive.center[0] + primitive.radius * Math.cos(angle), primitive.center[1] + primitive.radius * Math.sin(angle)]))
      }
      return { type: 'LwPolyline', vertices, closed: true, ...(primitive.layer === undefined ? {} : { layer: primitive.layer }) }
    }
    case 'point':
      return { type: 'Point', location: xyz(primitive.location), ...(primitive.layer === undefined ? {} : { layer: primitive.layer }) }
    case 'solid':
      if (primitive.corners.length < 3) throw new EcadError('INVALID_GEOMETRY', 'A solid needs three or four corners.', 'Pass three or four [x, y] corners.')
      return { type: 'Solid', corners: primitive.corners.slice(0, 4).map(corner => xyz(corner)), ...(primitive.layer === undefined ? {} : { layer: primitive.layer }) }
    case 'hatch':
      if (primitive.boundary.length < 3) throw new EcadError('INVALID_GEOMETRY', 'A hatch boundary needs at least three points.', 'Pass a closed boundary of at least three [x, y] points.')
      return {
        type: 'Hatch',
        boundary: primitive.boundary.map(point => xyz(point)),
        ...(primitive.solid === true ? { solid: true } : { pattern: primitive.pattern ?? 'ANSI31' }),
        ...(primitive.pattern_scale === undefined ? {} : { pattern_scale: primitive.pattern_scale }),
        ...(primitive.pattern_angle_deg === undefined ? {} : { pattern_angle_deg: primitive.pattern_angle_deg }),
        ...(primitive.layer === undefined ? {} : { layer: primitive.layer }),
      }
    case 'spline':
      if (primitive.fit_points.length < 2) throw new EcadError('INVALID_GEOMETRY', 'A spline needs at least two fit points.', 'Pass two or more [x, y] points.')
      return { type: 'Spline', fit_points: primitive.fit_points.map(point => xyz(point)), ...(primitive.layer === undefined ? {} : { layer: primitive.layer }) }
  }
}

/** One annotation the annotate tool accepts. */
export type Annotation =
  | { readonly type: 'text'; readonly value: string; readonly position: [number, number]; readonly height?: number; readonly rotation_deg?: number; readonly style?: string; readonly layer?: string }
  | { readonly type: 'mtext'; readonly value: string; readonly position: [number, number]; readonly height?: number; readonly width?: number; readonly layer?: string }
  | { readonly type: 'leader'; readonly points: Array<[number, number]>; readonly text: string; readonly height?: number; readonly layer?: string }

/** Paper text height for a sheet scale, with the plugin's 2.5 mm floor. */
export function paperTextHeight(scaleDenominator: number, paperHeightMm = 2.5): number {
  const denominator = scaleDenominator > 0 ? scaleDenominator : 1
  return Math.max(0.5, Number((paperHeightMm * denominator).toFixed(4)))
}

/**
 * Translate one annotation.
 *
 * A leader has no host entity, so it is a two-point polyline plus a Text at the
 * tail, which is what the editor's own LEADER command draws for a simple note.
 * The host reports one handle set for the batch; the two entities stay one
 * undo step.
 */
export function annotationToEntities(annotation: Annotation, defaultLayer = 'ECAD-NOTES'): HostEntity[] {
  if (annotation.type === 'text') {
    return [{ type: 'Text', value: annotation.value, position: xyz(annotation.position), height: annotation.height ?? 2.5, ...(annotation.rotation_deg === undefined ? {} : { rotation_deg: annotation.rotation_deg }), ...(annotation.style === undefined ? {} : { style: annotation.style }), layer: annotation.layer ?? defaultLayer }]
  }
  if (annotation.type === 'mtext') {
    return [{ type: 'MText', value: annotation.value, position: xyz(annotation.position), ...(annotation.height === undefined ? {} : { height: annotation.height }), ...(annotation.width === undefined ? {} : { width: annotation.width }), layer: annotation.layer ?? defaultLayer }]
  }
  if (annotation.points.length < 2) throw new EcadError('INVALID_GEOMETRY', 'A leader needs at least two points.', 'Pass the arrow point and the tail point.')
  const tail = annotation.points[annotation.points.length - 1] as [number, number]
  return [
    { type: 'LwPolyline', vertices: annotation.points.map(point => xyz(point)), closed: false, layer: annotation.layer ?? defaultLayer },
    { type: 'Text', value: annotation.text, position: xyz([tail[0] + 1.5, tail[1] + 1.5]), height: annotation.height ?? 2.5, layer: annotation.layer ?? defaultLayer },
  ]
}

/** The layer scheme the skills teach. */
export interface LayerSpec {
  readonly name: string
  readonly color: number
  readonly linetype?: string
  readonly lineweight?: number
  readonly description: string
}

/** The default electrical layer scheme. */
export const LAYER_SCHEME: readonly LayerSpec[] = [
  { name: 'ECAD-WIRES', color: 7, linetype: 'CONTINUOUS', description: 'Power and control conductors' },
  { name: 'ECAD-DEVICES', color: 4, linetype: 'CONTINUOUS', description: 'Device symbols and their graphics' },
  { name: 'ECAD-TAGS', color: 2, linetype: 'CONTINUOUS', description: 'Device tags and descriptions' },
  { name: 'ECAD-WIRENUM', color: 3, linetype: 'CONTINUOUS', description: 'Wire numbers' },
  { name: 'ECAD-NOTES', color: 8, linetype: 'CONTINUOUS', description: 'Notes, leaders and general annotation' },
  { name: 'ECAD-DIMS', color: 8, linetype: 'CONTINUOUS', description: 'Dimensions' },
  { name: 'ECAD-BORDER', color: 7, linetype: 'CONTINUOUS', description: 'Border, title block and zones' },
  { name: 'ECAD-XREF', color: 6, linetype: 'CONTINUOUS', description: 'Cross-reference text' },
] as const

/** One line in the `-LAYER` creation command. */
export function layerCreateCommand(spec: LayerSpec): string {
  return `-LAYER New ${spec.name}`
}

/** The `set_properties` update for one layer record, when it already exists. */
export function layerUpdate(spec: LayerSpec): { collection: 'layers'; name: string; updates: Array<{ path: string; value: unknown }> } {
  const updates: Array<{ path: string; value: unknown }> = [{ path: '/color', value: { Index: spec.color } }]
  if (spec.linetype !== undefined) updates.push({ path: '/linetype', value: spec.linetype })
  if (spec.lineweight !== undefined) updates.push({ path: '/lineweight', value: spec.lineweight })
  return { collection: 'layers', name: spec.name, updates }
}

/** A page setup request. */
export interface PageSetup {
  readonly layout: string
  readonly paper: string
  readonly orientation?: 'Portrait' | 'Landscape'
  readonly scale?: string
  readonly area?: 'extents' | 'display' | 'limits' | 'layout' | 'window'
  readonly window?: [number, number, number, number]
  readonly plot_style?: string
  readonly fit?: boolean
  readonly center?: boolean
}

/** Build a `page_setup_set` request. */
export function pageSetupRequest(setup: PageSetup): Record<string, unknown> {
  const request: Record<string, unknown> = { op: 'page_setup_set', layout: setup.layout, paper: setup.paper }
  if (setup.orientation !== undefined) request['orientation'] = setup.orientation
  if (setup.scale !== undefined) request['scale'] = setup.scale
  if (setup.area !== undefined) request['area'] = setup.area
  if (setup.window !== undefined) request['window'] = setup.window
  if (setup.plot_style !== undefined) request['plot_style'] = setup.plot_style
  if (setup.fit !== undefined) request['fit'] = setup.fit
  if (setup.center !== undefined) request['center'] = setup.center
  if (setup.area === 'window' && setup.window === undefined) {
    throw new EcadError('INVALID_ARGUMENT', 'A window plot area needs a window.', 'Pass window: [x0, y0, x1, y1].')
  }
  return request
}

/** A plot request. */
export interface PlotRequest {
  readonly path: string
  readonly layout?: string
  readonly paper?: string
  readonly orientation?: 'Portrait' | 'Landscape'
  readonly scale?: string
  readonly area?: 'extents' | 'display' | 'limits' | 'layout' | 'window'
  readonly window?: [number, number, number, number]
  readonly per_page?: boolean
  readonly plot_style?: string
  readonly fit?: boolean
  readonly center?: boolean
  readonly merge_lines?: boolean
}

/** Build a `plot` request, with its file argument explicit. */
export function plotRequest(plot: PlotRequest): Record<string, unknown> {
  if (plot.path.trim() === '') throw new EcadError('INVALID_ARGUMENT', 'A plot needs an output path.', 'Pass an absolute .pdf or .svg path inside the workspace.')
  if (!/\.(?:pdf|svg)$/iu.test(plot.path)) throw new EcadError('INVALID_ARGUMENT', `The plot path ${plot.path} is neither .pdf nor .svg.`, 'Pass a path ending in .pdf or .svg; the host chooses the format by extension.')
  if (plot.area === 'window' && plot.window === undefined) throw new EcadError('INVALID_ARGUMENT', 'A window plot area needs a window.', 'Pass window: [x0, y0, x1, y1].')
  const request: Record<string, unknown> = { op: 'plot', path: plot.path }
  if (plot.layout !== undefined) request['layout'] = plot.layout
  if (plot.paper !== undefined) request['paper'] = plot.paper
  if (plot.orientation !== undefined) request['orientation'] = plot.orientation
  if (plot.scale !== undefined) request['scale'] = plot.scale
  if (plot.area !== undefined) request['area'] = plot.area
  if (plot.window !== undefined) request['window'] = plot.window
  if (plot.per_page !== undefined) request['per_page'] = plot.per_page
  if (plot.plot_style !== undefined) request['plot_style'] = plot.plot_style
  if (plot.fit !== undefined) request['fit'] = plot.fit
  if (plot.center !== undefined) request['center'] = plot.center
  if (plot.merge_lines !== undefined) request['merge_lines'] = plot.merge_lines
  return request
}

/**
 * Build a batch request for `ocs_execute`.
 *
 * The editor requires a caller-generated `request_id`; the caller threads one
 * through a whole multi-step write so a retry after a timeout is recognised.
 */
export function executeRequest(request: Record<string, unknown>, requestId: string, documentId?: number, revision?: number): Record<string, unknown> {
  return {
    request_id: requestId,
    ...(documentId === undefined ? {} : { document_id: documentId }),
    ...(revision === undefined ? {} : { revision }),
    request,
  }
}

/** A new request id, in the shape the editor accepts (opaque, short). */
export function newRequestId(prefix = 'ecad'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
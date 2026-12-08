/**
 * House-convention inference from an existing drawing set (DXF).
 *
 * The plugin's own `profile` work is a reader: it learns the layer scheme, tag
 * and wire-number shapes, and the title-block labels an office already uses, so
 * the designer follows the set instead of imposing a default. This module reads
 * the ASCII DXF interchange form (what the editor and most exporters write)
 * and reports each convention with the evidence and a confidence.
 *
 * A DWG is deliberately refused: its object stream is not a documented text
 * format, and guessing from bytes would be worse than asking for a DXF.
 *
 * @module dsh-engineering-electrical/profile
 */

import { readFile, stat } from 'node:fs/promises'
import { EcadError } from './core/errors.ts'

/** One layer the drawing carries. */
export interface ProfileLayer {
  readonly name: string
  readonly color?: number
  readonly linetype?: string
}

/** The inferred conventions. */
export interface InferredConventions {
  readonly tags: { pattern: string; examples: string[]; confidence: number }
  readonly wires: { pattern: string; examples: string[]; confidence: number }
  readonly layers: { wire: string | null; device: string | null; tag: string | null; note: string | null; border: string | null; confidence: number }
  readonly titleBlock: { labels: Record<string, string>; confidence: number }
}

/** What the profile reports. */
export interface ProfileReport {
  readonly path: string
  readonly layers: readonly ProfileLayer[]
  readonly blocks: readonly string[]
  readonly texts: readonly string[]
  readonly units?: number
  readonly conventions: InferredConventions
  readonly warnings: readonly string[]
}

/** The largest DXF the reader opens. */
const MAX_BYTES = 64 * 1024 * 1024

/** Read a DXF text file. */
export async function readDxf(path: string): Promise<{ text: string; displayPath: string }> {
  let info
  try {
    info = await stat(path)
  } catch (error) {
    const code = (error as { code?: unknown }).code
    if (code === 'ENOENT') {
      throw new EcadError('FILE_MISSING', `The drawing ${path} does not exist.`, 'Pass the path of a DXF file the session can read.')
    }
    throw new EcadError('FILE_UNREADABLE', `The drawing ${path} cannot be read: ${error instanceof Error ? error.message : String(error)}.`, 'Grant read access or copy the file into the workspace.')
  }
  if (!info.isFile()) throw new EcadError('NOT_A_FILE', `${path} is not a file.`, 'Pass a DXF file, not a folder.')
  if (info.size > MAX_BYTES) throw new EcadError('FILE_TOO_LARGE', `${path} is larger than ${String(MAX_BYTES)} bytes.`, 'Split the set or pass a smaller representative sheet.')
  const bytes = await readFile(path)
  if (bytes.length >= 4 && bytes.subarray(0, 4).toString('latin1') === 'AC10') {
    throw new EcadError(
      'DWG_NOT_SUPPORTED',
      `${path} is a DWG (its header is ${bytes.subarray(0, 6).toString('latin1')}), and the object stream has no documented text form to infer conventions from.`,
      'Export or save the drawing as DXF, or open it in OpenCAD Studio and read its records with ecad_measure/ecad_verify; do not guess a convention from compressed bytes.',
    )
  }
  const text = bytes.toString('utf8').replace(/^\uFEFF/u, '')
  if (!/^\s*0\r?\nSECTION/mu.test(text)) {
    throw new EcadError('NOT_A_DXF', `${path} does not look like an ASCII DXF (no SECTION record).`, 'Save the drawing as ASCII DXF; a binary DXF is not read here.')
  }
  return { text, displayPath: path }
}

/** A pair of DXF group code and value. */
interface Pair {
  readonly code: number
  readonly value: string
}

/** Tokenise the DXF into code/value pairs. */
function pairs(text: string): Pair[] {
  const lines = text.split(/\r?\n/u)
  const output: Pair[] = []
  for (let index = 0; index + 1 < lines.length; index += 2) {
    const code = Number(lines[index]?.trim())
    if (!Number.isFinite(code)) continue
    output.push({ code, value: (lines[index + 1] ?? '').trim() })
  }
  return output
}

/** The entities the profile needs. */
interface Drawn {
  layers: Map<string, ProfileLayer>
  blocks: Set<string>
  texts: string[]
  inserts: string[]
  units?: number
}

/** Walk the pair stream for the table, block and entity records of interest. */
function scan(text: string): Drawn {
  const all = pairs(text)
  const layers = new Map<string, ProfileLayer>()
  const blocks = new Set<string>()
  const texts: string[] = []
  const inserts: string[] = []
  let units: number | undefined

  let section = ''
  let table = ''
  let inLayer = false
  let layerName = ''
  let layerColor: number | undefined
  let layerLinetype: string | undefined

  for (let index = 0; index < all.length; index += 1) {
    const pair = all[index]
    if (pair === undefined) continue
    if (pair.code === 0 && pair.value === 'SECTION') {
      const next = all[index + 1]
      section = next?.code === 2 ? next.value : ''
      continue
    }
    if (pair.code === 0 && pair.value === 'ENDSEC') {
      section = ''
      table = ''
      inLayer = false
      continue
    }
    if (section === 'TABLES' && pair.code === 0 && pair.value === 'TABLE') {
      const name = all[index + 1]
      table = name?.code === 2 ? name.value.toUpperCase() : ''
      continue
    }
    if (section === 'TABLES' && table === 'LAYER' && pair.code === 0 && pair.value === 'LAYER') {
      if (inLayer && layerName !== '') layers.set(layerName, { name: layerName, ...(layerColor === undefined ? {} : { color: layerColor }), ...(layerLinetype === undefined ? {} : { linetype: layerLinetype }) })
      inLayer = true
      layerName = ''
      layerColor = undefined
      layerLinetype = undefined
      continue
    }
    if (inLayer) {
      if (pair.code === 2) layerName = pair.value
      if (pair.code === 62) layerColor = Number(pair.value)
      if (pair.code === 6) layerLinetype = pair.value
      continue
    }
    if (section === 'BLOCKS' && pair.code === 2 && pair.value !== '') blocks.add(pair.value)
    if (section === 'ENTITIES') {
      if (pair.code === 0 && pair.value === 'TEXT') continue
      if (pair.code === 1 && pair.value !== '') {
        // The nearest preceding 0-record names the entity; a text value is kept
        // only when that record is a TEXT/MTEXT, so layer names and style names
        // do not leak into the sample.
        const previous = all.slice(Math.max(0, index - 12), index).reverse().find(entry => entry.code === 0)
        if (previous?.value === 'TEXT' || previous?.value === 'MTEXT' || previous?.value === 'ATTRIB') texts.push(pair.value)
      }
      if (pair.code === 2 && pair.value !== '') {
        const previous = all.slice(Math.max(0, index - 12), index).reverse().find(entry => entry.code === 0)
        if (previous?.value === 'INSERT') inserts.push(pair.value)
      }
    }
    if (section === 'HEADER' && pair.code === 70 && units === undefined) units = Number(pair.value)
  }
  if (inLayer && layerName !== '') layers.set(layerName, { name: layerName, ...(layerColor === undefined ? {} : { color: layerColor }), ...(layerLinetype === undefined ? {} : { linetype: layerLinetype }) })
  for (const name of inserts) if (name !== '') blocks.add(name)
  return { layers, blocks, texts, inserts, ...(units === undefined ? {} : { units }) }
}

/** Count how often a shape repeats, and what fraction that is. */
function shapeOf(samples: readonly string[], test: (sample: string) => string | undefined): { pattern: string; examples: string[]; confidence: number; hits: number } {
  const counts = new Map<string, number>()
  const examples: string[] = []
  for (const sample of samples) {
    const shape = test(sample)
    if (shape === undefined) continue
    counts.set(shape, (counts.get(shape) ?? 0) + 1)
    if (examples.length < 5 && !examples.includes(sample)) examples.push(sample)
  }
  const ranked = [...counts.entries()].sort((left, right) => right[1] - left[1])
  const best = ranked[0]
  const total = samples.length
  if (best === undefined || total === 0) return { pattern: '', examples, confidence: 0, hits: 0 }
  // Compare the winning shape against the samples that could have matched; a
  // pattern seen twice out of two candidates is not as strong as 40 of 40.
  const matched = [...counts.values()].reduce((sum, value) => sum + value, 0)
  return { pattern: best[0], examples, confidence: Math.min(1, Number((best[1] / Math.max(1, matched)).toFixed(3))), hits: best[1] }
}

/** Replace digits with `#` and letters with `A` to expose a shape. */
function shape(value: string): string {
  return value
    .toUpperCase()
    .replace(/\d+/gu, '#')
    .replace(/[A-Z]+/gu, 'A')
    .replace(/[^#A._/-]+/gu, '')
}

/** A tag-like token: a short letter prefix and a number, with optional suffix. */
function tagShape(value: string): string | undefined {
  const match = /^([-+]?[A-Z]{1,3})(\d+)([A-Z]?)$/u.exec(value.trim())
  if (match === null) return undefined
  return `${match[1]}${'#'.repeat(Math.max(1, match[2].length))}${match[3]}`
}

/** A wire-number-like token: digits, or sheet/number. */
function wireShape(value: string): string | undefined {
  const trimmed = value.trim()
  if (/^\d+$/u.test(trimmed)) return '#'.repeat(trimmed.length)
  if (/^\d+\/\d+$/u.test(trimmed)) return '#/#'
  return undefined
}

/** The title-block labels offices use, in the order they are searched. */
const TITLE_LABELS: ReadonlyArray<[string, RegExp]> = [
  ['title', /^(?:TITLE|DRAWING TITLE|SHEET TITLE)$/iu],
  ['drawn', /^(?:DRAWN|DRAWN BY|PREPARED BY|AUTHOR)$/iu],
  ['checked', /^(?:CHECKED|CHECKED BY|APPROVED)$/iu],
  ['date', /^(?:DATE|REV DATE)$/iu],
  ['sheet', /^(?:SHEET|SHEET NO|SHEET NUMBER|OF)$/iu],
  ['revision', /^(?:REV|REVISION)$/iu],
  ['project', /^(?:PROJECT|JOB|JOB NO|PROJECT NO)$/iu],
  ['client', /^(?:CLIENT|CUSTOMER|OWNER)$/iu],
]

/** Infer the conventions from one drawing. */
export function inferProfile(path: string, drawn: ReturnType<typeof scan>): ProfileReport {
  const texts = drawn.texts
  const tags = shapeOf(texts, tagShape)
  const wires = shapeOf(texts, wireShape)
  const names = [...drawn.layers.keys()]
  const findLayer = (test: RegExp): string | null => names.find(name => test.test(name)) ?? null
  const layers = {
    wire: findLayer(/wire|cond|power/i),
    device: findLayer(/device|symbol|equip/i),
    tag: findLayer(/tag|label|ref/i),
    note: findLayer(/note|text|anno/i),
    border: findLayer(/border|frame|title|sheet/i),
    confidence: Math.min(1, Number((names.filter(name => /wire|device|tag|note|border/i.test(name)).length / Math.max(1, Math.min(6, names.length))).toFixed(3))),
  }
  const labels: Record<string, string> = {}
  for (const [key, test] of TITLE_LABELS) {
    const found = texts.find(value => test.test(value.trim()))
    if (found !== undefined) labels[key] = found
  }
  const labelCount = Object.keys(labels).length
  return {
    path,
    layers: [...drawn.layers.values()],
    blocks: [...drawn.blocks].sort(),
    texts: texts.slice(0, 200),
    ...(drawn.units === undefined ? {} : { units: drawn.units }),
    conventions: {
      tags: { pattern: tags.pattern || '(no tag-like text found)', examples: tags.examples, confidence: tags.confidence },
      wires: { pattern: wires.pattern || '(no wire-number-like text found)', examples: wires.examples, confidence: wires.confidence },
      layers,
      titleBlock: { labels, confidence: Math.min(1, Number((labelCount / 4).toFixed(3))) },
    },
    warnings: [
      ...(texts.length === 0 ? ['The drawing carries no TEXT/MTEXT values, so tag and wire shapes could not be sampled.'] : []),
      ...(names.length === 0 ? ['The drawing carries no LAYER table, so the layer scheme is unknown.'] : []),
      ...(labelCount === 0 ? ['No title-block label was recognised; pass the office labels with the profile if they differ.'] : []),
      'Confidence is the share of sampled values that fit the winning shape; two examples are a hypothesis, not a house standard. Confirm with the person before authoring.',
    ],
  }
}

/** Read and profile one DXF. */
export async function profileDrawing(path: string): Promise<ProfileReport> {
  const read = await readDxf(path)
  return inferProfile(read.displayPath, scan(read.text))
}
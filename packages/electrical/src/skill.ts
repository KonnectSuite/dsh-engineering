/**
 * The guidance half of the Electrical Designer row: five skills.
 *
 * The tools land through the row entry; this module registers the skills that
 * tell a model how to use them. It is a separate loader entry, so a profile can
 * run the tools without the guidance or the guidance without the tools.
 *
 * @module dsh-engineering-electrical/skill
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Plugin name in a composition. */
export const name = 'electrical-skill'

/** Services this plugin cannot register without. */
export const inject = ['skills'] as const

/** One registered skill. */
export interface SkillSpec {
  readonly name: string
  readonly description: string
  readonly whenToUse: string
  readonly file: string
}

/** The primary skill, named in components.json. */
export const SKILL = {
  name: 'ecad-electrical-designer',
  description: 'Design an electrical control drawing in OpenCAD Studio with the Electrical plugin and the CAD drafting surface: probe the editor, follow the office conventions, set up the sheet (from the bundled templates), place devices, terminals and classed modules, draw and number wires, record ratings and associations, report, verify against the drawing records, plot, and deliver.',
  whenToUse: 'The user asks for an electrical schematic, a panel or control drawing, a device/wire/terminal list, a BOM or cross-reference set, or a change to an existing drawing in OpenCAD Studio with the Electrical plugin. Use it before any ecad_* tool call; it names the loop and the safe-write boundary.',
  file: 'skills/ecad-electrical-designer/SKILL.md',
} satisfies SkillSpec

/** The five skills, with the metadata the catalog shows. */
export const SKILLS: readonly SkillSpec[] = [
  SKILL,
  {
    name: 'cad-drafting',
    description: 'Draft the CAD layer of an electrical sheet: units and the sheet skeleton, the ECAD layer scheme, geometry primitives and which entity each one becomes, blocks with attributes and XDATA, text heights that stay legible on paper, dimension commands, leaders and revision tables, and the audit/query loop that proves the drawing before it is saved.',
    whenToUse: 'The user asks to draw or edit geometry, set up layers or text and dimension styles, define or insert blocks, annotate a sheet, or fix a drawing that does not plot or measure as intended. Use it with ecad_draw, ecad_edit, ecad_annotate, ecad_layers and ecad_blocks.',
    file: 'skills/cad-drafting/SKILL.md',
  },
  {
    name: 'cad-sheet-set',
    description: 'Build a plotted set: layouts and page setup per ANSI sheet, the title block and revision table, plot styles, single and multi-sheet PDF/SVG output, file naming, and the verified save that reopens and compares. Includes the identity-marker and extents trap fixed in plugin 0.8.2 and the limits of what a plot proves.',
    whenToUse: 'The user asks for a printable sheet or a set, a PDF/SVG deliverable, a title block, a revision, or a plot that came out wrong (blank, cropped, tiny text, wrong scale). Use it with ecad_layout and ecad_plot.',
    file: 'skills/cad-sheet-set/SKILL.md',
  },
  {
    name: 'ecad-symbol-authoring',
    description: 'Author or harvest an Electrical symbol: the manifest schema (family, name, geometry or block, terminals with their attribute slots, ratings), the 2.5 mm template and terminal-on-geometry rule, harvest modes and the plugin\'s four firewalls, circuit capture and renumber-on-place, validation before publish, and never changing a customer drawing to make a symbol fit.',
    whenToUse: 'The user asks for a new symbol, a custom family, a harvested symbol from a drawing, a stored circuit, or a manifest that the palette refuses to load. Use it with ecad_symbols, ecad_harvest, ecad_place and ecad_docs.',
    file: 'skills/ecad-symbol-authoring/SKILL.md',
  },
  {
    name: 'ecad-project-books',
    description: 'Make drawings sheets of one job and produce the books: bind a drawing to a project manifest, sheet numbering and %S/%N, job-wide tag and item uniqueness, reference-only sheets, TOC/BOM/SHEETBOM/XREF, the drift check, the two cross-reference exception classes, and what a book proves versus what a person must sign.',
    whenToUse: 'The user asks for a project, a sheet set index, a BOM, a cross-reference list, a renamed sheet, a tag that collides across sheets, or a book that must reconcile after drawings changed. Use it with ecad_project, ecad_drawings, ecad_report and ecad_verify.',
    file: 'skills/ecad-project-books/SKILL.md',
  },
] as const

/** The skill registry subset this module uses. */
interface SkillRegistry {
  register(skill: {
    readonly name: string
    readonly description: string
    readonly whenToUse: string
    readonly content: string
    readonly path: string
    readonly source: 'custom'
    readonly provider: string
    readonly invocation: { readonly modelInvocable: boolean; readonly userInvocable: boolean }
  }): void
}

/** The plugin context this module needs. */
export interface SkillContext {
  get(name: string): unknown
  logger?: { info?(message: string): void }
}

/** Read one skill body, stripping the frontmatter. */
export function bodyOf(spec: SkillSpec): { content: string; path: string } {
  const root = fileURLToPath(new URL('../skills/', import.meta.url))
  const path = join(root, spec.file.replace(/^skills\//u, ''))
  const raw = readFileSync(path, 'utf8')
  const content = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/u, '')
  return { content, path }
}

/**
 * Register the skills. The editor is a Windows application, so a host elsewhere
 * skips registration instead of offering guidance no tool can follow.
 */
export function apply(ctx: SkillContext, only?: string): void {
  if (process.platform !== 'win32') {
    try {
      ctx.logger?.info?.(`electrical-skill: skipped because this host is ${process.platform}; OpenCAD Studio requires Windows.`)
    } catch {
      // A logger that refuses must not turn an unsupported host into a crash.
    }
    return
  }
  const skills = ctx.get('skills') as SkillRegistry | undefined
  if (skills === undefined || typeof skills.register !== 'function') {
    throw new Error('electrical-skill: the skills service is unavailable, so the Electrical Designer guidance cannot register')
  }
  for (const spec of SKILLS) {
    if (only !== undefined && only !== '' && spec.name !== only) continue
    const body = bodyOf(spec)
    skills.register({
      name: spec.name,
      description: spec.description,
      whenToUse: spec.whenToUse,
      content: body.content,
      path: body.path,
      source: 'custom',
      provider: '@aryacode/dsh-engineering-electrical',
      invocation: { modelInvocable: true, userInvocable: true },
    })
  }
}
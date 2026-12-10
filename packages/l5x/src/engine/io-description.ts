/**
 * I/O module and channel descriptions.
 *
 * A module's own `<Description>` and its per-channel comments/engineering units live
 * inside `<InputTag>`/`<OutputTag>` of the connection. Studio writes channel text as
 * `<Comment Operand=".CH00.DATA">` (analog) or `<Comment Operand=".PT00.DATA">` (digital),
 * and the unit label beside it as `<EngineeringUnit Operand="...">`.
 *
 * A full L5X import was observed to abort with XMLSrv_E_IMPORT_ABORTED_NO_CHANGES on a
 * real project, while the SDK's partial import accepts a module target. This module builds
 * the small module-target export that bridge command `edit-modules` imports.
 */

import { readFile } from 'node:fs/promises'
import { EngineeringError, type ProjectSnapshot } from '../session.ts'
import { editModulesInAcd } from './studio-sdk.ts'

export interface IoChannelPatch {
  /** Zero-based channel or point index, when the operand is not given. */
  readonly channel?: number
  /** Exact operand, for example `.CH00.DATA` or `.PT00.DATA`. */
  readonly operand?: string
  readonly description?: string
  readonly engineering_units?: string
}

export interface IoDescriptionPatch {
  readonly module: string
  readonly description?: string
  readonly channels?: readonly IoChannelPatch[]
}

export interface IoPointDescription {
  readonly operand: string
  readonly index: number
  readonly description: string
  readonly engineering_units: string
}

export interface IoModuleDescription {
  readonly name: string
  readonly description: string
  readonly points: readonly IoPointDescription[]
}

export interface IoChannelChange {
  readonly operand: string
  readonly description: string | null
  readonly engineering_units: string | null
}

export interface IoDescriptionChange {
  readonly module: string
  readonly description: string | null
  readonly channels: readonly IoChannelChange[]
}

export interface IoDescriptionResult {
  readonly output_path: string | null
  readonly changes: readonly IoDescriptionChange[]
  readonly before_signature: string | null
  readonly after_signature: string | null
  readonly signature_removed: boolean
  readonly applied: boolean
  readonly log: string
}

interface ElementRange {
  readonly start: number
  readonly openEnd: number
  readonly end: number
  readonly selfClosing: boolean
}

const escape = (value: string): string => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
const cdata = (value: string): string => `<![CDATA[${value.replaceAll(']]>', ']]]]><![CDATA[>')}]]>`
const attr = (tag: string, name: string): string | undefined => new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'iu').exec(tag)?.[1]
const unescapeText = (value: string): string => value.replace(/^\s*<!\[CDATA\[/u, '').replace(/\]\]>\s*$/u, '').trim()

function descendants(xml: string, tag: string): ElementRange[] {
  const result: ElementRange[] = []
  const open = new RegExp(`<${tag}\\b`, 'gu')
  let match: RegExpExecArray | null
  while ((match = open.exec(xml)) !== null) {
    const start = match.index
    const openEnd = xml.indexOf('>', start)
    if (openEnd < 0) break
    const selfClosing = /\/\s*>$/u.test(xml.slice(start, openEnd + 1))
    if (selfClosing) {
      result.push({ start, openEnd: openEnd + 1, end: openEnd + 1, selfClosing })
      continue
    }
    const close = new RegExp(`</${tag}\\s*>`, 'gu')
    close.lastIndex = openEnd + 1
    let depth = 1
    let end = -1
    while (depth > 0) {
      const nextOpen = new RegExp(`<${tag}\\b`, 'gu')
      nextOpen.lastIndex = close.lastIndex
      const opened = nextOpen.exec(xml)
      const closed = close.exec(xml)
      if (closed === null) break
      if (opened !== null && opened.index < closed.index) {
        depth++
        close.lastIndex = opened.index + opened[0].length
      } else {
        depth--
        if (depth === 0) end = closed.index + closed[0].length
        close.lastIndex = closed.index + closed[0].length
      }
    }
    if (end < 0) break
    result.push({ start, openEnd: openEnd + 1, end, selfClosing })
    open.lastIndex = end
  }
  return result
}

function moduleElement(xml: string, name: string): ElementRange {
  for (const range of descendants(xml, 'Module')) {
    const open = xml.slice(range.start, range.openEnd)
    if (attr(open, 'Name') === name) return range
  }
  throw new EngineeringError('EDIT_TARGET_NOT_FOUND', `No I/O module named ${name} in this export.`, 'Call l5x_list_components with kind "module" and pass one of those names.')
}

function child(xml: string, parent: ElementRange, tag: string): ElementRange | undefined {
  const range = descendants(xml.slice(parent.start, parent.end), tag)[0]
  return range === undefined ? undefined : {
    start: range.start + parent.start,
    openEnd: range.openEnd + parent.start,
    end: range.end + parent.start,
    selfClosing: range.selfClosing,
  }
}

function replaceElement(xml: string, range: ElementRange, replacement: string): string {
  return xml.slice(0, range.start) + replacement + xml.slice(range.end)
}

function tagName(xml: string, range: ElementRange): string {
  return xml.slice(range.start, range.openEnd).match(/^<([A-Za-z_][\w:.-]*)/u)?.[1] ?? 'Tag'
}

function containerFor(xml: string, module: ElementRange, operand: string): ElementRange {
  const input = child(xml, module, 'InputTag')
  const output = child(xml, module, 'OutputTag')
  const match = [input, output].find(range => range !== undefined && xml.slice(range.start, range.end).includes(`Operand="${operand}"`))
  const chosen = match ?? input ?? output
  if (chosen === undefined) throw new EngineeringError('EDIT_TARGET_NOT_FOUND', 'The module has no InputTag or OutputTag to carry channel descriptions.', 'Edit the module in Studio 5000; this export has no connection tag for it.')
  return chosen
}

function operandFor(xml: string, module: ElementRange, patch: IoChannelPatch): string {
  if (patch.operand !== undefined) {
    if (!/^\.[A-Z]{2}\d{2}\.DATA$/u.test(patch.operand)) throw new EngineeringError('INVALID_TARGET', `Channel operand ${patch.operand} must look like .CH00.DATA or .PT00.DATA`)
    return patch.operand
  }
  const index = patch.channel
  if (index === undefined || !Number.isInteger(index) || index < 0 || index > 99) throw new EngineeringError('INVALID_TARGET', 'Each channel patch needs channel (0-based) or operand')
  const tag = child(xml, module, 'InputTag') ?? child(xml, module, 'OutputTag')
  const existing = tag === undefined ? [] : [...xml.slice(tag.start, tag.end).matchAll(/Operand="(\.[A-Z]{2}(\d{2})\.DATA)"/gu)]
    .map(match => match[1] as string)
  const byIndex = existing.find(operand => operand.slice(3, 5) === String(index).padStart(2, '0'))
  if (byIndex !== undefined) return byIndex
  const open = xml.slice(module.start, module.openEnd)
  const catalog = attr(open, 'CatalogNumber') ?? ''
  const prefix = /(?:IY|OF|IF|AI|AO)/iu.test(catalog) ? 'CH' : 'PT'
  return `.${prefix}${String(index).padStart(2, '0')}.DATA`
}

function setComment(xml: string, module: ElementRange, operand: string, value: string): string {
  const container = containerFor(xml, module, operand)
  const comments = child(xml, container, 'Comments')
  const element = `<Comment Operand="${operand}">${cdata(value)}</Comment>`
  if (comments !== undefined) {
    if (comments.selfClosing) return replaceElement(xml, comments, `<Comments>${element}</Comments>`)
    const existing = descendants(xml.slice(comments.start, comments.end), 'Comment')
      .map(range => ({ start: range.start + comments.start, openEnd: range.openEnd + comments.start, end: range.end + comments.start, selfClosing: range.selfClosing }))
      .find(range => attr(xml.slice(range.start, range.openEnd), 'Operand') === operand)
    if (existing !== undefined) return replaceElement(xml, existing, element)
    return xml.slice(0, comments.end - '</Comments>'.length) + `${element}\n` + xml.slice(comments.end - '</Comments>'.length)
  }
  const units = child(xml, container, 'EngineeringUnits')
  const data = child(xml, container, 'Data')
  const at = units?.start ?? data?.start ?? container.end - `</${tagName(xml, container)}>`.length
  return xml.slice(0, at) + `<Comments>${element}</Comments>\n` + xml.slice(at)
}

function setUnit(xml: string, module: ElementRange, operand: string, value: string): string {
  const container = containerFor(xml, module, operand)
  const units = child(xml, container, 'EngineeringUnits')
  const element = `<EngineeringUnit Operand="${operand}">${cdata(value)}</EngineeringUnit>`
  if (units !== undefined && !units.selfClosing) {
    const existing = descendants(xml.slice(units.start, units.end), 'EngineeringUnit')
      .map(range => ({ start: range.start + units.start, openEnd: range.openEnd + units.start, end: range.end + units.start, selfClosing: range.selfClosing }))
      .find(range => attr(xml.slice(range.start, range.openEnd), 'Operand') === operand)
    if (existing !== undefined) return replaceElement(xml, existing, element)
    return xml.slice(0, units.end - '</EngineeringUnits>'.length) + `${element}\n` + xml.slice(units.end - '</EngineeringUnits>'.length)
  }
  if (units !== undefined) return replaceElement(xml, units, `<EngineeringUnits>${element}</EngineeringUnits>`)
  const data = child(xml, container, 'Data')
  const at = data?.start ?? container.end - `</${tagName(xml, container)}>`.length
  return xml.slice(0, at) + `<EngineeringUnits>${element}</EngineeringUnits>\n` + xml.slice(at)
}

/** Read the module description and every channel/point description in one module. */
export function readModuleDescription(xml: string, moduleName: string): IoModuleDescription {
  const element = moduleElement(xml, moduleName)
  const body = xml.slice(element.start, element.end)
  const description = unescapeText(/<Description>([\s\S]*?)<\/Description>/u.exec(body)?.[1] ?? '')
  return { name: moduleName, description, points: pointsIn(body) }
}

/** Collect channel/point text from every InputTag and OutputTag the module carries. */
function pointsIn(body: string): IoPointDescription[] {
  const comments = new Map<string, string>()
  const units = new Map<string, string>()
  const tags = [...descendants(body, 'InputTag'), ...descendants(body, 'OutputTag')]
  for (const tag of tags) {
    const block = body.slice(tag.start, tag.end)
    for (const match of block.matchAll(/<Comment\b[^>]*\bOperand="(\.[A-Z]{2}\d{2}\.DATA)"[^>]*>([\s\S]*?)<\/Comment>/gu)) comments.set(match[1] as string, unescapeText(match[2] ?? ''))
    for (const match of block.matchAll(/<EngineeringUnit\b[^>]*\bOperand="(\.[A-Z]{2}\d{2}\.DATA)"[^>]*>([\s\S]*?)<\/EngineeringUnit>/gu)) units.set(match[1] as string, unescapeText(match[2] ?? ''))
  }
  return [...new Set([...comments.keys(), ...units.keys()])].sort().map(operand => ({
    operand,
    index: Number(operand.slice(3, 5)),
    description: comments.get(operand) ?? '',
    engineering_units: units.get(operand) ?? '',
  }))
}

/** Read every named module description and channel/point text, for comparison. */
export function moduleDescriptions(xml: string): readonly IoModuleDescription[] {
  return descendants(xml, 'Module').flatMap(range => {
    const name = attr(xml.slice(range.start, range.openEnd), 'Name')
    if (name === undefined || name === '') return []
    const element = xml.slice(range.start, range.end)
    const description = unescapeText(/<Description>([\s\S]*?)<\/Description>/u.exec(element)?.[1] ?? '')
    return [{ name, description, points: pointsIn(element) }]
  })
}

/**
 * Build the module-target export that `edit-modules` imports.
 *
 * Only the requested module is written as `Use="Target"`; the controller is context.
 * Element order inside the module is preserved, and a new `<Description>` is inserted
 * first, where Studio writes it.
 */
export function buildModuleEditExport(xml: string, patch: IoDescriptionPatch): { readonly xml: string; readonly moduleXml: string; readonly changes: readonly IoDescriptionChange[] } {
  const range = moduleElement(xml, patch.module)
  const before = readModuleDescription(xml, patch.module)
  let module = xml.slice(range.start, range.end)
  const moduleChange = patch.description !== undefined && patch.description !== before.description
  if (moduleChange) {
    const element = `<Description>${cdata(patch.description ?? '')}</Description>`
    const existing = /<Description>[\s\S]*?<\/Description>/u.exec(module)
    if (existing !== null) module = module.slice(0, existing.index) + element + module.slice(existing.index + existing[0].length)
    else {
      const openEnd = module.indexOf('>') + 1
      module = module.slice(0, openEnd) + element + module.slice(openEnd)
    }
  }
  const changedChannels: IoChannelChange[] = []
  let current: ElementRange = { start: 0, openEnd: module.indexOf('>') + 1, end: module.length, selfClosing: false }
  for (const channel of patch.channels ?? []) {
    const operand = operandFor(module, current, channel)
    const beforePoint = readModuleDescription(module, patch.module).points.find(point => point.operand === operand)
    if (channel.description !== undefined && channel.description !== (beforePoint?.description ?? '')) {
      module = setComment(module, current, operand, channel.description)
      const index = changedChannels.findIndex(entry => entry.operand === operand)
      if (index < 0) changedChannels.push({ operand, description: channel.description, engineering_units: null })
      else changedChannels[index] = { ...changedChannels[index]!, description: channel.description }
    }
    if (channel.engineering_units !== undefined && channel.engineering_units !== (beforePoint?.engineering_units ?? '')) {
      module = setUnit(module, current, operand, channel.engineering_units)
      const index = changedChannels.findIndex(entry => entry.operand === operand)
      if (index < 0) changedChannels.push({ operand, description: null, engineering_units: channel.engineering_units })
      else changedChannels[index] = { ...changedChannels[index]!, engineering_units: channel.engineering_units }
    }
    current = { start: 0, openEnd: module.indexOf('>') + 1, end: module.length, selfClosing: false }
  }
  if (!moduleChange && changedChannels.length === 0) throw new EngineeringError('EMPTY_CHANGE_SET', 'The module edit changes nothing.', 'Pass a different description, channel description or engineering unit.')
  // Mark the module as the import target without disturbing any other attribute.
  const open = module.slice(0, current.openEnd)
  const withUse = /\bUse="/u.test(open) ? open.replace(/\bUse="[^"]*"/u, 'Use="Target"') : open.replace(/\s*\/?>$/u, match => ` Use="Target"${match}`)
  module = withUse + module.slice(current.openEnd)
  const controller = /<Controller\b[^>]*>/u.exec(xml)?.[0] ?? '<Controller />'
  const softwareRevision = attr(/<RSLogix5000Content\b[^>]*>/u.exec(xml)?.[0] ?? '', 'SoftwareRevision') ?? '37.00'
  let controllerOpen = controller.replace(/\s*\/>\s*$/u, '>').replace(/\bUse="[^"]*"\s*/u, '')
  controllerOpen = controllerOpen.replace(/>$/u, ' Use="Context">')
  const exportXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<RSLogix5000Content SchemaRevision="1.0" SoftwareRevision="${escape(softwareRevision)}" TargetName="${escape(patch.module)}" TargetType="Module" ContainsContext="true">${controllerOpen}<Modules Use="Context">${module}</Modules></Controller></RSLogix5000Content>\n`
  return {
    xml: exportXml,
    moduleXml: module,
    changes: [{ module: patch.module, description: moduleChange ? (patch.description ?? '') : null, channels: changedChannels }],
  }
}

/** Apply module/channel descriptions through the SDK's partial module import. */
export async function editIoDescriptionsInAcd(acdPath: string, baseline: ProjectSnapshot, patch: IoDescriptionPatch, outputPath: string, exportPath: string, signal?: AbortSignal): Promise<IoDescriptionResult> {
  const built = buildModuleEditExport(baseline.xml, patch)
  const result = await editModulesInAcd(acdPath, baseline, built.xml, patch.module, outputPath, exportPath, signal)
  let applied = false
  if (result.output_path !== null) {
    const after = readModuleDescription(await readFile(exportPath, 'utf8'), patch.module)
    const expected = built.changes[0]
    applied = expected !== undefined
      && (expected.description === null || after.description === expected.description)
      && expected.channels.every(change => {
        const point = after.points.find(entry => entry.operand === change.operand)
        return point !== undefined
          && (change.description === null || point.description === change.description)
          && (change.engineering_units === null || point.engineering_units === change.engineering_units)
      })
  }
  return {
    output_path: result.output_path,
    changes: built.changes,
    before_signature: result.before_signature,
    after_signature: result.after_signature,
    signature_removed: result.signature_removed,
    applied,
    log: result.log,
  }
}
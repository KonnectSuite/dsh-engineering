#!/usr/bin/env node
/**
 * Build the Optix reference tree from the two Rockwell demo projects.
 *
 * `optix_reference` reads `packages/optix/reference/index.json` and the pages
 * beside it. The pages are generated from the published demo projects
 * (`FactoryTalk-Optix/SMT_Demo` and `FactoryTalk-Optix/FeaturesDemo2`, both MIT)
 * so a session can read a real application instead of guessing at a pattern.
 * Source stays verbatim; the censuses are mechanical, never paraphrased.
 *
 * The archives are not committed (2.7 MB and 5.9 MB of zip for ~600 KB of
 * reference), so the generator pins each one by sha256: a re-published upstream
 * refuses loudly instead of silently changing what the agent reads.
 *
 * Usage:
 *   node scripts/gen-optix-reference.mjs [--smt <zip>] [--features <zip>] [--out <dir>]
 *   node scripts/gen-optix-reference.mjs --check
 *
 * `--check` validates the committed tree without the archives (index against
 * pages, budgets, slugs, pins) so CI and a Linux checkout stay green.
 *
 * @module dsh-engineering/scripts/gen-optix-reference
 */

import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'packages', 'optix', 'reference')
const DOWNLOADS = process.env.USERPROFILE === undefined ? '' : join(process.env.USERPROFILE, 'Downloads')

/** The two projects, pinned. A different archive is a different reference. */
export const DEMOS = [
  {
    id: 'smt',
    name: 'SMT_Demo',
    title: 'SMT line demo (Asem)',
    repository: 'FactoryTalk-Optix/SMT_Demo',
    branch: 'main',
    archive: 'SMT_Demo-main.zip',
    sha256: '465bcd090e0a1ba19a7a80f85d4aff3d1d1e8b4dd7a1e816ce317680cb9ccef6',
    bytes: 2682054,
    what:
      'An Asem SMT line for a tradeshow: screens for four resolutions from 4.3 to 21 inch, a simulated line, an MQTT publisher and subscriber, alarm grids, a login button and an FFT view.',
  },
  {
    id: 'features',
    name: 'FeaturesDemo2',
    title: 'Features demo',
    repository: 'FactoryTalk-Optix/FeaturesDemo2',
    branch: 'main',
    archive: 'FeaturesDemo2-main.zip',
    sha256: 'b77694d76a629ed0871d8abf452ecb7d2b1286b3e6fcd7b7554336e9965ec21a',
    bytes: 5948489,
    what:
      'Most of what the product ships: recipes with a store and an edit model, a data logger and CSV export, an alarm banner and grid, users and groups, translations, reports, converters, object-oriented equipment types with behaviours, and an MQTT chat.',
  },
]

/** Page budgets, sized to what a single read returns. */
const PART_BYTES = 9000
const MAX_PAGE_BYTES = 64000
/** The largest subsystem file worth shipping verbatim; screens are censused instead. */
const MODEL_BYTES = 120000

/** A markdown code span, built without nesting template literals. */
const code = value => '`' + value + '`'

/** Print the usage and exit. */
function usage() {
  process.stdout.write(
    [
      'Usage: node scripts/gen-optix-reference.mjs [--smt <zip>] [--features <zip>] [--out <dir>]',
      '       node scripts/gen-optix-reference.mjs --check',
      '',
      'Without arguments the generator reads both archives from %USERPROFILE%\\Downloads.',
      '--check validates the committed tree without the archives.',
      '',
    ].join('\n'),
  )
}

/** Read the command line into the options the run needs. */
function options(argv) {
  const parsed = { check: false, smt: '', features: '', out: OUT }
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index]
    const next = argv[index + 1]
    if (argument === '--check') parsed.check = true
    else if (argument === '--smt' && next !== undefined) {
      parsed.smt = next
      index += 1
    } else if (argument === '--features' && next !== undefined) {
      parsed.features = next
      index += 1
    } else if (argument === '--out' && next !== undefined) {
      parsed.out = next
      index += 1
    } else if (argument === '--help' || argument === '-h') {
      usage()
      process.exit(0)
    } else {
      process.stderr.write(`Unknown argument: ${argument}\n`)
      usage()
      process.exit(2)
    }
  }
  return parsed
}

/** sha256 of a file. */
function hashFile(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

/** Extract a zip with the tar Windows ships; fall back to PowerShell. */
function extract(zip, destination) {
  const tar = spawnSync('tar', ['-xf', zip, '-C', destination], { encoding: 'utf8' })
  if (tar.status === 0) return
  const script = "Expand-Archive -LiteralPath '" + zip + "' -DestinationPath '" + destination + "' -Force"
  const powershell = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { encoding: 'utf8' })
  if (powershell.status !== 0) {
    throw new Error('cannot extract ' + zip + ': ' + ((tar.stderr ?? '').trim() || (powershell.stderr ?? '').trim()))
  }
}

/** Every file under a folder, relative and POSIX-style, with its size. */
function walk(folder, prefix = '') {
  const rows = []
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const name = prefix === '' ? entry.name : prefix + '/' + entry.name
    if (entry.isDirectory()) rows.push(...walk(join(folder, entry.name), name))
    else if (entry.isFile()) rows.push({ path: name, bytes: statSync(join(folder, entry.name)).size })
  }
  return rows.sort((left, right) => left.path.localeCompare(right.path))
}

/** True when a path is a screen, a template or the presentation engine, not a subsystem. */
function isScreenPath(path) {
  return (
    path.includes('/UI/Screens/') ||
    path.includes('NavigationSystem') ||
    path.includes('/UI/Templates/') ||
    path.endsWith('/UI/UI.yaml') ||
    path === 'Nodes/UI/UI.yaml'
  )
}

/** Strip the node ids the format carries and nothing else. */
export function stripIds(text) {
  return text
    .replace(/\r\n/gu, '\n')
    .split('\n')
    .filter(line => !/^\s*-?\s*Id:\s/gu.test(line))
    .join('\n')
}

/** Turn prose into a slug: lower case, words, single dashes. */
export function slugify(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/gu, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, '-')
    .replace(/^-+|-+$/gu, '')
}

/** The names a reader would search for inside one C# class. */
export function symbolsOf(source) {
  const wanted = [
    'Project.Current',
    'LogicObject',
    'Owner',
    'Session',
    'Log.Error',
    'Log.Info',
    'Alarm',
    'Event',
    'DataLogger',
    'DataStore',
    'Store',
    'Query',
    'OpcUa',
    'MqttClient',
    'MqttBroker',
    'PeriodicTask',
    'RemoteVariableSynchronizer',
    'Translate',
    'DialogType',
    'PanelLoader',
    'NavigationPanel',
    'RecipeSchema',
    'DynamicLink',
    'ExportMethod',
    'GetAlias',
    'ExecuteMethod',
    'OpenDialog',
    'ChangeUserResultCode',
    'AuthenticationMode',
  ]
  return wanted.filter(symbol => source.includes(symbol)).sort()
}

/** A short, mechanical description of one class: what it derives from and exports. */
export function describeClass(source, fallbackName = '') {
  const declaration = /public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)\s*:\s*([A-Za-z_][A-Za-z0-9_.<>]*)/u.exec(source)
  const exported = [...source.matchAll(/\[ExportMethod\][\s\S]{0,200}?public\s+[A-Za-z_<>[\], .]+\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/gu)].map(match => match[1])
  const overrides = [...source.matchAll(/public\s+override\s+[A-Za-z_<>[\], .]+\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/gu)].map(match => match[1])
  return {
    name: declaration === null ? fallbackName : declaration[1],
    base: declaration === null ? '' : declaration[2],
    exported: [...new Set(exported)].sort(),
    overrides: [...new Set(overrides)].sort(),
  }
}

/**
 * Split text into parts near the budget, preferring a blank line.
 *
 * A code or YAML fence that ran across two parts would render as a broken block,
 * so every part is built with its own fence by the caller; this only decides where
 * one part ends.
 */
export function splitBody(body, limit = PART_BYTES) {
  if (Buffer.byteLength(body, 'utf8') <= limit) return [body]
  const parts = []
  let current = []
  let bytes = 0
  let lastBlank = -1
  for (const line of body.split('\n')) {
    const size = Buffer.byteLength(line + '\n', 'utf8')
    if (bytes + size > limit && current.length > 0) {
      const cut = lastBlank > 0 && lastBlank < current.length - 1 ? lastBlank + 1 : current.length
      parts.push(current.slice(0, cut).join('\n'))
      current = current.slice(cut)
      bytes = Buffer.byteLength(current.join('\n'), 'utf8')
      lastBlank = -1
    }
    if (line.trim() === '') lastBlank = current.length
    current.push(line)
    bytes += size
  }
  if (current.length > 0) parts.push(current.join('\n'))
  return parts
}

/**
 * One fenced source page, or a run of them when the source does not fit one read.
 *
 * @param build - `(part, index, total) => body` so each part repeats its header.
 * @returns The pages, one per part.
 */
function fencedPages({ section, demo, baseSlug, title, content, language, build, topics, symbols, source }) {
  const parts = splitBody(content)
  return parts.map((part, index) => {
    const suffix = index === 0 ? '' : '-part' + (index + 1)
    const heading = parts.length === 1 ? title : title + ' (part ' + (index + 1) + ' of ' + parts.length + ')'
    const body = build(part, index, parts.length) + '\n'
    return page({
      section,
      demo: demo.id,
      slug: baseSlug + suffix,
      title: heading,
      body,
      topics,
      symbols,
      source,
      language,
      part: index + 1,
      total: parts.length,
    })
  })
}

/**
 * Parse the small YAML subset the project files use.
 *
 * These files are `Key: value` lines indented by spaces, with `- Name:` opening a
 * node. The dialect in them has no block scalars and no anchors, so a stack of
 * indents is enough and no dependency is needed.
 * @returns The root node, `{ name, attributes, children }`.
 */
export function parseNodes(text) {
  const root = { name: '', attributes: {}, children: [] }
  const stack = [{ indent: -2, node: root }]
  for (const raw of text.replace(/\r\n/gu, '\n').split('\n')) {
    if (raw.trim() === '' || raw.trim().startsWith('#')) continue
    const indent = raw.length - raw.trimStart().length
    const line = raw.trim()
    const item = line.startsWith('- ')
    const body = item ? line.slice(2) : line
    const separator = body.indexOf(': ')
    const key = separator < 0 ? body.replace(/:$/u, '') : body.slice(0, separator)
    const value = separator < 0 ? '' : body.slice(separator + 2).replace(/^"(.*)"$/u, '$1')
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop()
    const parent = stack[stack.length - 1].node
    if (!item) {
      // A bare `Key: value` line belongs to the node that is open at this indent:
      // the file's own fields before the first `- `, or a `- Name:` node's fields.
      parent.attributes[key] = value
      continue
    }
    const node = { name: '', attributes: { [key]: value }, children: [], parent }
    if (key === 'Name') node.name = value
    parent.children.push(node)
    stack.push({ indent, node })
  }
  return root
}

/** Walk a parsed tree depth-first, parents before children. */
function everyNode(node, visit) {
  for (const child of node.children) {
    visit(child)
    everyNode(child, visit)
  }
}

/** The first child with this name, or undefined. */
function childNamed(node, name) {
  return node.children.find(child => child.name === name)
}

/** The numeric value of a child variable, or undefined. */
function numberChild(node, name) {
  const child = childNamed(node, name)
  if (child === undefined) return undefined
  const parsed = Number.parseFloat(child.attributes.Value ?? '')
  return Number.isFinite(parsed) ? parsed : undefined
}

/** A markdown table from a head row and body rows. */
function table(head, rows) {
  const lines = ['| ' + head.join(' | ') + ' |', '| ' + head.map(() => '---').join(' | ') + ' |']
  for (const row of rows) lines.push('| ' + row.join(' | ') + ' |')
  return lines.join('\n')
}

/** One page as the index sees it. */
function page({ section, demo, slug, title, body, topics, symbols, source, part = 1, total = 1 }) {
  return {
    entry: {
      slug,
      title,
      section,
      demo,
      file: slug.split('/').join('--') + '.md',
      bytes: Buffer.byteLength(body, 'utf8'),
      part,
      parts: total,
      topics,
      symbols,
      source,
    },
    body,
  }
}

/** The page header every source page carries, so provenance travels with it. */
function header(title, demo, sourcePath) {
  return [
    '# ' + title,
    '',
    '- Demo: ' + code(demo.name) + ' (' + demo.repository + '@' + demo.branch + ', MIT)',
    '- Source: ' + code(sourcePath),
    '- Archive sha256 ' + code(demo.sha256.slice(0, 16) + '...'),
  ].join('\n') + '\n\n'
}

/** Build one page per NetLogic class, split when one read cannot return it. */
function netlogicPages(demo, files, read) {
  const pages = []
  for (const file of files.filter(entry => entry.path.endsWith('.cs'))) {
    const source = read(file.path).replace(/\r\n/gu, '\n').replace(/\n+$/u, '')
    const described = describeClass(source, basename(file.path, '.cs'))
    const topics = [...new Set([demo.id, 'netlogic', 'csharp', ...slugify(described.name).split('-')])].filter(topic => topic.length > 2)
    pages.push(
      ...fencedPages({
        section: 'netlogic',
        demo,
        baseSlug: 'netlogic/' + demo.id + '-' + slugify(described.name),
        title: described.name,
        content: source,
        language: 'csharp',
        topics,
        symbols: symbolsOf(source),
        source: file.path,
        build: (part, index, total) => {
          const bullets = [
            '- Class: ' + code(described.name + (described.base === '' ? '' : ' : ' + described.base)),
            described.exported.length > 0 ? '- Export methods: ' + described.exported.map(method => code(method)).join(', ') : '- Export methods: none',
            described.overrides.length > 0 ? '- Lifecycle overrides: ' + described.overrides.map(method => code(method)).join(', ') : '',
            total > 1 ? '- Part ' + (index + 1) + ' of ' + total + ': the class continues in the next page.' : '',
          ].filter(line => line !== '')
          return [header(described.name + ' (NetLogic)', demo, file.path), ...bullets, '', '```csharp', part, '```', ''].join('\n')
        },
      }),
    )
  }
  return pages
}

/** Build one page per subsystem file, the ids stripped. */
function modelPages(demo, files, read) {
  const pages = []
  for (const file of files) {
    const raw = read(file.path)
    const stripped = stripIds(raw).replace(/\n+$/u, '')
    if (Buffer.byteLength(stripped, 'utf8') > MODEL_BYTES) continue
    const root = parseNodes(raw)
    const kinds = new Map()
    let counted = 0
    everyNode(root, node => {
      counted += 1
      const type = node.attributes.Type ?? node.attributes.Supertype
      if (type !== undefined) kinds.set(type, (kinds.get(type) ?? 0) + 1)
    })
    const census = [...kinds.entries()].sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0])).slice(0, 8)
    const stem = basename(file.path, '.yaml')
    pages.push(
      ...fencedPages({
        section: 'model',
        demo,
        baseSlug: 'model/' + demo.id + '-' + slugify(file.path.replace(/^Nodes\//u, '').replace(/\.yaml$/u, '')),
        title: file.path,
        content: stripped,
        language: 'yaml',
        topics: [demo.id, 'model', ...slugify(stem).split('-')],
        symbols: census.map(row => row[0]).slice(0, 10),
        source: file.path,
        build: (part, index, total) => {
          const bullets = [
            '- Root: ' + code(root.name || '(file)') + ' (' + (root.attributes.Type ?? 'unknown') + ')',
            '- Nodes: ' + counted,
            '- Most common types: ' + census.map(row => row[0] + ' ' + row[1]).join(', '),
            total > 1 ? '- Part ' + (index + 1) + ' of ' + total + ': the file continues in the next page.' : '',
          ].filter(line => line !== '')
          return [header(file.path + ' (subsystem)', demo, file.path), ...bullets, '', '```yaml', part, '```', ''].join('\n')
        },
      }),
    )
  }
  return pages
}

/** True when a node is drawn as a surface: a screen or a dialog box. */
function isSurface(node) {
  return /(Screen|Dialog)/u.test(node.attributes.Supertype ?? '')
}

/** Quiz one screen node: how it is built, not where each pixel sits. */
function screenCensus(screen) {
  const kinds = new Map()
  const bindings = []
  const columns = new Map()
  const rows = new Map()
  let nodes = 0
  everyNode(screen, node => {
    nodes += 1
    const type = node.attributes.Type === undefined ? node.attributes.Supertype ?? '(untyped)' : node.attributes.Type
    kinds.set(type, (kinds.get(type) ?? 0) + 1)
    if (type === 'DynamicLink') {
      // A DynamicLink hangs under a `Source0` variable, whose parent is the widget
      // property that actually reads the linked path (`Text`, `FillColor`, …).
      const holder = node.parent
      const owner = holder === undefined ? undefined : holder.name === 'Source0' ? holder.parent : holder
      bindings.push((owner === undefined ? '?' : owner.name) + ' <- ' + (node.attributes.Value ?? '(linked)'))
    }
    const left = numberChild(node, 'Left')
    const top = numberChild(node, 'Top')
    if (left !== undefined) columns.set(left, (columns.get(left) ?? 0) + 1)
    if (top !== undefined) rows.set(top, (rows.get(top) ?? 0) + 1)
  })
  const most = (map, limit) =>
    [...map.entries()]
      .sort((left, right) => right[1] - left[1] || left[0] - right[0])
      .slice(0, limit)
      .map(row => String(row[0]))
  return { nodes, kinds, bindings, columns: most(columns, 12), rows: most(rows, 12) }
}

/** Build one page per screen file. */
function screenPages(demo, files, read) {
  const pages = []
  for (const file of files) {
    const raw = read(file.path)
    const root = parseNodes(raw)
    const nested = root.children.filter(child => isSurface(child))
    const surfaces = nested.length > 0 ? nested : isSurface(root) ? [root] : []
    if (surfaces.length === 0) continue
    const lines = [header(file.path + ' (screens)', demo, file.path), '']
    const topics = new Set([demo.id, 'screen', 'layout'])
    const symbols = new Set()
    for (const surface of surfaces) {
      const name = surface.name === '' ? root.attributes.Name ?? basename(file.path, '.yaml') : surface.name
      const census = screenCensus(surface)
      for (const kind of census.kinds.keys()) symbols.add(kind)
      const width = numberChild(surface, 'Width')
      const height = numberChild(surface, 'Height')
      lines.push('## ' + name + (width === undefined ? '' : ' - ' + width + ' x ' + (height ?? '?')))
      lines.push('')
      lines.push('Nodes: ' + census.nodes + '. Distinct widget types: ' + census.kinds.size + '.')
      lines.push('')
      lines.push(
        table(
          ['Widget type', 'Count'],
          [...census.kinds.entries()]
            .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
            .slice(0, 18)
            .map(row => [code(row[0]), String(row[1])]),
        ),
      )
      if (census.columns.length > 0) {
        lines.push('')
        lines.push('Layout columns (Left): ' + census.columns.join(', '))
        lines.push('')
        lines.push('Layout rows (Top): ' + census.rows.join(', '))
      }
      if (census.bindings.length > 0) {
        lines.push('')
        lines.push('Bindings (DynamicLink targets):')
        lines.push('')
        for (const binding of census.bindings.slice(0, 40)) lines.push('- ' + binding)
        if (census.bindings.length > 40) lines.push('- ... ' + (census.bindings.length - 40) + ' more')
      }
      lines.push('')
      topics.add(slugify(name))
    }
    const stem = basename(file.path, '.yaml')
    pages.push(
      page({
        section: 'screens',
        demo: demo.id,
        slug: 'screens/' + demo.id + '-' + slugify(file.path.replace(/^Nodes\/UI\//u, '').replace(/\.yaml$/u, '')),
        title: stem + ' screens (' + demo.name + ')',
        body: lines.join('\n').replace(/\n+$/u, '') + '\n',
        topics: [...topics],
        symbols: [...symbols].slice(0, 14),
        source: file.path,
      }),
    )
  }
  return pages
}

/** Build the manifest page: what the archive is, and what it contains. */
function manifestPage(demo, files, read) {
  const byExtension = new Map()
  let bytes = 0
  for (const file of files) {
    bytes += file.bytes
    const extension = extname(file.path) === '' ? '(none)' : extname(file.path).toLowerCase()
    const row = byExtension.get(extension) ?? { count: 0, bytes: 0 }
    row.count += 1
    row.bytes += file.bytes
    byExtension.set(extension, row)
  }
  const yaml = files.filter(file => file.path.endsWith('.yaml'))
  const classes = files.filter(file => file.path.endsWith('.cs'))
  const readme = files.find(file => /readme\.md$/iu.test(file.path))
  const licence = files.find(file => /(^|\/)license$/iu.test(file.path))
  const firstPara =
    readme === undefined
      ? ''
      : read(readme.path)
          .replace(/\r\n/gu, '\n')
          .split('\n')
          .map(line => line.trim())
          .find(line => line !== '' && !line.startsWith('#') && !line.startsWith('![') && !line.startsWith('<') && !line.startsWith('|'))
  const body = [
    header(demo.title, demo, demo.name + '/'),
    demo.what,
    '',
    '## Provenance',
    '',
    table(
      ['Field', 'Value'],
      [
        ['Repository', code('https://github.com/' + demo.repository)],
        ['Branch', code(demo.branch)],
        ['Archive', code(demo.archive)],
        ['Archive bytes', demo.bytes.toLocaleString('en-US')],
        ['Archive sha256', code(demo.sha256)],
        ['Unpacked', files.length + ' files, ' + bytes.toLocaleString('en-US') + ' bytes'],
        ['Licence', licence === undefined ? 'MIT (see the repository)' : 'MIT, shipped as ' + code('LICENSE-' + demo.name + '.md')],
      ],
    ),
    '',
    '## Contents',
    '',
    table(
      ['Extension', 'Files', 'Bytes'],
      [...byExtension.entries()]
        .sort((left, right) => right[1].bytes - left[1].bytes)
        .slice(0, 12)
        .map(row => [code(row[0]), String(row[1].count), row[1].bytes.toLocaleString('en-US')]),
    ),
    '',
    'NetLogic classes: ' + classes.length + ' (' + classes.reduce((total, file) => total + file.bytes, 0).toLocaleString('en-US') + ' bytes). YAML files: ' + yaml.length + '.',
    '',
    '## Subsystems',
    '',
    ...yaml
      .filter(file => file.path.startsWith('Nodes/') && !isScreenPath(file.path))
      .map(file => '- ' + code(file.path) + ' (' + (file.bytes / 1024).toFixed(1) + ' KB)'),
    '',
    firstPara === undefined ? '' : '## What the repository says',
    '',
    firstPara === undefined ? '' : '> ' + firstPara,
    '',
  ].join('\n')
  return page({
    section: 'manifest',
    demo: demo.id,
    slug: 'manifest/' + demo.id,
    title: demo.title + ' - what is in the archive',
    body: body + '\n',
    topics: [demo.id, 'demo', 'overview', 'manifest'],
    symbols: [demo.name],
    source: demo.name + '/',
  })
}

/** Read one demo's archive into the pages it contributes. */
function demoPages(demo, zip, workspace) {
  const bytes = statSync(zip).size
  const digest = hashFile(zip)
  if (digest !== demo.sha256) {
    throw new Error(
      demo.archive +
        ': sha256 ' +
        digest +
        ' does not match the pin ' +
        demo.sha256 +
        '. A re-published archive is a new reference: change DEMOS in this script and SOURCE.json deliberately.',
    )
  }
  const folder = join(workspace, demo.id)
  mkdirSync(folder, { recursive: true })
  extract(zip, folder)
  const root = join(folder, demo.name + '-main')
  if (!existsSync(root)) throw new Error('extracted ' + demo.archive + ' has no ' + demo.name + '-main folder')
  const all = walk(root)
  const read = path => readFileSync(join(root, path), 'utf8')
  const yaml = all.filter(file => file.path.endsWith('.yaml'))
  const subsystem = yaml.filter(file => file.path.startsWith('Nodes/') && !isScreenPath(file.path))
  const screens = yaml.filter(file => file.path.includes('/UI/Screens/'))
  const pages = [
    manifestPage(demo, all, read),
    ...netlogicPages(demo, all, read),
    ...modelPages(demo, subsystem, read),
    ...screenPages(demo, screens, read),
  ].map(row => ({ ...row, entry: { ...row.entry, archive_sha256: digest } }))
  return { demo, bytes, digest, pages }
}

/** Write one page. The builder already split it, so nothing here re-splits. */
function writePage(folder, entry, body) {
  writeFileSync(join(folder, entry.file), body, 'utf8')
  return entry
}

/** Validate the committed tree without the archives. */
function check(out) {
  const indexPath = join(out, 'index.json')
  const sourcePath = join(out, 'SOURCE.json')
  for (const path of [indexPath, sourcePath]) {
    if (!existsSync(path)) throw new Error(relative(ROOT, path) + ' is missing; run the generator')
  }
  const index = JSON.parse(readFileSync(indexPath, 'utf8'))
  const source = JSON.parse(readFileSync(sourcePath, 'utf8'))
  const problems = []
  if (!Array.isArray(index)) problems.push('index.json is not an array of pages')
  const seen = new Set()
  for (const entry of index) {
    if (seen.has(entry.slug)) problems.push('duplicate slug ' + entry.slug)
    seen.add(entry.slug)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/u.test(entry.slug)) problems.push('slug ' + entry.slug + ' is not section/kebab-case')
    if (!existsSync(join(out, 'pages', entry.file))) problems.push(entry.slug + ': missing pages/' + entry.file)
    if (entry.bytes > MAX_PAGE_BYTES) problems.push(entry.slug + ': ' + entry.bytes + ' bytes exceeds ' + MAX_PAGE_BYTES)
    for (const field of ['title', 'section', 'demo', 'file', 'topics', 'symbols', 'source']) {
      if (entry[field] === undefined) problems.push(entry.slug + ': no ' + field)
    }

    if (entry.archive_sha256 === undefined) problems.push(entry.slug + ': no archive_sha256')
  }
  for (const demo of DEMOS) {
    const recorded = (source.demos ?? []).find(row => row.id === demo.id)
    if (recorded === undefined) problems.push('SOURCE.json has no ' + demo.id + ' entry')
    else if (recorded.sha256 !== demo.sha256) problems.push('SOURCE.json sha256 for ' + demo.id + ' does not match the script pin')
    else if (recorded.pages !== index.filter(entry => entry.demo === demo.id).length) problems.push('SOURCE.json page count for ' + demo.id + ' is stale')
  }
  const claimed = new Set(index.map(entry => entry.file))
  for (const file of readdirSync(join(out, 'pages'))) {
    if (!claimed.has(file)) problems.push('pages/' + file + ' is not in the index')
  }
  if (problems.length > 0) throw new Error('reference check failed:\n' + problems.join('\n'))
  const counts = {}
  for (const entry of index) counts[entry.section] = (counts[entry.section] ?? 0) + 1
  process.stdout.write(
    'gen-optix-reference: in date - ' +
      index.length +
      ' pages (' +
      Object.entries(counts)
        .map(([section, count]) => section + ' ' + count)
        .join(', ') +
      '), ' +
      source.pages_bytes +
      ' bytes, pins match\n',
  )
}

/** Build everything, write it, and report what was written. */
function generate(parsed) {
  const smt = parsed.smt === '' ? join(DOWNLOADS, DEMOS[0].archive) : parsed.smt
  const features = parsed.features === '' ? join(DOWNLOADS, DEMOS[1].archive) : parsed.features
  for (const path of [smt, features]) {
    if (!existsSync(path)) {
      throw new Error(path + ' is missing. Pass --smt <zip> --features <zip>, or download ' + basename(path) + ' from github.com/FactoryTalk-Optix.')
    }
  }
  const workspace = mkdtempSync(join(tmpdir(), 'optix-reference-'))
  try {
    const built = [demoPages(DEMOS[0], smt, workspace), demoPages(DEMOS[1], features, workspace)]
    const pages = built.flatMap(row => row.pages)
    const folder = join(parsed.out, 'pages')
    rmSync(folder, { recursive: true, force: true })
    mkdirSync(folder, { recursive: true })
    let bytes = 0
    const entries = []
    for (const row of pages) {
      if (row.entry.bytes > MAX_PAGE_BYTES) {
        throw new Error(row.entry.slug + ' is ' + row.entry.bytes + ' bytes; a page above ' + MAX_PAGE_BYTES + ' needs a different split')
      }
      entries.push(writePage(folder, row.entry, row.body))
      bytes += row.entry.bytes
    }
    entries.sort((left, right) => left.section.localeCompare(right.section) || left.slug.localeCompare(right.slug))
    const digest = createHash('sha256').update(entries.map(entry => entry.slug + ':' + entry.bytes).join('\n')).digest('hex')
    const sections = {}
    for (const entry of entries) sections[entry.section] = (sections[entry.section] ?? 0) + 1
    writeFileSync(
      join(parsed.out, 'SOURCE.json'),
      JSON.stringify(
        {
          schema: 1,
          generated_by: 'scripts/gen-optix-reference.mjs',
          digest,
          pages: entries.length,
          pages_bytes: bytes,
          sections,
          demos: built.map(row => ({
            id: row.demo.id,
            name: row.demo.name,
            repository: row.demo.repository,
            branch: row.demo.branch,
            archive: row.demo.archive,
            bytes: row.bytes,
            sha256: row.digest,
            pages: row.pages.length,
          })),
        },
        null,
        2,
      ) + '\n',
      'utf8',
    )
    writeFileSync(join(parsed.out, 'index.json'), JSON.stringify(entries, null, 2) + '\n', 'utf8')
    for (const row of built) {
      const licence = join(workspace, row.demo.id, row.demo.name + '-main', 'LICENSE')
      if (existsSync(licence)) {
        writeFileSync(join(parsed.out, 'LICENSE-' + row.demo.name + '.md'), readFileSync(licence, 'utf8').replace(/\r\n/gu, '\n'), 'utf8')
      }
    }
    process.stdout.write(
      'gen-optix-reference: ' +
        entries.length +
        ' pages (' +
        Object.entries(sections)
          .map(([section, count]) => section + ' ' + count)
          .join(', ') +
        '), ' +
        bytes +
        ' bytes, ' +
        built.length +
        ' demos, written to ' +
        (relative(ROOT, parsed.out) || '.') +
        '\n',
    )
  } finally {
    rmSync(workspace, { recursive: true, force: true })
  }
}

if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) {
  const parsed = options(process.argv.slice(2))
  try {
    if (parsed.check) check(parsed.out)
    else generate(parsed)
  } catch (error) {
    process.stderr.write((error instanceof Error ? error.message : String(error)) + '\n')
    process.exitCode = 1
  }
}
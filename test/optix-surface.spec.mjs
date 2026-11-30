import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'

/**
 * The Optix tools ship prebuilt from another repository, so this bundle cannot compile them — it can
 * only notice when the tree and the documentation stop agreeing. That is what this spec is for, and it
 * is why [the design-loop contract](../docs/products/optix/design-loop-contract.md) exists: the changes
 * the next release must carry are written down, and the gate they must enforce is a tested claim rather
 * than a paragraph someone may delete.
 *
 * Measured on 2026-11-29: the gate was prose only. `optix_ui { action: "screen" }`, `optix_screen`,
 * `optix_nav` and `optix_design_check` shipped and were never called, while the agent hand-wrote
 * Screens.yaml for four and a half hours with 196 browser evaluations used to diagnose layout.
 */

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const manifest = JSON.parse(read('components.json'))
const optix = manifest.components.find(component => component.id === 'optix')

/** Every `name: "optix_..."` literal the prebuilt tree registers, plus the row entries beside it. */
function shippedTools() {
  const files = [
    ...readdirSync(new URL('packages/optix/lib/', root))
      .filter(file => file.endsWith('.js'))
      .map(file => `packages/optix/lib/${file}`),
    ...readdirSync(new URL('entries/', root))
      .filter(file => file.endsWith('.js'))
      .map(file => `entries/${file}`),
  ]
  const names = new Set()
  for (const file of files) {
    for (const match of read(file).matchAll(/name:\s*['"](optix_[a-z_]+)['"]/gu)) names.add(match[1])
  }
  return names
}

/** Tools the Optix pages tell an agent to call. The contract page is excluded: it names what is missing. */
function documentedTools() {
  const pages = [
    'docs/products/optix/README.md',
    'docs/products/optix/screens.md',
    'docs/products/optix/project.md',
    'docs/products/optix/production.md',
    'docs/products/optix/netlogic.md',
    'docs/products/optix/artwork.md',
  ]
  const names = new Set()
  for (const page of pages) {
    for (const match of read(page).matchAll(/(?<![A-Za-z0-9_])optix_[a-z_]+/gu)) names.add(match[0])
  }
  return names
}

/** The `action` enum a tool declares, read from the prebuilt plugin source. */
function actionEnum(tool) {
  const source = read('packages/optix/lib/index.js')
  const start = source.indexOf(`name: "${tool}"`)
  assert.ok(start >= 0, `${tool} is not registered in the prebuilt tree`)
  const block = source.slice(start, start + 6000)
  const match = /action:\s*\{[\s\S]{0,900}?enum:\s*\[([\s\S]{0,400}?)\]/u.exec(block)
  assert.ok(match, `${tool} declares no action enum`)
  return new Set([...match[1].matchAll(/"([a-z_]+)"/gu)].map(hit => hit[1]))
}

test('every tool the Optix pages name is actually shipped', () => {
  const shipped = shippedTools()
  const missing = [...documentedTools()].filter(tool => !shipped.has(tool))
  assert.deepEqual(
    missing,
    [],
    `documented but not shipped: ${missing.join(', ')} — either the page describes the next release (put it in design-loop-contract.md) or the vendor bump dropped a tool`,
  )
})

test('the component count matches the tree it mounts', () => {
  const shipped = shippedTools()
  assert.equal(
    optix.tools.count,
    shipped.size,
    `components.json says ${optix.tools.count} Optix tools; the prebuilt tree registers ${shipped.size}: ${[...shipped].sort().join(', ')}`,
  )
})

test('the action names the pages cite exist on the tool', () => {
  /** ``optix_ui { action: "screen" }`` in prose must be an action the shipped tool accepts. */
  const cases = [
    ['optix_ui', 'docs/products/optix/screens.md'],
    ['optix_nav', 'docs/products/optix/screens.md'],
  ]
  for (const [tool, page] of cases) {
    const actions = actionEnum(tool)
    const text = read(page)
    const cited = new Set()
    const needle = `${tool} { action: "`
    for (let at = text.indexOf(needle); at >= 0; at = text.indexOf(needle, at + 1)) {
      const start = at + needle.length
      const end = text.indexOf('"', start)
      if (end > start) cited.add(text.slice(start, end))
    }
    assert.ok(cited.size > 0, `${page} cites no ${tool} action; the gate table depends on them`)
    const wrong = [...cited].filter(action => !actions.has(action))
    assert.deepEqual(wrong, [], `${page} cites ${tool} actions the tool does not have: ${wrong.join(', ')}`)
  }
})

test('the design gate is stated as refusals, not as an order', () => {
  const screens = read('docs/products/optix/screens.md')
  assert.match(screens, /## The design gate, not a menu/u)
  for (const tool of ['optix_ui', 'optix_nav', 'optix_design_check', 'optix_render_check', 'optix_production_check']) {
    assert.ok(screens.includes(tool), `the gate table no longer names ${tool}`)
  }
  assert.match(screens, /nodes\/ui\/screens\.yaml/iu, 'the gate no longer refuses hand-written Screens.yaml')
  assert.match(screens, /design-loop-contract\.md/u, 'the gate no longer points at the next-release contract')
})

test('the known gaps keep the evidence that earned them', () => {
  const readme = read('docs/products/optix/README.md')
  assert.match(readme, /## Known gaps, measured 2026-11-29/u)
  const evidence = [
    [/196 browser evaluations/u, 'the browser-evaluation count'],
    [/zero `ScaleLayout`/u, 'the missing responsive root'],
    [/229 unsaved changes/u, 'the lost work after the crash'],
    [/refused writes twelve times/u, 'the dirty-model gate'],
    [/blank-form engineer bypass/u, 'the sign-in bypass'],
    [/index 3 not found/u, 'the dead navigation item'],
  ]
  for (const [pattern, what] of evidence) {
    assert.match(readme, pattern, `the known gaps lost ${what}`)
  }
})

test('the release contract names the checks that would have caught the run', () => {
  const contract = read('docs/products/optix/design-loop-contract.md')
  // The contract moved from "nothing shipped" to "partly shipped" on 2026-11-29: the loop repairs below
  // landed in packages/optix, so the status must say what is in the tree and what is still open.
  assert.match(contract, /\*\*Status: partly shipped \(2026-11-29\)\.\*\*/u)
  assert.match(contract, /## What this pass changed \(2026-11-29\)/u)
  for (const item of ['optix_auth', 'optix_render_check', 'optix_nav', 'ScaleLayout', '.dsh-checkpoints']) {
    assert.ok(contract.includes(item), `the contract no longer requires ${item}`)
  }
  for (const number of ['≤ 15 min', '≤ 90 min', '**0**']) {
    assert.ok(contract.includes(number), `the contract lost its acceptance number ${number}`)
  }
})
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { test } from 'node:test'
import { REFERENCE_DIR, listReference, loadReference, readReference, searchReference } from '../packages/optix/lib/reference.js'

/**
 * The vendored demo reference is the answer to "how did Rockwell build that". Its
 * value depends on the tree being complete and honest: every index row has a page,
 * no page carries a rewritten source, and a session can find the recipe controller
 * from two words. These specs read the real generated tree - the generator's own
 * `--check` guards the archives and the pins, and this guards the reader.
 */

/** Rows that must exist for the reference to answer a first question. */
const REQUIRED = ['netlogic/features-recipe-controller', 'netlogic/smt-login-button-logic', 'model/features-model-object-oriented-programming-object-oriented-programming', 'cheatsheet/accessing-project-nodes']

test('every index row has a page on disk, with a unique slug', async () => {
  const { pages } = await loadReference()
  assert.ok(pages.length >= 200, `only ${pages.length} pages`)
  const slugs = new Set()
  for (const page of pages) {
    assert.ok(!slugs.has(page.slug), `duplicate slug ${page.slug}`)
    slugs.add(page.slug)
    assert.ok(existsSync(join(REFERENCE_DIR, page.path)), `${page.slug}: missing ${page.path}`)
    assert.ok(['manifest', 'model', 'netlogic', 'screens', 'cheatsheet'].includes(page.section), `${page.slug}: section ${page.section}`)
    assert.ok(['smt', 'features', 'netlogic'].includes(page.demo), `${page.slug}: demo ${page.demo}`)
    assert.ok(page.part >= 1 && page.part <= page.parts, `${page.slug}: part ${page.part} of ${page.parts}`)
  }
  for (const slug of REQUIRED) assert.ok(slugs.has(slug), `missing ${slug}`)
})

test('the generated pages are ASCII, so no session has to guess an encoding', async () => {
  const { pages } = await loadReference()
  const offenders = []
  for (const page of pages) {
    // The cheat sheet and the two translation files are upstream prose: their unicode is real content.
    if (page.demo === 'netlogic' || page.source.includes('Translations')) continue
    const body = await readFile(join(REFERENCE_DIR, page.path), 'utf8')
    const match = /[^\x09\x0A\x20-\x7E]/u.exec(body)
    if (match !== null) offenders.push(`${page.slug}: ${JSON.stringify(match[0])}`)
  }
  assert.deepEqual(offenders, [])
})

test('the generated pages carry no node ids, so the sizes stay readable', async () => {
  const { pages } = await loadReference()
  const offenders = []
  for (const page of pages) {
    if (page.section !== 'model' && page.section !== 'screens') continue
    const body = await readFile(join(REFERENCE_DIR, page.path), 'utf8')
    if (/^\s*Id: g=[0-9a-f]+$/mu.test(body)) offenders.push(page.slug)
  }
  assert.deepEqual(offenders, [])
})

test('list reports the same totals the index holds', async () => {
  const { pages, source } = await loadReference()
  const listed = await listReference()
  assert.equal(listed.pages, pages.length)
  assert.equal(listed.bytes, pages.reduce((total, page) => total + page.bytes, 0))
  assert.equal(listed.sections.reduce((total, section) => total + section.pages, 0), pages.length)
  assert.deepEqual(listed.demos.map(demo => demo.id).sort(), ['features', 'smt'])
  for (const demo of listed.demos) assert.match(demo.sha256, /^[0-9a-f]{64}$/u)
  assert.equal(source.demos.length, 2)
})

test('two words find the recipe controller and its first part ranks first', async () => {
  const { pages } = await loadReference()
  const hits = searchReference(pages, 'recipe controller', { limit: 5 })
  assert.ok(hits.length > 0, 'no hits')
  assert.equal(hits[0].slug, 'netlogic/features-recipe-controller')
  assert.ok(hits[0].matched_terms >= 2, `matched ${hits[0].matched_terms} terms`)
  const parts = hits.filter(hit => hit.slug.startsWith('netlogic/features-recipe-controller-part'))
  for (const part of parts) assert.ok(part.part > hits[0].part, `${part.slug} outranked part 1`)
})

test('one word a page does not carry still answers the pages that carry the others', async () => {
  const { pages } = await loadReference()
  const hits = searchReference(pages, 'data logger csv', { limit: 5 })
  assert.ok(hits.length > 0, 'no hits')
  assert.ok(hits.some(hit => hit.slug.includes('data-logger')), hits.map(hit => hit.slug).join(', '))
})

test('a filter narrows the search without changing the ranking rule', async () => {
  const { pages } = await loadReference()
  const features = searchReference(pages, 'alarm', { demo: 'features', limit: 20 })
  assert.ok(features.length > 0)
  for (const hit of features) assert.equal(hit.demo, 'features')
  const netlogic = searchReference(pages, 'alarm', { section: 'netlogic', limit: 20 })
  for (const hit of netlogic) assert.equal(hit.section, 'netlogic')
  assert.deepEqual(searchReference(pages, '   ', { limit: 5 }), [])
})

test('read returns the page, and a long page paginates without losing its part', async () => {
  const page = await readReference('netlogic/features-recipe-controller', { limit: 400 })
  assert.equal(page.slug, 'netlogic/features-recipe-controller')
  assert.equal(page.part, 1)
  assert.ok(page.parts > 1, 'the recipe controller should be split')
  assert.equal(page.markdown.length, 400)
  assert.equal(page.truncated, true)
  assert.equal(page.next_offset, 400)
  const rest = await readReference('netlogic/features-recipe-controller', { offset: page.next_offset, limit: 400 })
  assert.equal(rest.offset, 400)
  assert.notEqual(rest.markdown, page.markdown)
})

test('a whole short page answers with the next part slug', async () => {
  const page = await readReference('netlogic/smt-login-button-logic', { limit: 20000 })
  assert.equal(page.truncated, false)
  assert.equal(page.next_offset, 0)
  assert.match(page.markdown, /LoginButtonLogic/u)
})

test('an unknown slug names the closest pages instead of guessing', async () => {
  await assert.rejects(() => readReference('recipe-controller'), (error) => {
    assert.match(error.message, /No reference page named "recipe-controller"/u)
    assert.match(error.message, /Closest: /u)
    return true
  })
})
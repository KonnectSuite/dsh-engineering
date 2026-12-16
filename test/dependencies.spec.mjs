import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'

import {
  MANIFEST,
  CAPABILITIES,
  DEPENDENCIES_ROUTE,
  dependenciesReport,
  dependenciesAction,
  dependenciesTool,
  mountDependenciesRoutes,
} from '../packages/resources/src/dependencies.ts'
import { resourceTools } from '../packages/resources/src/tools.ts'

/**
 * The dependency board makes two promises that have to hold on a machine that
 * has none of the optional pieces: it reports what is missing without installing
 * anything, and the only thing it can run is one fixed command per dependency.
 * These specs pin both, plus the route's token gate, with probe stubs rather
 * than this bench's real installs. The tool-shaped names the board carries are
 * checked against the generated tool inventory, so a renamed tool fails here
 * before it misleads a plant session.
 */

const inventory = JSON.parse(readFileSync(new URL('../docs/reference/tools.json', import.meta.url), 'utf8'))
const knownTools = new Set(inventory.tools)
// The Optix tools register in packages/optix/lib/index.js and are inventoried
// separately from docs/reference/tools.json; the board names four of them.
const optixAllowed = new Set(['optix_build', 'optix_ocr', 'optix_screenshot', 'optix_save'])
const toolToken = /[a-z][a-z0-9]*(_[a-z0-9]+)+/gu

/**
 * Every tool-shaped token a string names must be a registered tool.
 * @param text - The manifest or capability prose.
 * @param where - Where the text lives, for the failure message.
 */
function assertRealTools(text, where) {
  for (const token of String(text).matchAll(toolToken)) {
    const name = token[0]
    assert.ok(knownTools.has(name) || optixAllowed.has(name),
      `${where}: "${name}" is not a registered tool`)
  }
}

/**
 * A web-server double that captures the registered route.
 * @returns `{ webServer, routes }`.
 */
function fakeWebServer() {
  const routes = new Map()
  return {
    routes,
    webServer: { register: definition => { routes.set(definition.path, definition) } },
  }
}

/**
 * A request double with the headers and body a page sends.
 * @param method - HTTP method.
 * @param body - JSON body, or nothing.
 * @param headers - Extra headers.
 * @returns The request, as a readable stream carrying those headers.
 */
function requestFor(method, body, headers = {}) {
  const payload = body === undefined ? '' : JSON.stringify(body)
  const request = Readable.from(payload === '' ? [] : [Buffer.from(payload, 'utf8')])
  request.method = method
  request.headers = { host: '127.0.0.1:53383', 'sec-fetch-site': 'same-origin', ...headers }
  return request
}

/**
 * A response double that keeps the status and body.
 * @returns The response.
 */
function responseFor() {
  const response = {
    status: 0,
    headers: {},
    body: '',
    writeHead(status, headers) { response.status = status; response.headers = headers ?? {} },
    end(text) { response.body = text },
  }
  return response
}

/**
 * Mount the board's route against a web-server double.
 * @returns The captured route.
 */
function mountRoute() {
  const { webServer, routes } = fakeWebServer()
  const ctx = {
    inject: (_services, factory) => factory({ webServer, effect: () => {} }),
    effect: () => {},
  }
  mountDependenciesRoutes(ctx)
  const route = routes.get(DEPENDENCIES_ROUTE)
  assert.ok(route !== undefined, 'the dependencies route was not registered')
  return route
}

test('every need has a unique id and names only real tools', () => {
  const ids = new Set()
  for (const spec of MANIFEST) {
    assert.ok(!ids.has(spec.id), `duplicate dependency id ${spec.id}`)
    ids.add(spec.id)
    assert.ok(spec.title.length > 3, `${spec.id} has no title`)
    assert.ok(spec.enables.length > 10, `${spec.id} does not say what it unblocks`)
    assertRealTools(spec.enables, spec.id)
  }
  for (const capability of CAPABILITIES) {
    assertRealTools(capability.enables, `capability:${capability.title}`)
    assertRealTools(capability.note, `capability:${capability.title}`)
  }
})

test('the report groups every need exactly once and reports the verdict', async () => {
  const ready = {}
  const missing = {}
  for (const spec of MANIFEST) {
    ready[spec.id] = () => ({ state: 'ready' })
    missing[spec.id] = () => ({ state: 'not_installed' })
  }
  const allReady = await dependenciesReport({ probe: ready })
  assert.equal(allReady.ready, true)
  assert.deepEqual(allReady.missing_required, [])
  assert.deepEqual(allReady.missing_optional, [])
  assert.equal(allReady.groups.reduce((total, group) => total + group.needs.length, 0), MANIFEST.length)
  const products = allReady.groups.map(group => group.product)
  assert.ok(products.includes('l5x') && products.includes('optix') && products.includes('shared'))
  assert.ok(allReady.capabilities.length >= 1, 'the board carries the bundle-native capabilities')

  const allMissing = await dependenciesReport({ probe: missing })
  assert.equal(allMissing.ready, false)
  const requiredIds = MANIFEST.filter(spec => spec.required).map(spec => spec.id).sort()
  assert.deepEqual(allMissing.missing_required.slice().sort(), requiredIds)
  assert.ok(allMissing.missing_optional.includes('dotnet8'))
  assert.ok(!allMissing.missing_optional.includes('livecip'), 'an info row never counts as missing')
  assert.ok(!allMissing.missing_optional.includes('winget'), 'an info row never counts as missing')
})

test('a licensed piece answers with guidance, never an installer', async () => {
  const result = await dependenciesAction('studio5000', 'install')
  assert.equal(result.ok, false)
  assert.equal(result.state, 'manual')
  assert.match(result.caveat, /Rockwell/u)
  assert.match(result.caveat, /never installs licensed/u)
})

test('the actions refuse what they cannot do', async () => {
  const unknown = await dependenciesAction('no-such-need', 'install')
  assert.equal(unknown.ok, false)
  assert.equal(unknown.state, 'unknown')
  const notInstalledByUs = await dependenciesAction('studio5000', 'uninstall')
  assert.equal(notInstalledByUs.ok, false)
  assert.equal(notInstalledByUs.state, 'refused')
  const badAction = await dependenciesAction('dotnet8', 'teleport')
  assert.equal(badAction.ok, false)
  assert.equal(badAction.state, 'refused')
})

test('the tool reports, and refuses an install without a need', async () => {
  const tool = dependenciesTool()
  assert.equal(tool.name, 'engineering_dependencies')
  const report = await tool.execute({})
  assert.equal(report.action, 'report')
  assert.ok(Array.isArray(report.groups))
  const noNeed = await tool.execute({ action: 'install' })
  assert.equal(noNeed.error.code, 'NEED_REQUIRED')
  const guided = await tool.execute({ action: 'install', need: 'studio5000' })
  assert.equal(guided.state, 'manual')
})

test('the row registers the board tool alongside the corpus pair', () => {
  const names = resourceTools(() => undefined).map(definition => definition.name)
  assert.ok(names.includes('engineering_reference'))
  assert.ok(names.includes('engineering_profile'))
  assert.ok(names.includes('engineering_dependencies'))
})

test('the route hands out a token and refuses a post without it', async () => {
  const route = mountRoute()
  const get = responseFor()
  await route.handler(requestFor('GET'), get)
  assert.equal(get.status, 200)
  const body = JSON.parse(get.body)
  assert.equal(body.ok, true)
  assert.equal(typeof body.token, 'string')
  assert.ok(body.token.length >= 32)
  assert.ok(Array.isArray(body.report.groups))

  const denied = responseFor()
  await route.handler(requestFor('POST', { action: 'recheck' }), denied)
  assert.equal(denied.status, 403)

  const crossOrigin = responseFor()
  await route.handler(requestFor('POST', { action: 'recheck' }, { 'sec-fetch-site': 'cross-site' }), crossOrigin)
  assert.equal(crossOrigin.status, 403)
})

test('a token is single use, and a licensed install is a documented 409', async () => {
  const route = mountRoute()
  const get = responseFor()
  await route.handler(requestFor('GET'), get)
  const { token } = JSON.parse(get.body)

  const install = responseFor()
  await route.handler(requestFor('POST', { action: 'install', need: 'studio5000' }, { 'x-engineering-token': token }), install)
  // A licensed piece is a documented refusal with the guidance text, not a 500.
  assert.equal(install.status, 409)
  assert.equal(JSON.parse(install.body).state, 'manual')

  const replay = responseFor()
  await route.handler(requestFor('POST', { action: 'recheck' }, { 'x-engineering-token': token }), replay)
  assert.equal(replay.status, 403, 'the token was consumed by the first post')
})

test('an unknown need is a 400, and a recheck answers with a fresh report', async () => {
  const route = mountRoute()
  const get = responseFor()
  await route.handler(requestFor('GET'), get)
  const { token } = JSON.parse(get.body)

  const unknown = responseFor()
  await route.handler(requestFor('POST', { action: 'install', need: 'no-such-need' }, { 'x-engineering-token': token }), unknown)
  assert.equal(unknown.status, 400)

  const fresh = responseFor()
  await route.handler(requestFor('GET'), fresh)
  const recheck = responseFor()
  await route.handler(requestFor('POST', { action: 'recheck' }, { 'x-engineering-token': JSON.parse(fresh.body).token }), recheck)
  assert.equal(recheck.status, 200)
  assert.equal(JSON.parse(recheck.body).ok, true)
})
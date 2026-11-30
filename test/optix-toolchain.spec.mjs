import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { test } from 'node:test'
import { commandOnPath, environmentReport, installPlan, mountToolchainRoutes, toolchainAction, toolchainReport } from '../packages/optix/lib/toolchain.js'

/**
 * The dependency surface makes two promises that have to be true on a machine that
 * has none of the optional pieces: it reports what is missing without installing
 * anything, and the only thing it can run is one fixed command per need. These
 * specs pin both, plus the route's token gate, with probes rather than this bench's
 * real installs.
 */

/**
 * A settings object with the defaults `resolve` would produce.
 * @param overrides - Fields to change.
 * @returns The settings.
 */
const settingsFor = (overrides = {}) => ({
  ocr: null,
  serviceUrl: 'http://127.0.0.1:65535',
  serviceTask: 'ftx-mcp',
  serviceRoot: '',
  serviceOnUse: true,
  allowServiceStop: false,
  toolchainInstall: true,
  ...overrides
})

/** A probe set that answers "every dependency is here". */
const allReady = {
  environment: async () => ({ platform: 'win32', winget: 'C:\\winget.exe', package_manager: 'winget' }),
  studio: async () => [{ root: 'C:\\Studio 1.8.1', version: '1.8.1.27', studio_exe: 'C:\\Studio 1.8.1\\FTOptixStudio.exe' }],
  dotnet: async () => ({ available: true, sdks: ['8.0.424'], error: '' }),
  tesseract: async () => ({ installed: true, executable: 'C:\\tesseract.exe', language: 'eng', tessdata: 'C:\\tessdata', traineddata: true, discovered: '' }),
  service: async () => ({ installed: true, up: true, version: '1.0.9', url: 'http://127.0.0.1:8765', root: 'C:\\ftx-mcp' }),
}

/** A probe set that answers "nothing optional is here", winget included. */
const allMissing = {
  environment: async () => ({ platform: 'win32', winget: '', package_manager: 'none' }),
  studio: async () => [{ root: 'C:\\Studio 1.8.1', version: '1.8.1.27', studio_exe: 'C:\\Studio 1.8.1\\FTOptixStudio.exe' }],
  dotnet: async () => ({ available: false, sdks: [], error: 'spawn dotnet ENOENT' }),
  tesseract: async () => ({ installed: false, executable: '', language: 'eng', tessdata: '', traineddata: false, discovered: '' }),
  service: async () => ({ installed: false, up: false, reason: 'task_not_registered', root: '', url: 'http://127.0.0.1:8765' }),
}

test('the report lists the mandatory dependency first and never claims an install it cannot do', async () => {
  const report = await toolchainReport(settingsFor(), { probe: allReady })
  assert.deepEqual(report.needs.map(need => need.id), ['studio', 'dotnet', 'tesseract', 'service'])
  assert.equal(report.needs[0].required, true)
  assert.equal(report.ready, true)
  assert.equal(report.missing_required.length, 0)
  assert.equal(report.missing_optional.length, 0)
  // Studio and the service are never installable here, whatever the environment.
  assert.equal(report.needs[0].installable, false)
  assert.equal(report.needs[0].action, 'none')
  assert.equal(report.needs[3].installable, false)
})

test('a machine with no package manager installs from the bundle, and the report says which way', async () => {
  const report = await toolchainReport(settingsFor(), { probe: allMissing })
  assert.deepEqual(report.missing_optional, ['dotnet', 'tesseract', 'service'])
  assert.equal(report.ready, true, 'studio is present, so the row itself is usable')
  for (const id of ['dotnet', 'tesseract', 'service']) {
    const need = report.needs.find(entry => entry.id === id)
    // winget is a convenience, not the only path: the payload carries an
    // installer for each of these, and the row names the method it would use.
    assert.equal(need.action, 'install', `${id} must be installable without winget`)
    assert.equal(need.method, 'script', `${id} must install from the bundled script`)
  }
  assert.match(report.next, /can be installed from this page/u)
})

test('with winget present the same needs prefer it and say so', async () => {
  const report = await toolchainReport(settingsFor(), { probe: { ...allMissing, environment: allReady.environment } })
  for (const id of ['dotnet', 'tesseract']) {
    const need = report.needs.find(entry => entry.id === id)
    assert.equal(need.method, 'winget')
    assert.match(need.command, /^winget install --id /u)
  }
  // The service is never a package-manager package; it always comes from the script.
  assert.equal(report.needs.find(entry => entry.id === 'service').method, 'script')
})

test('a stopped service is told to start, not told that no installer can fix it', async () => {
  const report = await toolchainReport(settingsFor(), {
    probe: { ...allReady, service: async () => ({ installed: true, up: false, version: '1.0.9', url: 'http://127.0.0.1:8765', root: 'C:\\ftx-mcp' }) },
  })
  const service = report.needs.find(entry => entry.id === 'service')
  assert.equal(service.state, 'stopped')
  assert.equal(service.action, 'start')
  assert.match(report.next, /is stopped: press Start/u)
  assert.ok(!/no installer here can fix/u.test(report.next))
})

test('every install path is one fixed command or one shipped script, and neither registers tasks', async () => {
  const environment = { platform: 'win32', winget: 'C:\\winget.exe', package_manager: 'winget' }
  const dotnet = await installPlan('dotnet', environment)
  assert.equal(dotnet.display, 'winget install --id Microsoft.DotNet.SDK.8 --accept-package-agreements --accept-source-agreements')
  const wingetless = { platform: 'win32', winget: '', package_manager: 'none' }
  for (const id of ['dotnet', 'tesseract', 'service']) {
    const plan = await installPlan(id, wingetless)
    assert.equal(plan.method, 'script')
    assert.deepEqual(plan.command, [], `${id} must not invent a shell command`)
    assert.match(plan.script, /install-(dotnet|tesseract|ftx-mcp)\.ps1$/u)
  }
  for (const plan of [dotnet, await installPlan('tesseract', environment)]) {
    const text = plan.command.join(' ')
    for (const forbidden of ['Register-ScheduledTask', 'Set-ScheduledTask', 'Enable-ScheduledTask', 'schtasks', '--silent', 'Start-Process']) {
      assert.ok(!text.includes(forbidden), `${plan.need} must not run ${forbidden}`)
    }
  }
})

test('the bundled installers are ASCII, exist, and only the service one touches tasks', async () => {
  const { readFileSync } = await import('node:fs')
  const { scriptPath } = await import('../packages/optix/lib/toolchain.js')
  for (const id of ['dotnet', 'tesseract', 'service']) {
    const path = scriptPath(id)
    assert.notEqual(path, '', `${id} must ship an installer`)
    const text = readFileSync(path, 'utf8')
    assert.match(text, /^[\x20-\x7E\r\n]*$/u, `${id} must stay ASCII so any PowerShell reads it`)
    assert.match(text, /\$DryRun/u, `${id} must be able to say what it would do`)
    if (id !== 'service') {
      assert.ok(!/ScheduledTask|schtasks/iu.test(text), `${id} must not register a scheduled task`)
    }
  }
  assert.equal(scriptPath('studio'), '', 'studio has no installer in this bundle')
  assert.match(scriptPath('service', 'uninstall'), /uninstall-ftx-mcp\.ps1$/u)
})

test('a dependency with no install path says so instead of inventing a command', async () => {
  const plan = await installPlan('studio', { platform: 'win32', winget: 'C:\\winget.exe', package_manager: 'winget' })
  assert.deepEqual(plan.command, [])
  assert.equal(plan.method, 'none')
})

test('studio missing makes the report not ready, and names Studio as the first thing to fix', async () => {
  const report = await toolchainReport(settingsFor(), { probe: { ...allReady, studio: async () => [] } })
  assert.equal(report.ready, false)
  assert.deepEqual(report.missing_required, ['studio'])
  assert.match(report.next, /Studio 1\.8\.1 first/u)
})

test('an install with the consent switch off is refused before any command runs', async () => {
  await assert.rejects(
    toolchainAction(settingsFor({ toolchainInstall: false }), { action: 'install', need: 'dotnet', probe: allMissing }),
    /toolchainInstall/u,
  )
})

test('a need with no install path is refused by the action too', async () => {
  await assert.rejects(
    toolchainAction(settingsFor(), { action: 'install', need: 'studio', probe: allMissing }),
    /Only dotnet, tesseract and the companion service/u,
  )
})

test('only the service can be uninstalled, and only with the consent switch on', async () => {
  await assert.rejects(
    toolchainAction(settingsFor(), { action: 'uninstall', need: 'dotnet', probe: allMissing }),
    /Only the companion service has an uninstall/u,
  )
  await assert.rejects(
    toolchainAction(settingsFor({ toolchainInstall: false }), { action: 'uninstall', need: 'service', probe: allMissing }),
    /toolchainInstall/u,
  )
})

test('stopping the service needs allowServiceStop', async () => {
  const service = { start: async () => ({ up: true }), stop: async () => ({ stopped: true }), state: async () => ({ installed: true, up: false, url: 'http://127.0.0.1:8765' }) }
  await assert.rejects(
    toolchainAction(settingsFor(), { action: 'stop', service, probe: allMissing }),
    /allowServiceStop/u,
  )
  const allowed = await toolchainAction(settingsFor({ allowServiceStop: true }), { action: 'stop', service, probe: allMissing })
  assert.equal(allowed.ok, true)
})

test('environmentReport never invents a package manager', () => {
  const none = environmentReport({ PATH: '', PATHEXT: '.EXE' })
  assert.equal(none.package_manager, 'none')
  assert.equal(none.winget, '')
  assert.equal(commandOnPath('winget', { PATH: '', PATHEXT: '.EXE', LOCALAPPDATA: 'C:\\nowhere' }), '')
})

/**
 * A web server double that records the routes the row registers.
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

test('the route hands out a token to the page and refuses a post without it', async () => {
  const { webServer, routes } = fakeWebServer()
  const ctx = {
    inject: (_services, factory) => factory({ webServer, effect: () => {} }),
    effect: () => {},
  }
  mountToolchainRoutes(ctx, settingsFor(), {})
  const route = routes.get('/engineering/optix/toolchain')
  assert.ok(route !== undefined)
  const get = responseFor()
  await route.handler(requestFor('GET'), get)
  assert.equal(get.status, 200)
  const body = JSON.parse(get.body)
  assert.equal(typeof body.token, 'string')
  assert.ok(body.token.length >= 32)
  assert.equal(body.report.needs.length >= 1, true)
  const denied = responseFor()
  await route.handler(requestFor('POST', { action: 'recheck' }), denied)
  assert.equal(denied.status, 403)
  const crossOrigin = responseFor()
  await route.handler(requestFor('POST', { action: 'recheck' }, { 'sec-fetch-site': 'cross-site' }), crossOrigin)
  assert.equal(crossOrigin.status, 403)
})

test('a token is single use, and an unknown need is refused after it is spent', async () => {
  const { webServer, routes } = fakeWebServer()
  const ctx = { inject: (_services, factory) => factory({ webServer, effect: () => {} }), effect: () => {} }
  mountToolchainRoutes(ctx, settingsFor({ toolchainInstall: false }), {})
  const route = routes.get('/engineering/optix/toolchain')
  const get = responseFor()
  await route.handler(requestFor('GET'), get)
  const { token } = JSON.parse(get.body)
  const first = responseFor()
  await route.handler(requestFor('POST', { action: 'install', need: 'dotnet' }, { 'x-engineering-token': token }), first)
  // toolchainInstall is off, so the action is a documented refusal, not a 500.
  assert.equal(first.status, 409)
  assert.match(JSON.parse(first.body).error, /toolchainInstall/u)
  const replay = responseFor()
  await route.handler(requestFor('POST', { action: 'recheck' }, { 'x-engineering-token': token }), replay)
  assert.equal(replay.status, 403, 'the token was consumed by the first post')
})

test('a post-install recheck asks the service for a fresh verdict, not the cached one', async () => {
  // The owner's second report: an install landed, the panel kept showing Install, and pressing
  // it started the service instead. The report a POST returns must bypass the verdict cache.
  const seen = []
  const service = {
    state: async (_signal, options) => {
      seen.push(options ?? {})
      return { installed: true, up: true, version: '1.0.9', url: 'http://127.0.0.1:8765', root: 'C:\\ftx-mcp' }
    }
  }
  const stale = await toolchainReport(settingsFor(), { service, probe: { ...allReady, service: undefined } })
  assert.equal(stale.needs.find(need => need.id === 'service').state, 'ready')
  assert.equal(seen.length, 1)
  assert.equal(seen[0].refresh, false, 'a plain report may use the cache')
  await toolchainReport(settingsFor(), { service, refresh: true, probe: { ...allReady, service: undefined } })
  assert.equal(seen[1].refresh, true, 'a report that follows an action asks for a fresh verdict')
})
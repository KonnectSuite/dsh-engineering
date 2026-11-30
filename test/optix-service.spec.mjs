import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { createService, locateInstall, parseDoctor, parseHealth, probeService, serviceUrlFromEnv, taskState } from '../packages/optix/lib/service.js'

/**
 * Start-on-use is a promise about side effects: nothing starts the companion service at boot, a status
 * read never starts it, and the first bridge call does - once, cheaply, and without ever failing the call
 * it rode in on. These specs pin that contract with a fake task runner and a stub /health, never this
 * bench's real install: a machine without ftx-mcp must behave exactly like one that has it and is idle.
 */

/**
 * A settings object with the defaults `resolve` would produce.
 * @param overrides - Fields to change.
 * @returns The settings.
 */
const settingsFor = (overrides = {}) => ({
  serviceUrl: 'http://127.0.0.1:65535',
  serviceTask: 'ftx-mcp',
  serviceRoot: '',
  serviceOnUse: true,
  allowServiceStop: false,
  serviceStartTimeoutMs: 2000,
  ...overrides
})

/**
 * A temporary home with no ftx-mcp checkout, so `locateInstall`'s default candidate cannot find a real
 * install; the caller removes it.
 * @returns The temp home path.
 */
const emptyHome = async () => await mkdtemp(join(tmpdir(), 'optix-service-'))

/**
 * Make the checkout layout `locateInstall` looks for.
 * @param home - Temp home.
 * @returns The checkout root.
 */
const checkoutAt = async (home) => {
  const root = join(home, 'ftx-mcp')
  await mkdir(join(root, 'bootstrap'), { recursive: true })
  await writeFile(join(root, 'bootstrap', 'services.ps1'), '')
  return root
}

/**
 * A task runner that answers the snippets `service.js` sends.
 * @param state - The task state to report.
 * @param calls - Array the scripts are appended to.
 * @returns The runner.
 */
const fakeRun = (state, calls = []) => async (script) => {
  calls.push(script)
  if (script.includes('Start-ScheduledTask') || script.includes('Stop-ScheduledTask')) return { ok: true, stdout: '{"ok":true}', stderr: '' }
  return { ok: true, stdout: JSON.stringify(state), stderr: '' }
}

/**
 * Serve one loopback port with a fixed body.
 * @param status - HTTP status.
 * @param body - JSON body, or a string to send verbatim.
 * @returns The base URL and a close function.
 */
const serveOnce = (status, body) => new Promise((resolve) => {
  const server = createServer((request, response) => {
    response.writeHead(status, { 'content-type': 'application/json' })
    response.end(typeof body === 'string' ? body : JSON.stringify(body))
  })
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address()
    resolve({
      url: `http://127.0.0.1:${port}`,
      close: () => new Promise((done) => server.close(done))
    })
  })
})

test('parseHealth reads the fields /health promises and drops the rest', () => {
  const parsed = parseHealth({ ok: true, version: '1.0.9', bind: { http_port: 8765, mcp_port: 8766 }, studio_exe: 'C:\\Studio.exe' })
  assert.equal(parsed.ok, true)
  assert.equal(parsed.version, '1.0.9')
  assert.deepEqual(parsed.ports, { http: 8765, mcp: 8766 })
  assert.equal(parsed.studio_exe, 'C:\\Studio.exe')
  // A body without ok is not the service, and a non-object is nothing at all.
  assert.deepEqual(parseHealth({ ok: false }), {})
  assert.deepEqual(parseHealth(null), {})
  assert.deepEqual(parseHealth('[1,2]'), {})
})

test('parseDoctor counts checks and names the failures', () => {
  const report = parseDoctor({
    ready: false,
    checks: [
      { name: 'studio_exe', ok: true, required: true },
      { name: 'cdp', ok: false, required: true, detail: 'no chrome' },
      { name: 'tesseract', ok: false, required: false }
    ],
    service_lifecycle: { entries: [1, 2] }
  })
  assert.equal(report.ready, false)
  assert.equal(report.checks, 3)
  assert.deepEqual(report.failed.map((entry) => entry.name), ['cdp', 'tesseract'])
  assert.equal(report.failed[0].required, true)
  assert.equal(report.lifecycle_events, 2)
  assert.deepEqual(parseDoctor(null), { ready: false, checks: 0, failed: [] })
})

test('serviceUrlFromEnv honours OPTIX_HTTP_PORT and ignores nonsense', () => {
  assert.equal(serviceUrlFromEnv({}), 'http://127.0.0.1:8765')
  assert.equal(serviceUrlFromEnv({ OPTIX_HTTP_PORT: '8775' }), 'http://127.0.0.1:8775')
  assert.equal(serviceUrlFromEnv({ OPTIX_HTTP_PORT: 'not-a-port' }), 'http://127.0.0.1:8765')
})

test('locateInstall prefers env, then config, then the task, then the default home', async () => {
  const home = await emptyHome()
  try {
    const root = await checkoutAt(home)
    assert.equal((await locateInstall({ env: { OPTIX_SERVICE_ROOT: root }, settings: {}, task: {}, home })).how, 'env')
    assert.equal((await locateInstall({ env: {}, settings: { serviceRoot: root }, task: {}, home })).how, 'config')
    assert.equal((await locateInstall({ env: {}, settings: {}, task: { working_directory: root }, home })).how, 'task')
    const viaDefault = await locateInstall({ env: {}, settings: {}, task: {}, home })
    assert.equal(viaDefault.how, 'default')
    assert.equal(viaDefault.root, root)
    assert.deepEqual(await locateInstall({ env: {}, settings: {}, task: {}, home: join(home, 'nowhere') }), { root: '', how: '', python: '' })
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})

test('probeService reads the health body, a refusal, an auth wall and a foreign listener', async () => {
  const healthy = await serveOnce(200, { ok: true, version: '1.0.9' })
  try {
    const up = await probeService(healthy.url, 2000)
    assert.equal(up.up, true)
    assert.equal(up.health.version, '1.0.9')
  } finally {
    await healthy.close()
  }
  const refused = await probeService('http://127.0.0.1:65534', 800)
  assert.equal(refused.up, false)
  assert.equal(typeof refused.error, 'string')
  const walled = await serveOnce(401, { detail: 'auth required' })
  try {
    const auth = await probeService(walled.url, 2000)
    assert.equal(auth.up, true)
    assert.equal(auth.auth, 'required')
  } finally {
    await walled.close()
  }
  const foreign = await serveOnce(200, { service: 'else' })
  try {
    const report = await probeService(foreign.url, 2000)
    assert.equal(report.up, false)
    assert.match(report.error, /not the ftx-mcp service/u)
  } finally {
    await foreign.close()
  }
})

test('taskState reports an unregistered task instead of throwing', async () => {
  const state = await taskState('ftx-mcp', fakeRun({ registered: false }))
  assert.equal(state.registered, false)
})

test('ensure does nothing when start-on-use is off', async () => {
  const calls = []
  const service = createService(settingsFor({ serviceOnUse: false }), {
    run: fakeRun({ registered: true }, calls),
    probe: async () => ({ up: false })
  })
  const report = await service.ensure()
  assert.equal(report.skipped, true)
  assert.equal(report.reason, 'serviceOnUse_disabled')
  assert.deepEqual(calls, [])
})

test('ensure starts nothing when no install and no task is on the machine', async () => {
  const home = await emptyHome()
  try {
    const calls = []
    const service = createService(settingsFor(), {
      run: fakeRun({ registered: false }, calls),
      probe: async () => ({ up: false }),
      env: {},
      home
    })
    const report = await service.ensure()
    assert.equal(report.installed, false)
    assert.equal(report.reason, 'task_not_registered')
    assert.equal(calls.some((script) => script.includes('Start-ScheduledTask')), false)
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})

test('ensure starts the task once when the service is down, and caches the verdict', async () => {
  const home = await emptyHome()
  try {
    const root = await checkoutAt(home)
    const calls = []
    let probes = 0
    const service = createService(settingsFor(), {
      run: fakeRun({ registered: true, state: 'Ready', working_directory: root }, calls),
      probe: async () => {
        probes += 1
        return probes === 1 ? { up: false } : { up: true, health: { ok: true, version: '1.0.9' } }
      },
      env: {},
      home,
      pollMs: 5,
      cacheMs: 60000
    })
    const started = await service.ensure()
    assert.equal(started.up, true)
    assert.equal(started.started, true)
    assert.equal(started.started_by, 'first bridge use')
    assert.equal(started.chrome_task_started, true)
    assert.equal(started.version, '1.0.9')
    assert.equal(calls.filter((script) => script.includes("Start-ScheduledTask -TaskName 'ftx-mcp'")).length, 1)
    assert.equal(calls.filter((script) => script.includes("Start-ScheduledTask -TaskName 'ftx-mcp-chrome-cdp'")).length, 1, 'capture needs the CDP task started with the service')
    const cached = await service.ensure()
    assert.equal(cached.up, true)
    assert.equal(calls.filter((script) => script.includes("Start-ScheduledTask -TaskName 'ftx-mcp'")).length, 1, 'the cache must suppress a second start')
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})

test('ensure reports a timeout and backs off instead of restarting on every call', async () => {
  const home = await emptyHome()
  try {
    const root = await checkoutAt(home)
    const calls = []
    const service = createService(settingsFor({ serviceStartTimeoutMs: 25 }), {
      run: fakeRun({ registered: true, state: 'Ready', working_directory: root }, calls),
      probe: async () => ({ up: false }),
      env: {},
      home,
      pollMs: 5,
      cacheMs: 0,
      retryAfterMs: 60000
    })
    const timedOut = await service.ensure()
    assert.equal(timedOut.reason, 'timeout')
    const startCommands = () => calls.filter((script) => script.includes("Start-ScheduledTask -TaskName 'ftx-mcp'")).length
    assert.equal(startCommands(), 1)
    const backedOff = await service.ensure()
    assert.equal(backedOff.reason, 'timeout')
    assert.equal(startCommands(), 1, 'a failed start must not be retried inside the backoff')
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})

test('ensure never throws when the probe and the scheduler both fail', async () => {
  const home = await emptyHome()
  try {
    const service = createService(settingsFor(), {
      run: async () => {
        throw new Error('scheduler unavailable')
      },
      probe: async () => {
        throw new Error('no listener')
      },
      env: {},
      home
    })
    const report = await service.ensure()
    assert.equal(report.up, false)
    assert.equal(typeof report.reason, 'string')
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})

test('a fresh report ignores the cached verdict, so an install stops showing as missing', async () => {
  // The owner's report: the panel said Not installed with an Install button right after a
  // successful install. The verdict cache was 60 s wide, so the row kept the verdict from
  // before the install. A caller that just changed the service asks for `refresh`.
  const home = await emptyHome()
  try {
    let up = false
    const service = createService(settingsFor(), {
      run: fakeRun({ registered: true, state: 'Running' }),
      probe: async () => (up ? { up: true, health: { ok: true, version: '1.0.9' } } : { up: false }),
      env: {},
      home
    })
    assert.equal((await service.report()).up, false)
    up = true
    assert.equal((await service.report()).up, false, 'the cache still answers from before the install')
    assert.equal((await service.report(undefined, { refresh: true })).up, true, 'refresh sees the install that just happened')
    assert.equal((await service.state(undefined, { refresh: true })).up, true, 'state forwards the option')
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})

test('start-on-use runs the task and never rewrites it', async () => {
  const home = await emptyHome()
  try {
    const calls = []
    const service = createService(settingsFor(), {
      run: fakeRun({ registered: true }, calls),
      probe: async () => ({ up: true, health: { ok: true, version: '1.0.9' } }),
      env: {},
      home
    })
    const ensure = await service.ensure()
    assert.equal(ensure.up, true)
    assert.equal(ensure.started, false)
    assert.equal((await service.stop()).stopped, true)
    const scripts = calls.join('\n')
    assert.match(scripts, /Stop-ScheduledTask/u)
    for (const forbidden of ['Register-ScheduledTask', 'Set-ScheduledTask', 'Enable-ScheduledTask', 'SchTasks', 'New-ScheduledTask', 'install.ps1']) {
      assert.equal(scripts.includes(forbidden), false, `${forbidden} must never be used: the task is started, never rewritten or installed`)
    }
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})
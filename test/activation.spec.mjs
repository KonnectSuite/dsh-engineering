/**
 * On-demand tool admission.
 *
 * A row registers every one of its tools behind its component's gate. On the
 * 0.3.0 host that gate is a registry the host includes (`ctx.tools.include`):
 * each query passes the viewing Agent as the scope, and a fresh Agent gets an
 * empty list, so it pays for the skill catalog only. The switch that reveals a
 * row is the load of a skill that names one of its tools — the same pairing the
 * README already promises ("the tool schemas and the method arrive together").
 *
 * The fake host below behaves like the 0.3.0 tools service in the one respect
 * that matters: `register(tool)` takes one argument and ignores any second, and
 * visibility comes from the included registries asked with the Agent as scope.
 * That is the contract the previous fake did not hold, which is how the gate
 * went unnoticed when the host dropped `register(tool, { when })`.
 *
 * These tests hold the two halves together: the table in
 * `entries/activation.js` against the prose in every SKILL.md, and the gate
 * against the events that are supposed to move it.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { COMPONENTS, activated, admits, apply as mountRow, mount } from '../entries/activation.js'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
const catalog = JSON.parse(readFileSync(join(ROOT, 'components.json'), 'utf8'))
const reference = JSON.parse(readFileSync(join(ROOT, 'docs', 'reference', 'tools.json'), 'utf8'))

/** Every registered tool name and the row that owns it, by prefix. */
function ownership() {
  const names = new Set(reference.tools)
  for (const name of optixNames()) names.add(name)
  const owner = new Map()
  for (const name of names) {
    const row = Object.entries(COMPONENTS).find(([, spec]) => spec.prefixes.some(prefix => name.startsWith(prefix)))
    owner.set(name, row === undefined ? undefined : row[0])
  }
  return owner
}

/** The Optix tools, which are not generated into the reference. */
function optixNames() {
  const names = new Set()
  // Two registration sites: the vendored engine in index.js and the dependency
  // surface beside its own module in toolchain.js.
  for (const file of ['index.js', 'toolchain.js']) {
    const built = readFileSync(join(ROOT, 'packages', 'optix', 'lib', file), 'utf8')
    for (const match of built.matchAll(/name: ['"]?(optix_[a-z0-9_]+)['"]?/gu)) names.add(match[1])
  }
  names.add('optix_netlogic')
  return names
}

/** The skill bodies the rows register, as `{ skill, component, file }`. */
function skills() {
  return catalog.components
    .filter(component => component.skill !== null && component.skill !== undefined)
    .flatMap(component => (component.skills ?? [component.skill]).map(skill => ({
      skill: skill.name,
      component: component.id,
      file: join(ROOT, skill.file),
    })))
}

const TOKEN = /\b[a-z][a-z0-9]*_[a-z0-9_]+\b/gu

test('the table matches the prose: a skill reveals a row exactly when it names one of its tools', () => {
  const owner = ownership()
  const expected = new Map(Object.keys(COMPONENTS).map(id => [id, new Set()]))
  for (const { skill, file } of skills()) {
    const body = readFileSync(file, 'utf8')
    const named = new Set([...body.matchAll(TOKEN)].map(match => match[0]))
    const rows = new Set()
    for (const name of named) {
      const row = owner.get(name)
      if (row !== undefined) rows.add(row)
    }
    for (const row of rows) expected.get(row).add(skill)
  }
  for (const [id, spec] of Object.entries(COMPONENTS)) {
    assert.deepEqual(
      [...spec.skills].sort(),
      [...expected.get(id)].sort(),
      `${id}: entries/activation.js and the SKILL.md prose disagree about the revealers`,
    )
  }
})

test('every tool a row registers is behind its component gate, and a fresh agent sees none of them', async () => {
  const host = createHost()
  await mountAll(host.ctx)
  // Nothing reached the host's own register: the old path (second argument
  // silently ignored) would have put every definition in `own`, visible to all.
  assert.equal(host.tools.own.size, 0, 'a registration bypassed the gate and went straight to the host')
  const gates = host.tools.includes
  assert.equal(gates.length, 8, `only ${gates.length} component gates were included`)
  const owner = ownership()
  let registrations = 0
  for (const gate of gates) {
    const all = gate.getAll()
    assert.ok(all.length > 0, `${gate.component}: the gate was included with no tools`)
    for (const definition of all) {
      registrations += 1
      assert.equal(owner.get(definition.name), gate.component,
        `${definition.name}: registered in the ${gate.component} gate but owned by another component`)
      assert.deepEqual(gate.getAll(freshAgent()), [], `${definition.name}: visible to an agent that loaded no skill`)
      assert.equal(gate.get(definition.name, freshAgent()), undefined, `${definition.name}: get() leaked to a fresh agent`)
    }
  }
  assert.equal(registrations, new Set(gates.flatMap(gate => gate.getAll().map(definition => definition.name))).size)
  assert.ok(registrations >= 190, `only ${registrations} tools were mounted`)
  assert.deepEqual(host.tools.getAll(freshAgent()), [], 'a fresh agent was declared engineering tools')
})

test('a skill load reveals its own rows and nothing else', async () => {
  const host = createHost()
  mount(host.ctx, 'l5x', probe('l5x_probe'))
  mount(host.ctx, 'ftview', probe('ftview_probe'))
  const agent = freshAgent()
  assert.deepEqual(host.tools.getAll(agent), [])
  assert.deepEqual(host.tools.getAll().map(definition => definition.name).sort(), ['ftview_probe', 'l5x_probe'])
  host.emit('tools/result', { name: 'skill', arguments: { name: 'rockwell-l5x' }, agent }, { isError: false })
  assert.deepEqual(host.tools.getAll(agent).map(definition => definition.name), ['l5x_probe'])
  assert.deepEqual(host.tools.getAll(freshAgent()), [], 'another agent inherited the reveal')
  host.emit('tools/result', { name: 'skill', arguments: { name: 'factorytalk-view' }, agent }, { isError: false })
  assert.deepEqual(host.tools.getAll(agent).map(definition => definition.name).sort(), ['ftview_probe', 'l5x_probe'])
})

test('a failed skill call reveals nothing', async () => {
  const host = createHost()
  mountRow(host.ctx, 'engineering-resources', probe('engineering_probe'))
  const agent = freshAgent()
  host.emit('tools/result', { name: 'skill', arguments: { name: 'engineering-standards' }, agent }, { isError: true })
  assert.deepEqual(host.tools.getAll(agent), [])
  host.emit('tools/result', { name: 'l5x_open_project', arguments: {}, agent }, { isError: false })
  assert.deepEqual(host.tools.getAll(agent), [], 'a non-skill tool revealed the row')
})

test('the /name gesture reveals through the durable session event', async () => {
  const host = createHost()
  mountRow(host.ctx, 'migration', probe('migration_probe'))
  const agent = freshAgent()
  host.emit('session/event', agent.session, {
    type: 'user/message',
    data: { source: { kind: 'skill-invocation', name: 'legacy-to-logix-migration', form: 'instructions' } },
  })
  assert.deepEqual(host.tools.getAll(agent).map(definition => definition.name), ['migration_probe'])
})

test('resume recovers from the request header the host already declared', () => {
  const host = createHost()
  mountRow(host.ctx, 'l5x', probe('l5x_probe'))
  const resumed = { session: { id: 's-resumed', requestHeader: () => ({ tools: [{ name: 'l5x_open_project' }] }) } }
  assert.deepEqual(host.tools.getAll(resumed).map(definition => definition.name), ['l5x_probe'])
  const unrelated = { session: { id: 's-other', requestHeader: () => ({ tools: [{ name: 'run_code' }] }) } }
  assert.deepEqual(host.tools.getAll(unrelated), [])
})

test('a disposed agent loses its marks', () => {
  const host = createHost()
  mountRow(host.ctx, 'slc', probe('slc500_probe'))
  const agent = freshAgent()
  host.emit('tools/result', { name: 'skill', arguments: { name: 'rslogix-500' }, agent }, { isError: false })
  assert.deepEqual(host.tools.getAll(agent).map(definition => definition.name), ['slc500_probe'])
  host.emit('agent/disposed', { agent })
  assert.deepEqual(host.tools.getAll(agent), [])
})

test('disposing a mounted part withdraws its tools, and a later mount of the component is visible again', () => {
  const host = createHost()
  const fiber = mount(host.ctx, 'l5x', probe('l5x_probe'))
  const agent = freshAgent()
  host.emit('tools/result', { name: 'skill', arguments: { name: 'rockwell-l5x' }, agent }, { isError: false })
  assert.deepEqual(host.tools.getAll(agent).map(definition => definition.name), ['l5x_probe'])
  fiber.dispose()
  assert.deepEqual(host.tools.getAll(agent), [], 'the disposed part kept its tool')
  mount(host.ctx, 'l5x', probe('l5x_second'))
  assert.deepEqual(host.tools.getAll(agent).map(definition => definition.name), ['l5x_second'],
    'the remounted component did not reuse the revealed gate')
  assert.equal(host.tools.includes.length, 1, 'the component gate was included twice')
})

test('a row that mounts several parts includes its gate once', () => {
  const host = createHost()
  mount(host.ctx, 'l5x', probe('l5x_one'))
  mount(host.ctx, 'l5x', probe('l5x_two'))
  mount(host.ctx, 'optix', probe('optix_one'))
  assert.equal(host.tools.includes.length, 2)
  assert.deepEqual(host.tools.getAll().map(definition => definition.name).sort(), ['l5x_one', 'l5x_two', 'optix_one'])
})

test('a name the host layer already offers fails the include at load', () => {
  const host = createHost()
  host.tools.register({ name: 'l5x_probe' })
  assert.throws(() => mountRow(host.ctx, 'l5x', probe('l5x_probe')), /several definitions/u)
  assert.equal(host.tools.includes.length, 0)
})

test('an unknown row is always visible, so a typo cannot hide a tool', () => {
  assert.equal(admits('no-such-row', freshAgent()), true)
  assert.throws(() => activated('no-such-row'), /unknown component/u)
  const host = createHost()
  mount(host.ctx, 'no-such-row', probe('mystery_probe'))
  assert.deepEqual(host.tools.getAll(freshAgent()).map(definition => definition.name), ['mystery_probe'])
})

test('a host before 0.3.0 (no include) still gets the per-step when condition', () => {
  const host = createHost({ legacy: true })
  mountRow(host.ctx, 'l5x', probe('l5x_probe'))
  const options = host.registered.get('l5x_probe').options
  assert.equal(typeof options?.when, 'function', 'the legacy host was not given a when condition')
  const agent = freshAgent()
  assert.equal(options.when({ agent }), false)
  assert.equal(options.when({}), true, 'the legacy condition must fail open when the host passes no agent')
  host.emit('tools/result', { name: 'skill', arguments: { name: 'rockwell-l5x' }, agent }, { isError: false })
  assert.equal(options.when({ agent }), true)
})

test('the idle catalog stays inside the recorded budget', () => {
  const budget = catalog.contextBudget
  assert.ok(Number.isInteger(budget.defaultOnCatalogCharacters) && budget.defaultOnCatalogCharacters > 0)
  const mounted = new Set(catalog.components.filter(component => component.default === 'on').map(component => component.id))
  let total = 0
  for (const { skill, component, file } of skills()) {
    if (!mounted.has(component)) continue
    total += skill.length + catalogDescription(file, skill).length + 10
  }
  assert.ok(total <= budget.defaultOnCatalogCharacters, `${total} catalog characters exceed the recorded ${budget.defaultOnCatalogCharacters}`)
})

/** Rows whose registration description is a constant, not front matter. */
const CONSTANTS = {
  'engineering-standards': 'packages/resources/src/skill.ts',
  'factorytalk-optix': 'entries/optix-skill.js',
}

/** The description the catalog shows for a row: front matter, or the row's constant. */
function catalogDescription(file, skill) {
  const body = readFileSync(file, 'utf8')
  const front = body.match(/^---\r?\n([\s\S]*?)\r?\n---/u)
  if (front !== null) {
    const line = front[1].match(/^description:\s*([\s\S]*?)(?=\r?\n[a-z]+:|\s*$)/mu)
    if (line !== null) return line[1].trim().replace(/\s+/gu, ' ')
  }
  const constant = CONSTANTS[skill]
  assert.ok(typeof constant === 'string', `${skill}: no front matter and no recorded description source`)
  const source = readFileSync(join(ROOT, constant), 'utf8')
  const match = source.match(/description:\s*'([^']+)'/u)
  assert.ok(match !== null, `${skill}: no description in ${constant}`)
  return match[1]
}

/** A probe plugin that registers one tool for its component. */
function probe(name) {
  return {
    name: `probe-${name}`,
    apply(child) {
      child.tools.register({ name, description: `probe ${name}`, parameters: { type: 'object', properties: {} } })
    },
  }
}

/**
 * A stub cordis root with the 0.3.0 tools contract.
 *
 * `register(tool)` takes one argument and ignores any second, as the host does
 * since its tool-registry-roots change. `include(registry)` checks names against
 * the layer's own registrations like the host, and every query passes the
 * viewing scope to the included registries. With `legacy: true` the host has no
 * `include` and its `register(definition, options)` keeps the options — the
 * pre-0.3.0 shape.
 */
function createHost({ legacy = false } = {}) {
  const listeners = new Map()
  const services = new Map()
  // The Optix preview tools refuse to register without a durable attachment sink.
  services.set('attachments', { put: async () => 'attachment', get: async () => undefined })
  const registered = new Map()
  const tools = legacy
    ? {
        register(definition, options) {
          registered.set(definition.name, { definition, options })
        },
      }
    : {
        own: new Map(),
        includes: [],
        register(tool) {
          this.own.set(tool.name, tool)
          return () => { if (this.own.get(tool.name) === tool) this.own.delete(tool.name) }
        },
        include(registry) {
          for (const definition of registry.getAll()) {
            if (this.own.has(definition.name)) {
              throw new Error(`tool "${definition.name}" has several definitions in the scope that decides it`)
            }
          }
          this.includes.push(registry)
          let removed = false
          return () => {
            if (removed) return
            removed = true
            const index = this.includes.indexOf(registry)
            if (index >= 0) this.includes.splice(index, 1)
          }
        },
        get(name, scope) {
          const own = this.own.get(name)
          if (own !== undefined) return own
          for (const registry of this.includes) {
            const found = registry.get(name, scope)
            if (found !== undefined) return found
          }
          return undefined
        },
        getAll(scope) {
          const all = new Map(this.own)
          for (const registry of this.includes) {
            for (const definition of registry.getAll(scope)) all.set(definition.name, definition)
          }
          return [...all.values()]
        },
      }
  let root
  const makeContext = () => ({
    tools,
    disposables: [],
    effect(callback) {
      const result = callback()
      let done = false
      const run = () => { if (done) return; done = true; if (typeof result === 'function') result() }
      this.disposables.push(run)
      return run
    },
    on(event, listener) {
      const list = listeners.get(event) ?? []
      list.push(listener)
      listeners.set(event, list)
      return () => { const index = list.indexOf(listener); if (index >= 0) list.splice(index, 1) }
    },
    emit() {},
    get(name) { return name === 'skills' ? { register() {} } : services.get(name) },
    provide(name, value) { services.set(name, value) },
    inject(_names, callback) { callback(this) },
    plugin(part, config) {
      const child = makeContext()
      child.root = root
      child[Symbol.for('cordis.root')] = root
      if (typeof part === 'function') part(child, config)
      else if (part !== null && typeof part === 'object' && typeof part.apply === 'function') part.apply(child, config)
      return {
        dispose() { for (const dispose of child.disposables.splice(0).reverse()) dispose() },
      }
    },
    logger: { debug() {}, info() {}, warn() {}, error() {} },
    fs: {
      resolve(target) { return { targetKey: String(target), displayPath: String(target) } },
      stat: async () => ({ size: 0 }),
      readBytes: async () => new Uint8Array(),
      readText: async () => '',
      writeText: async () => undefined,
      exists: async () => false,
      listDir: async () => [],
      readdir: async () => [],
    },
  })
  root = makeContext()
  root.root = root
  root[Symbol.for('cordis.root')] = root
  root.tools = tools
  return {
    ctx: root,
    tools,
    registered,
    emit(event, ...args) {
      for (const listener of listeners.get(event) ?? []) listener(...args)
    },
  }
}

function freshAgent() {
  return { session: { id: `s-${Math.random().toString(36).slice(2)}`, requestHeader: () => undefined } }
}

/** The switches a stub mount needs, so every optional part of a row is exercised. */
const MOUNT_CONFIG = {
  l5x: { editing: true, studio: true, live: true, allowWrites: true },
  ftview: { edit: true, studio: true },
  mwi: { edit: true },
  optix: { bridgeUrls: ['http://127.0.0.1:5599'], preview: true, allowInvoke: true, allowWrites: true, allowDestructive: true },
}

/** Mount every entry on the host and collect each gate it included. */
async function mountAll(ctx) {
  const entries = ['l5x', 'ftview', 'mwi', 'resources', 'migration', 'plc5', 'slc', 'optix']
  for (const entry of entries) {
    const module = await import(`../entries/${entry}.js`)
    module.apply(ctx, MOUNT_CONFIG[entry] ?? {})
  }
}

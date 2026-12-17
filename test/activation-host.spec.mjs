/**
 * The gate against the real 0.3.0 tools service.
 *
 * `test/activation.spec.mjs` runs on a fake host that behaves like the 0.3.0
 * contract. This spec mounts the same probe parts on the actual
 * `@deepseek-ai/dsh-tools` package from `node_modules` — the version the
 * bundle's peer range names — so a host change that moves the visibility seam
 * again fails here rather than silently restoring the 80k-token header.
 *
 * The fixture is the host's own minimal one: a cordis context, a stub
 * `systemPrompt` service (the tools service only registers a schema provider on
 * it), `ToolsService`, and a `NativeToolRegistry` as the root. A plain object
 * stands in for the Agent: the tools service passes the viewing scope straight
 * through to included registries, which is all the gate reads.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Context } from '@deepseek-ai/cordis'
import ToolsService from '@deepseek-ai/dsh-tools'
import { NativeToolRegistry } from '@deepseek-ai/dsh-tools/pipeline'
import { mount, apply as mountRow } from '../entries/activation.js'

/** A tool definition the real service accepts. */
function definition(name) {
  return {
    name,
    description: `probe ${name}`,
    parameters: { type: 'object', properties: {} },
    output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: String(value) }] },
    execute: async () => `ran:${name}`,
  }
}

/** A plugin that registers one probe tool, with the inject a real cordis plugin needs. */
function probe(name) {
  return {
    name: `probe-${name}`,
    inject: ['tools'],
    apply(child) {
      child.tools.register(definition(name))
    },
  }
}

/** Let cordis finish applying the parts mounted with ctx.plugin (its apply runs on a later turn). */
const settle = () => new Promise(resolve => setTimeout(resolve, 20))

/** A real tools service on a fresh cordis root, with one always-on tool for reference. */
async function host() {
  const ctx = new Context()
  ctx.provide('systemPrompt', { tools: () => () => {}, section: () => () => {}, getSectionOrder: () => 0 })
  await ctx.plugin(ToolsService)
  ctx.tools.setRoot(new NativeToolRegistry('activation probe root'))
  ctx.tools.register(definition('always_tool'))
  return ctx
}

function freshAgent() {
  return { id: `agent-${Math.random().toString(36).slice(2)}`, session: { id: `s-${Math.random().toString(36).slice(2)}`, requestHeader: () => undefined } }
}

const names = (ctx, scope) => ctx.tools.getAll(scope).map(tool => tool.name).sort()

test('real 0.3.0 tools service: a fresh Agent sees the always-on tool and none of the gated ones', async () => {
  const ctx = await host()
  mount(ctx, 'l5x', probe('l5x_probe'))
  mount(ctx, 'ftview', probe('ftview_probe'))
  await settle()
  const agent = freshAgent()
  assert.deepEqual(names(ctx, agent), ['always_tool'], 'a fresh Agent was declared gated tools')
  // The unscoped view lists everything, so tool order and restrictions can name the tools.
  assert.deepEqual(names(ctx), ['always_tool', 'ftview_probe', 'l5x_probe'])
})

test('real 0.3.0 tools service: a successful skill result reveals the row for that Agent only', async () => {
  const ctx = await host()
  mount(ctx, 'l5x', probe('l5x_probe'))
  mount(ctx, 'ftview', probe('ftview_probe'))
  await settle()
  const agent = freshAgent()
  const other = freshAgent()
  ctx.emit('tools/result', { name: 'skill', arguments: { name: 'rockwell-l5x' }, agent }, { isError: false })
  assert.deepEqual(names(ctx, agent), ['always_tool', 'l5x_probe'])
  assert.deepEqual(names(ctx, other), ['always_tool'], 'another Agent inherited the reveal')
  ctx.emit('tools/result', { name: 'skill', arguments: { name: 'factorytalk-view' }, agent }, { isError: true })
  assert.deepEqual(names(ctx, agent), ['always_tool', 'l5x_probe'], 'a failed skill call revealed the row')
})

test('real 0.3.0 tools service: the /name gesture reveals through the session event', async () => {
  const ctx = await host()
  mountRow(ctx, 'migration', { apply(child) { child.tools.register(definition('migration_probe')) } })
  const agent = freshAgent()
  ctx.emit('session/event', agent.session, {
    type: 'user/message',
    data: { source: { kind: 'skill-invocation', name: 'legacy-to-logix-migration', form: 'instructions' } },
  })
  assert.deepEqual(names(ctx, agent), ['always_tool', 'migration_probe'])
})

test('real 0.3.0 tools service: a resumed Agent recovers its surface from the declared header', async () => {
  const ctx = await host()
  mount(ctx, 'l5x', probe('l5x_probe'))
  await settle()
  const resumed = { id: 'agent-resumed', session: { id: 's-resumed', requestHeader: () => ({ tools: [{ name: 'l5x_open_project' }] }) } }
  assert.deepEqual(names(ctx, resumed), ['always_tool', 'l5x_probe'])
  const unrelated = { id: 'agent-other', session: { id: 's-other', requestHeader: () => ({ tools: [{ name: 'run_code' }] }) } }
  assert.deepEqual(names(ctx, unrelated), ['always_tool'])
})

test('real 0.3.0 tools service: disposing the mounted part withdraws its tools', async () => {
  const ctx = await host()
  const fiber = mount(ctx, 'optix', probe('optix_probe'))
  await settle()
  const agent = freshAgent()
  ctx.emit('tools/result', { name: 'skill', arguments: { name: 'factorytalk-optix' }, agent }, { isError: false })
  assert.deepEqual(names(ctx, agent), ['always_tool', 'optix_probe'])
  assert.equal(typeof fiber?.dispose, 'function', 'mount() did not return a dispose-able fiber')
  await fiber.dispose()
  assert.deepEqual(names(ctx, agent), ['always_tool'], 'the disposed part kept its tool')
})

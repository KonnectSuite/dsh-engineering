/**
 * The MCP client against a fake stdio server.
 *
 * These tests prove the row's own transport promises without an editor: the
 * newline-delimited JSON-RPC handshake, structured and text results, a tool
 * refusal becoming `TOOL_REFUSED`, a hung call timing out, and a child that
 * dies becoming a named failure instead of a hang.
 */
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { test } from 'node:test'

import { McpClient, discoverEditor } from '../packages/electrical/lib/mcp.js'

const here = dirname(fileURLToPath(import.meta.url))
const fixture = join(here, 'fixtures', 'fake-mcp-server.mjs')

/** Open the fake server through the real client, using this Node as the "editor". */
async function open(timeoutMs = 2000) {
  return McpClient.open({ exe: process.execPath, args: [fixture], timeoutMs })
}

test('the client completes the handshake and calls a tool', async () => {
  const client = await open()
  try {
    const result = await client.call('structured', { tag: 'K1' })
    assert.equal(result.isError, false)
    assert.deepEqual(result.value, { ok: true, echo: { tag: 'K1' } })
    assert.equal(result.text, '{"ok":true}')
  } finally {
    await client.close()
  }
})

test('plain text is returned as text when it is not JSON', async () => {
  const client = await open()
  try {
    const result = await client.call('text')
    assert.equal(result.value, 'plain words')
  } finally {
    await client.close()
  }
})

test('a tool refusal is raised with the editor message', async () => {
  const client = await open()
  try {
    await assert.rejects(client.callOk('refuse'), (error) => {
      assert.equal(error.code, 'TOOL_REFUSED')
      assert.match(error.message, /PLUGIN_NOT_INSTALLED/)
      return true
    })
  } finally {
    await client.close()
  }
})

test('a hung call times out; the connection stays usable', async () => {
  const client = await open(1000)
  try {
    await assert.rejects(client.call('hang'), (error) => {
      assert.equal(error.code, 'MCP_TIMEOUT')
      return true
    })
    const after = await client.call('text')
    assert.equal(after.value, 'plain words')
  } finally {
    await client.close()
  }
})

test('a dead child becomes MCP_EXITED, not a hang', async () => {
  const client = await open()
  try {
    await assert.rejects(client.call('exit'), (error) => {
      assert.equal(error.code, 'MCP_EXITED')
      return true
    })
  } finally {
    await client.close()
  }
})

test('discovery prefers an explicit executable and records the candidates it tried', () => {
  const found = discoverEditor({ exe: process.execPath })
  assert.equal(found.exe, process.execPath)
  const missing = discoverEditor({ exe: 'C:\\no\\such\\OpenCADStudio.exe' })
  // An explicit path that does not exist falls through to the standard install
  // folder when this host has one; either way the candidate is recorded.
  assert.ok(missing.exe === undefined || existsSync(missing.exe))
  assert.ok(missing.tried.some(path => path.includes('no\\such\\OpenCADStudio.exe')))
})
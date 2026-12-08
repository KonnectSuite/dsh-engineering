#!/usr/bin/env node
/**
 * A fake OpenCAD Studio MCP server for unit tests.
 *
 * It speaks newline-delimited JSON-RPC 2.0 on stdio, exactly like the editor's
 * `--mcp` channel, and answers the small surface the Electrical row uses:
 * initialize, notifications, tools/list and tools/call. Tools can be told to
 * fail, to return structured content, or to hang so the client's timeout is
 * exercised without a real editor.
 *
 * Run by `test/ecad-mcp.spec.mjs`; it is never installed or shipped.
 */
import readline from 'node:readline'

const send = (message) => process.stdout.write(`${JSON.stringify(message)}\n`)

const TOOLS = [
  {
    name: 'ocs_sessions',
    description: 'List sessions',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'ocs_read',
    description: 'Read editor state',
    inputSchema: { type: 'object', properties: { op: { type: 'string' } }, required: ['op'] },
  },
]

const respond = (id, result) => send({ jsonrpc: '2.0', id, result })

const rl = readline.createInterface({ input: process.stdin })
rl.on('line', (line) => {
  if (!line.trim()) return
  let message
  try {
    message = JSON.parse(line)
  } catch {
    return
  }
  const { id, method, params } = message
  if (method === 'initialize') {
    respond(id, {
      protocolVersion: '2025-06-18',
      capabilities: { tools: {} },
      serverInfo: { name: 'fake-ocs', version: '0.0.0' },
    })
    return
  }
  if (method === 'notifications/initialized') return
  if (method === 'tools/list') {
    respond(id, { tools: TOOLS })
    return
  }
  if (method === 'tools/call') {
    const name = params?.name
    const args = params?.arguments ?? {}
    if (name === 'hang') return
    if (name === 'refuse') {
      respond(id, { content: [{ type: 'text', text: 'PLUGIN_NOT_INSTALLED: no plugin here' }], isError: true })
      return
    }
    if (name === 'structured') {
      respond(id, {
        content: [{ type: 'text', text: '{"ok":true}' }],
        structuredContent: { ok: true, echo: args },
      })
      return
    }
    if (name === 'text') {
      respond(id, { content: [{ type: 'text', text: 'plain words' }] })
      return
    }
    if (name === 'exit') {
      process.exit(3)
      return
    }
    respond(id, { content: [{ type: 'text', text: JSON.stringify({ name, args }) }] })
  }
})
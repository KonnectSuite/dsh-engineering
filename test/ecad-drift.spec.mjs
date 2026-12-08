/**
 * The drift surface is parsed and compared, not guessed.
 *
 * OpenCadElectrical ships daily and its default branch has lagged its tags, so
 * these tests pin the parsers to the shapes the repository actually publishes:
 * the manifest, the inventory command table, the `tools()` registration block,
 * the module folder and the template folder.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  diffSurface,
  fingerprintOf,
  hasDrift,
  parseInventoryCommands,
  parseManifest,
  parseModuleClasses,
  parseTemplateNames,
  parseToolNames,
} from '../scripts/ecad-drift.ts'

const contract = {
  commands: ['ECAD_ABOUT', 'ECAD_MODULE', 'ECAD_SYMS'],
  pluginTools: ['insert_symbol', 'wire_tag'],
  moduleClasses: [{ id: 'PLC_DI16' }, { id: 'VFD_6P' }],
  templates: ['FC-ANSI-A', 'FC-ANSI-B'],
}
const latest = {
  tag: 'v0.11.0',
  commit: '3f96e348dff2868936d21d7900d939b68620d4db',
  version: '0.11.0',
  api: 46,
  commands: ['ECAD_ABOUT', 'ECAD_MODULE', 'ECAD_SYMS', 'ECAD_PLACE'],
  tools: ['insert_symbol', 'wire_tag', 'place_module'],
  modules: ['PLC_DI16', 'VFD_6P', 'VFD_12P'],
  templates: ['FC-ANSI-A', 'FC-ANSI-B'],
}

test('the manifest parser reads version and API, not prose', () => {
  const manifest = parseManifest('[plugin]\nid = "com.ecad.electrical"\nversion = "0.11.0"\napi_version = 46\n')
  assert.deepEqual(manifest, { version: '0.11.0', api: 46 })
  assert.throws(() => parseManifest('version = "0.11.0"'), /no version\/api_version/u)
})

test('the inventory parser takes the command table and ignores prose', () => {
  const inventory = [
    '| Command | Purpose |',
    '|---|---|',
    '| `ECAD_ABOUT` | version |',
    '| `ECAD_MODULE` | list or place |',
    '| text that mentions ECAD_FAKE | no table |',
  ].join('\n')
  assert.deepEqual(parseInventoryCommands(inventory), ['ECAD_ABOUT', 'ECAD_MODULE'])
})

test('the tool parser sees registered names and not internal functions', () => {
  const source = [
    'Tool { name: "insert_symbol", description: "place" },',
    'Tool { name: "wire_tag", description: "number" },',
    'fn insert_symbol_as(class: &ModuleClass) {}',
  ].join('\n')
  assert.deepEqual(parseToolNames(source), ['insert_symbol', 'wire_tag'])
})

test('the module and template listings filter by extension', () => {
  assert.deepEqual(parseModuleClasses(['PLC_DI16.json', 'VFD_6P.json', 'README.md']), ['PLC_DI16', 'VFD_6P'])
  assert.deepEqual(parseTemplateNames(['FC-ANSI-A.dwt', 'FC-ANSI-B.dwt', 'index.json']), ['FC-ANSI-A', 'FC-ANSI-B'])
})

test('a moved surface is a diff, and the same surface is not drift', () => {
  const same = diffSurface(contract, { ...latest, commands: contract.commands, tools: contract.pluginTools, modules: ['PLC_DI16', 'VFD_6P'] })
  assert.equal(hasDrift(same), false)
  const moved = diffSurface(contract, latest)
  assert.equal(hasDrift(moved), true)
  assert.deepEqual(moved.addedCommands, ['ECAD_PLACE'])
  assert.deepEqual(moved.removedCommands, [])
  assert.deepEqual(moved.addedTools, ['place_module'])
  assert.deepEqual(moved.addedModuleClasses, ['VFD_12P'])
  assert.deepEqual(moved.removedTemplates, [])
  assert.equal(moved.version, '0.11.0')
  assert.equal(moved.api, 46)
})

test('the fingerprint is deterministic and changes with the surface', () => {
  const one = fingerprintOf(contract)
  const two = fingerprintOf({ ...contract })
  const moved = fingerprintOf({ ...contract, commands: [...contract.commands, 'ECAD_PLACE'] })
  assert.equal(one, two)
  assert.notEqual(one, moved)
  assert.match(one, /^sha256:[0-9a-f]{64}$/u)
})
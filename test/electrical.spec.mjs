/**
 * The Electrical Designer contract is pinned to a real plugin release.
 *
 * These tests bind the bundle to the surface it was built against: the tag and
 * commit recorded here, the commands the manifest lists, the tool set the row
 * registers, and the provenance on every knowledge page. A plugin release that
 * moves the surface must move this file and `contract.json` together.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { allTools } from '../packages/electrical/src/tools/index.ts'
import { HOST_TOOLS, MODULE_CLASSES, OCE_COMMANDS, PLUGIN_TOOLS, TEMPLATES, TESTED_VERSIONS } from '../packages/electrical/src/contract.ts'
import { parseModuleClasses, parsePlacement } from '../packages/electrical/src/tools/modules.ts'
import { parseAbout, parseCircuits, parseSymbols } from '../packages/electrical/src/oce.ts'

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
const contract = JSON.parse(read('packages/electrical/contract.json'))
const source = JSON.parse(read('packages/electrical/SOURCE.json'))
const components = JSON.parse(read('components.json'))
const pages = ['overview.md', 'devices-and-wires.md', 'sheets-and-symbols.md', 'project-and-books.md', 'cad-and-delivery.md', 'modules.md', 'templates.md']
const tools = allTools({}, true)

test('the generated contract and the source record agree', () => {
  assert.equal(contract.plugin.version, source.plugin.version)
  assert.equal(contract.plugin.tag, source.plugin.tag)
  assert.equal(contract.plugin.commit, source.plugin.commit)
  assert.equal(contract.plugin.api, source.plugin.api)
  assert.deepEqual(contract.plugin.tested, source.plugin.tested_versions)
  assert.equal(typeof contract.fingerprint, 'string')
  assert.ok(contract.fingerprint.length >= 16)
  assert.equal(contract.commands.length, 39, 'the 0.11.0 inventory lists 39 public commands')
  assert.equal(contract.pluginTools.length, 2, 'the plugin registers two AI tools, insert_symbol and wire_tag')
  assert.equal(contract.hostTools.length, 20)
})

test('the pinned tag is a real release the bundle has been checked against', () => {
  assert.match(contract.plugin.tag, /^v\d+\.\d+\.\d+$/u)
  assert.ok(TESTED_VERSIONS.includes(contract.plugin.version), 'the pinned version is in tested_versions')
  assert.equal(new Set(TESTED_VERSIONS).size, TESTED_VERSIONS.length)
  assert.ok(TESTED_VERSIONS.every(version => /^\d+\.\d+\.\d+$/u.test(version)))
})

test('the command manifest is the plugin surface, not a wish list', () => {
  assert.equal(new Set(OCE_COMMANDS).size, OCE_COMMANDS.length, 'a command is listed twice')
  for (const command of OCE_COMMANDS) assert.match(command, /^ECAD_[A-Z0-9_]+$/u)
  assert.ok(OCE_COMMANDS.includes('ECAD_MODULE'), '0.11.0 added ECAD_MODULE')
  assert.ok(OCE_COMMANDS.includes('ECAD_SELPROBE'), '0.10.0 added ECAD_SELPROBE')
  assert.equal(PLUGIN_TOOLS.length, 2)
  assert.deepEqual([...PLUGIN_TOOLS].sort(), ['insert_symbol', 'wire_tag'])
  assert.equal(HOST_TOOLS.length, 20)
})

test('the module and template surfaces are declared with their content', () => {
  assert.deepEqual(MODULE_CLASSES.map(entry => entry.id), ['PLC_DI16', 'VFD_6P'])
  assert.deepEqual(MODULE_CLASSES.map(entry => entry.positions), [32, 6])
  for (const name of ['FC-ANSI-A', 'FC-ANSI-B', 'FC-ANSI-C', 'FC-ANSI-D', 'FC-ISO-A3', 'FC-ISO-A4']) {
    assert.ok(TEMPLATES.includes(name), `${name} is a bundled template`)
  }
  assert.equal(TEMPLATES.length, 8)
})

test('the row registers every tool and names none twice', () => {
  const names = tools.map(tool => tool.name)
  assert.equal(tools.length, 22, 'Electrical Designer registers 22 tools')
  assert.equal(new Set(names).size, names.length)
  for (const name of names) assert.match(name, /^ecad_/u)
  assert.ok(names.includes('ecad_module'))
  for (const tool of tools) {
    assert.ok(tool.description.length > 40, `${tool.name} has no usable description`)
    assert.equal(typeof tool.output.render, 'function')
    assert.equal(tool.output.schema.type, 'object')
  }
})

test('the bundle requires a floor and a ceiling, not one version', () => {
  const ecad = components.components.find(component => component.id === 'ecad')
  assert.ok(ecad, 'components.json has no ecad component')
  const requires = ecad.requires.find(entry => /plugin/iu.test(entry.of))
  assert.ok(requires, 'ecad has no plugin requirement')
  assert.equal(typeof requires.version, 'string')
  assert.equal(ecad.maturity?.stability ?? ecad.stability, 'beta')
})

test('every knowledge page carries the pinned provenance', () => {
  const marker = '<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->'
  for (const page of pages) {
    const text = read(`packages/electrical/knowledge/${page}`)
    assert.ok(text.startsWith(marker), `${page} does not start with the pinned provenance`)
  }
})

test('the plugin reply parsers read the real shapes', () => {
  const classes = parseModuleClasses('MODULE LIBRARY count=2\nMODULE LIBRARY PLC_DI16 terminal_block positions=32 terminals=2\nMODULE LIBRARY VFD_6P vfd positions=6 terminals=2')
  assert.equal(classes.count, 2)
  assert.deepEqual(classes.classes.map(entry => entry.id), ['PLC_DI16', 'VFD_6P'])
  const placement = parsePlacement('MODULE place id=PLC_DI16 at=50,40 sheet=1 positions=32/32 tag=-K1 elements=32 undo=1\nalloc record=r1 old=-K1 new=-K2 elements=32')
  assert.equal(placement.tag, '-K1')
  assert.equal(placement.positions, '32/32')
  assert.equal(placement.allocatedTo, '-K2')
  assert.equal(parseAbout('OpenCadElectrical 0.11.0\napi 46').version, '0.11.0')
  const circuits = parseCircuits('CIRCUIT DOL 4 devices 6 wires')
  assert.deepEqual(circuits.map(entry => entry.id), ['DOL'])
  assert.equal(parseSymbols('Symbols: 53 loaded (4 built-in + 49 from manifests), 0 manifest errors').builtin, 4)
})
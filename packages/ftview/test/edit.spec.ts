import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { harness } from './harness.ts'
import { addObject, renameDisplay, setObject, upsertTag } from '../src/edit/operations.ts'
import { targetPath } from '../src/core.ts'
import type { Application } from '../src/model.ts'
import { parseTagCsv } from '../src/model.ts'
import type { EditDraft } from '../src/edit/drafts.ts'
import type { SchemaModel } from '../src/xsd.ts'
import { verifyDraft } from '../src/edit/verify-draft.ts'

/** The snapshot the package ships, for the tests that call the writer directly. */
const model = JSON.parse(readFileSync(new URL('../schema/me-schema.json', import.meta.url), 'utf8')) as SchemaModel

/** A six-column tag CSV with one duplicate name. */
const CSV = [
  ';###002 - THIS LINE CONTAINS VERSION INFORMATION. DO NOT REMOVE!!!',
  'Tag Type;Tag Name;Tag Description;Read Only;Data Source;Native Type',
  'A;StartPB;Start pushbutton;False;PLC;BOOL',
  'A;StopPB;Stop pushbutton;False;PLC;BOOL',
  '',
].join('\n')

/** One export folder the editor can work over. */
function exportFiles(): Map<string, string> {
  return new Map([
    ['export/Main.xml', '<Display name="Main"><Object name="StartPB" Tag="{[PLC]StartPB}"/></Display>'],
    ['export/Overview.xml', '<Display name="Overview"><Object name="Chart1"/></Display>'],
    ['export/tags.csv', CSV],
  ])
}

/** Open the fixture with the editing entry mounted. */
async function opened() {
  const files = exportFiles()
  const l5x = harness(files, { edit: true })
  const open = await l5x.call('ftview_open', { root: 'export' })
  expect(open.error).toBeUndefined()
  return { l5x, files, view: open.data?.view_id as string }
}

describe('editing registration', () => {
  it('mounts the edit tools after the read surface', () => {
    const { definitions } = harness(exportFiles(), { edit: true })
    expect(definitions.map(definition => definition.name).slice(24)).toEqual([
      'ftview_draft_display_set', 'ftview_draft_display_attrs', 'ftview_draft_display_add', 'ftview_draft_tag_upsert', 'ftview_draft_tags', 'ftview_draft_discard', 'ftview_draft_ops', 'ftview_draft_drop',
      'ftview_draft_display_create', 'ftview_draft_display_scaffold', 'ftview_draft_screen', 'ftview_draft_object_recipe', 'ftview_draft_popup', 'ftview_draft_object_add',
      'ftview_draft_object_set',
      'ftview_draft_restyle',
      'ftview_draft_object_delete', 'ftview_bulk_set', 'ftview_draft_object_order', 'ftview_draft_alarm_add', 'ftview_draft_alarm_set', 'ftview_draft_alarm_delete', 'ftview_validate',
      'ftview_verify_import', 'ftview_apply', 'ftview_render',
    ])
  })
})

describe('stage, validate, apply', () => {
  it('writes an edited display to a new folder and leaves the source alone', async () => {
    const { l5x, files, view } = await opened()
    const staged = await l5x.call('ftview_draft_display_set', {
      view_id: view, display: 'Main', object: 'StartPB', attribute: 'visible', value: '0',
    })
    expect(staged.error).toBeUndefined()
    const draftId = staged.data?.draft_id as string
    const validated = await l5x.call('ftview_validate', { draft_id: draftId })
    expect(validated.error).toBeUndefined()
    expect(validated.data?.changed_files).toEqual(['Main.xml'])
    const applied = await l5x.call('ftview_apply', { draft_id: draftId, output_root: 'out' })
    expect(applied.error).toBeUndefined()
    expect(l5x.written.get('out/Main.xml')).toContain('visible="0"')
    expect(l5x.written.has('out/Overview.xml')).toBe(true)
    expect(files.get('export/Main.xml')).not.toContain('visible="0"')
  })

  it('marks an edited existing display as an update in the import manifest', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_display_set', {
      view_id: view, display: 'Main', object: 'StartPB', attribute: 'visible', value: '0',
    })
    const draftId = staged.data?.draft_id as string
    const applied = await l5x.call('ftview_apply', { draft_id: draftId, output_root: 'out' })
    expect(applied.error).toBeUndefined()
    const manifest = l5x.written.get('out/Displays/BatchImport_export.xml') ?? ''
    expect(manifest).toContain('importFile="Main.xml" importType="update" display="Main"')
    expect(manifest).not.toContain('importType="create"')
    expect(l5x.written.get('out/IMPORT.md') ?? '').toContain('1 to update (Main)')
  })

  it('routes a display that adds an object through delete-then-create, with the steps in IMPORT.md', async () => {
    const { l5x, view } = await opened()
    const stagedAttr = await l5x.call('ftview_draft_display_set', {
      view_id: view, display: 'Main', object: 'StartPB', attribute: 'visible', value: '0',
    })
    expect(stagedAttr.error).toBeUndefined()
    // A new object inside an existing display cannot be updated in: Studio
    // refuses it with "'G2' element does not exist in the Display and cannot
    // be updated", so the manifest must route Main through create — and
    // IMPORT.md must say the display has to be deleted first, because a
    // create entry fails while the display still exists.
    const stagedAdd = await l5x.call('ftview_draft_object_add', {
      view_id: view, display: 'Main', type: 'text', name: 'G2', attributes_json: JSON.stringify({ left: 4, top: 200, width: 60, height: 20, caption: 'diagnostics' }),
    })
    expect(stagedAdd.error).toBeUndefined()
    const draftId = stagedAdd.data?.draft_id as string
    const applied = await l5x.call('ftview_apply', { draft_id: draftId, output_root: 'out' })
    expect(applied.error).toBeUndefined()
    const manifest = l5x.written.get('out/Displays/BatchImport_export.xml') ?? ''
    expect(manifest).toContain('importFile="Main.xml" importType="create" display="Main"')
    const steps = l5x.written.get('out/IMPORT.md') ?? ''
    expect(steps).toContain('delete these displays in Studio')
    expect(steps).toContain('G2')
    expect(applied.data?.recreate).toEqual([{ display: 'Main', objects: ['G2'] }])
    expect(applied.summary).toContain('import as create')
  })

  it('updates one tag row in the copied CSV', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_tag_upsert', { view_id: view, name: 'StopPB', description: 'Stop button' })
    expect(staged.error).toBeUndefined()
    const draftId = staged.data?.draft_id as string
    const applied = await l5x.call('ftview_apply', { draft_id: draftId, output_root: 'out' })
    expect(applied.error).toBeUndefined()
    const csv = l5x.written.get('out/tags.csv') ?? ''
    expect(csv).toContain('Stop button')
    expect(csv).toContain('Start pushbutton')
  })

  it('adds a display by copying an existing one under a new name', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_display_add', { view_id: view, copy_from: 'Main', name: 'MainCopy' })
    expect(staged.error).toBeUndefined()
    const draftId = staged.data?.draft_id as string
    const applied = await l5x.call('ftview_apply', { draft_id: draftId, output_root: 'out' })
    expect(applied.error).toBeUndefined()
    expect(l5x.written.get('out/MainCopy.xml')).toContain('name="MainCopy"')
  })

  it('writes a new display with the schema version the export declares', async () => {
    const files = new Map([
      ['export/Displays/Main.xml', '<?xml version="1.0" encoding="UTF-8"?><gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME16.xsd"><displaySettings width="800" height="600"/></gfx>'],
      ['export/tags.csv', CSV],
    ])
    const l5x = harness(files, { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    expect(open.error).toBeUndefined()
    const view = open.data?.view_id as string
    const staged = await l5x.call('ftview_draft_display_create', { view_id: view, name: 'New', width: 800, height: 600 })
    expect(staged.error).toBeUndefined()
    const applied = await l5x.call('ftview_apply', { draft_id: staged.data?.draft_id as string, output_root: 'out' })
    expect(applied.error).toBeUndefined()
    expect(l5x.written.get('out/Displays/New.xml') ?? '').toContain('xsi:noNamespaceSchemaLocation="Gfx-ME16.xsd"')
  })

  it('keeps the applied draft and refuses to write it twice', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_tag_upsert', { view_id: view, name: 'StopPB', type: 'A' })
    const draftId = staged.data?.draft_id as string
    const first = await l5x.call('ftview_apply', { draft_id: draftId, output_root: 'out' })
    expect(first.error).toBeUndefined()
    // Kept so ftview_verify_import can compare it with a fresh export after the
    // vendor import; applying it a second time is refused instead.
    const second = await l5x.call('ftview_apply', { draft_id: draftId, output_root: 'out2' })
    expect(second.error?.code).toBe('DRAFT_ALREADY_APPLIED')
  })
})

describe('refusals', () => {
  it('refuses an unknown display', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_display_set', { view_id: view, display: 'Nope', attribute: 'visible', value: '0' })
    expect(staged.error?.code).toBe('COMPONENT_NOT_FOUND')
  })

  it('refuses a duplicate new display name', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_display_add', { view_id: view, copy_from: 'Main', name: 'Overview' })
    expect(staged.error?.code).toBe('COMPONENT_EXISTS')
  })

  it('refuses an output folder that already exists', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_tag_upsert', { view_id: view, name: 'StopPB', type: 'A' })
    const applied = await l5x.call('ftview_apply', { draft_id: staged.data?.draft_id, output_root: 'export' })
    expect(applied.error?.code).toBe('OUTPUT_EXISTS')
  })
})

describe('display naming', () => {
  it('does not put a name attribute on a gfx display', () => {
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\n  <displaySettings width="800" height="600"/>\n</gfx>\n'
    expect(renameDisplay(xml, 'Renamed')).toBe(xml)
  })

  it('renames the legacy display root that carries the name', () => {
    const renamed = renameDisplay('<Display name="Old"><Object name="A"/></Display>', 'New')
    expect(renamed).toContain('name="New"')
    expect(renamed).not.toContain('name="Old"')
  })
})
describe('resolved target paths', () => {
  it('uses the display path of a resolved target instead of "[object Object]"', () => {
    expect(targetPath({ targetKey: {}, displayPath: 'C:/Projects/out' })).toBe('C:/Projects/out')
    expect(targetPath('out')).toBe('out')
  })
})
describe('stateful controls', () => {
  it('writes button states and captions as children', () => {
    const xml = addObject('<gfx><displaySettings width="100" height="100"/></gfx>', {
      kind: 'object_add', file: 'x', type: 'momentaryButton', name: 'Start', attributes: { left: '0', top: '0', width: '10', height: '10' },
      caption: 'START', connections: { Value: 'AutoManual' },
    }, model)
    expect(xml).toContain('<states>')
    expect(xml).toContain('caption="START"')
    expect(xml).not.toContain('caption="START" backColor')
    expect(xml.indexOf('<states>')).toBeLessThan(xml.indexOf('<connections>'))
  })

  it('writes gotoButton captions as a caption child', () => {
    const xml = addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'gotoButton', name: 'Nav', attributes: { left: '0', top: '0', width: '10', height: '10', display: 'Setup Screen' }, caption: 'SETUP',
    }, model)
    expect(xml).toContain('<caption ')
    expect(xml).toContain('caption="SETUP"')
  })

  it('writes a visibility animation', () => {
    const xml = addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'panel', name: 'Banner', attributes: { left: '0', top: '0', width: '10', height: '10' },
      animations: { visibility: { expression: '{AutoRunning} = 0', expressionTrueState: 'visible' } },
    }, model)
    expect(xml).toContain('<animateVisibility')
    expect(xml).toContain('expressionTrueState="visible"')
  })
})
describe('faces written where each control declares them', () => {
  // The 142 vendor errors on a draft of the whole object library came from one
  // face shape — the push button's — applied to every stateful control. The
  // installed editor refused the four list and control selectors and the symbol:
  // 141 of the 142. These pins are what that fix has to keep true.
  const fullFace = { stateId: '0', value: 0, caption: 'AUTO', fontSize: 14, color: 'white', backColor: '#24384A', borderColor: '#0E1620', blink: false }

  it('keeps a push button face in the shape the vendor ships', () => {
    const xml = addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'momentaryButton', name: 'Start', attributes: { left: '0', top: '0', width: '10', height: '10' },
      states: [fullFace],
    }, model)
    expect(xml).toMatch(/<state [^>]*backColor="#24384A"/u)
    expect(xml).toMatch(/<caption [^>]*caption="AUTO"/u)
    expect(xml).toMatch(/<caption [^>]*fontFamily="Arial Unicode MS"/u)
    expect(xml).toMatch(/<caption [^>]*alignment="middleCenter"/u)
    // A field belongs on one element only, never repeated onto both.
    expect(xml).not.toMatch(/<state [^>]*fontFamily/u)
  })

  it('gives a list indicator face only what its own state type declares', () => {
    const xml = addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'listIndicator', name: 'Mode', attributes: { left: '0', top: '0', width: '10', height: '10' },
      states: [fullFace],
    }, model)
    // listIndicatorStateType declares value and stateId alone; its caption takes
    // the words and colours with an alignment of left|center|right, and no font.
    expect(xml).toMatch(/<state [^>]*stateId="0"/u)
    expect(xml).not.toMatch(/<state [^>]*(backColor|borderColor|blink)/u)
    expect(xml).toMatch(/<caption [^>]*caption="AUTO"/u)
    expect(xml).toMatch(/<caption [^>]*backColor="#24384A"/u)
    expect(xml).toMatch(/<caption [^>]*alignment="center"/u)
    expect(xml).not.toMatch(/<caption [^>]*(fontFamily|fontSize|wordWrap)/u)
  })

  it('writes a symbol face as image settings, which is all its schema has', () => {
    const xml = addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'symbol', name: 'Valve', attributes: { left: '0', top: '0', width: '10', height: '10' },
      states: [{ stateId: '0', value: 0, color: 'white', backColor: '#24384A', blink: false }],
    }, model)
    expect(xml).toMatch(/<imageSettings [^>]*color="white"/u)
    expect(xml).not.toContain('<caption')
    // Asking this control for words is refused where the draft is staged, rather
    // than written and then rejected on import — the old failure mode.
    expect(() => addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'symbol', name: 'Valve', attributes: { left: '0', top: '0', width: '10', height: '10' }, caption: 'OPEN',
    }, model)).toThrow(/faces declare no <caption> child/u)
  })

  it('writes a required part, which is the content model polyPolygon could not satisfy', () => {
    const xml = addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'polyPolygon', name: 'Star', attributes: { left: '0', top: '0', width: '10', height: '10' },
      children: [{ element: 'innerPolygon', attributes: { polygon: '0,0 100,0 100,100' } }],
    }, model)
    expect(xml).toMatch(/<innerPolygon [^>]*polygon="0,0 100,0 100,100"/u)
    expect(() => addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'momentaryButton', name: 'Start', attributes: { left: '0', top: '0', width: '10', height: '10' },
      children: [{ element: 'innerPolygon', attributes: {} }],
    }, model)).toThrow(/declares no <innerPolygon> child/u)
  })

  it('writes every repeat of a part, in the caller order', () => {
    // Measured on the installed editor: a plan whose polyPolygon carried two
    // <innerPolygon> rows still failed to import — "A polyPolygon must contain
    // at least 2 innerPolygons" — because the writer collected children in a map
    // keyed by element name and kept only the last row. The draft's own checks
    // passed, so nothing before the import could see the loss.
    const xml = addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'polyPolygon', name: 'Ring', attributes: { left: '0', top: '0', width: '10', height: '10' },
      children: [
        { element: 'innerPolygon', attributes: { polygon: '0 0 100 0 100 100' } },
        { element: 'innerPolygon', attributes: { polygon: '10 10 90 10 90 90' } },
      ],
    }, model)
    expect(xml.match(/<innerPolygon /gu)).toHaveLength(2)
    expect(xml).toMatch(/polygon="0 0 100 0 100 100"/u)
    expect(xml).toMatch(/polygon="10 10 90 10 90 90"/u)
    // Inside a repeat the caller's order is the order: the schema declares the
    // element once, so there is nothing else to sort the two rows by.
    expect(xml.indexOf('0 0 100 0 100 100')).toBeLessThan(xml.indexOf('10 10 90 10 90 90'))
  })

  it('writes a group, the vendor element the hand-kept contract refused outright', () => {
    // groupType is schema-declared and the most-used object in Rockwell's own
    // demos; the old RESERVED set called it "part of a display, not an object
    // type", which made a drafted panel group impossible.
    const xml = addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'group', name: 'Frame', attributes: { left: '0', top: '0', width: '100', height: '60' },
    }, model)
    expect(xml).toMatch(/<group [^>]*name="Frame"/u)
  })
})
describe('indicator binding', () => {
  it('binds a multistateIndicator through the Indicator connection', () => {
    const xml = addObject('<gfx><displaySettings/></gfx>', {
      kind: 'object_add', file: 'x', type: 'multistateIndicator', name: 'Lamp', attributes: { left: '0', top: '0', width: '10', height: '10' },
      states: [{ stateId: '0', value: 0, backColor: '#F5E11B' }, { stateId: '1', value: 1, backColor: '#45D483' }],
      connections: { Value: 'AutoManual' },
    }, model)
    expect(xml).toContain('name="Indicator"')
    expect(xml).not.toContain('name="Value"')
  })
})
describe('changing a caption', () => {
  it('updates a button caption inside its states, not as an attribute', () => {
    let xml = addObject('<gfx><displaySettings/></gfx>', { kind: 'object_add', file: 'x', type: 'momentaryButton', name: 'B', attributes: { left: '0', top: '0', width: '10', height: '10' }, caption: 'OLD' }, model)
    xml = setObject(xml, { kind: 'object_set', file: 'x', object: 'B', caption: 'NEW', attributes: {} }, model)
    expect(xml).toContain('caption="NEW"')
    expect(xml).not.toContain('caption="OLD"')
    expect(xml).not.toMatch(/<momentaryButton[^>]*caption=/u)
  })

  it('updates a gotoButton caption child', () => {
    let xml = addObject('<gfx><displaySettings/></gfx>', { kind: 'object_add', file: 'x', type: 'gotoButton', name: 'N', attributes: { left: '0', top: '0', width: '10', height: '10', display: 'Main' }, caption: 'OLD' }, model)
    xml = setObject(xml, { kind: 'object_set', file: 'x', object: 'N', caption: 'NEW', attributes: {} }, model)
    expect(xml).toContain('caption="NEW"')
    expect(xml).not.toContain('caption="OLD"')
  })
})
describe('authoring into a new draft display', () => {
  it('adds objects to a display this draft just created', async () => {
    const { l5x, view } = await opened()
    const created = await l5x.call('ftview_draft_display_create', { view_id: view, name: 'Fresh', width: 800, height: 600 })
    expect(created.error).toBeUndefined()
    const draftId = created.data?.draft_id as string
    const added = await l5x.call('ftview_draft_object_add', {
      view_id: view, draft_id: draftId, display: 'Fresh', type: 'text', name: 'Hello',
      attributes_json: '{"left":"10","top":"10","width":"200","height":"40"}', caption: 'HELLO',
    })
    expect(added.error).toBeUndefined()
    const applied = await l5x.call('ftview_apply', { draft_id: draftId, output_root: 'freshout' })
    expect(applied.error).toBeUndefined()
    const written = [...l5x.written.values()].join('\n')
    expect(written).toContain('name="Hello"')
    expect(written).toContain('HELLO')
  })
})

describe('draft layout check', () => {
  it('reports a button placed partly over a panel the same draft added', async () => {
    const { l5x, view } = await opened()
    const panel = await l5x.call('ftview_draft_object_add', {
      view_id: view, display: 'Main', type: 'panel', name: 'TopPanel',
      attributes_json: '{"left":"0","top":"0","width":"400","height":"100"}',
    })
    expect(panel.error).toBeUndefined()
    const draftId = panel.data?.draft_id as string
    const button = await l5x.call('ftview_draft_object_add', {
      view_id: view, draft_id: draftId, display: 'Main', type: 'momentaryButton', name: 'Start',
      attributes_json: '{"left":"350","top":"50","width":"120","height":"40"}',
    })
    expect(button.error).toBeUndefined()
    const validated = await l5x.call('ftview_validate', { draft_id: draftId })
    expect(validated.error).toBeUndefined()
    const overlap = (validated.data?.findings as Array<{ rule: string }>).filter(finding => finding.rule === 'DRAFT_OVERLAP')
    expect(overlap).toHaveLength(1)
  })

  it('stays quiet when the same draft places objects side by side', async () => {
    const { l5x, view } = await opened()
    const panel = await l5x.call('ftview_draft_object_add', {
      view_id: view, display: 'Main', type: 'panel', name: 'TopPanel',
      attributes_json: '{"left":"0","top":"0","width":"300","height":"100"}',
    })
    expect(panel.error).toBeUndefined()
    const draftId = panel.data?.draft_id as string
    const button = await l5x.call('ftview_draft_object_add', {
      view_id: view, draft_id: draftId, display: 'Main', type: 'momentaryButton', name: 'Start',
      attributes_json: '{"left":"320","top":"10","width":"120","height":"40"}',
    })
    expect(button.error).toBeUndefined()
    const validated = await l5x.call('ftview_validate', { draft_id: draftId })
    expect(validated.error).toBeUndefined()
    const overlap = (validated.data?.findings as Array<{ rule: string }>).filter(finding => finding.rule === 'DRAFT_OVERLAP')
    expect(overlap).toHaveLength(0)
  })
})

describe('ftview_draft_tags', () => {
  it('stages several tag rows in one call and writes them on apply', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_tags', {
      view_id: view,
      tags_json: JSON.stringify([
        { name: 'StopPB', description: 'Stop button', type: 'D' },
        { name: 'SP_Start', description: 'Start setpoint', type: 'A' },
      ]),
    })
    expect(staged.error).toBeUndefined()
    const draftId = staged.data?.draft_id as string
    const applied = await l5x.call('ftview_apply', { draft_id: draftId, output_root: 'out' })
    expect(applied.error).toBeUndefined()
    const csv = l5x.written.get('out/tags.csv') ?? ''
    expect(csv).toContain('Stop button')
    expect(csv).toContain('SP_Start')
  })

  it('refuses the batch when one entry has neither description nor type', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_tags', {
      view_id: view,
      tags_json: JSON.stringify([{ name: 'StopPB', description: 'Stop button' }, { name: 'Empty' }]),
    })
    expect(staged.error?.code).toBe('INVALID_ARGUMENT')
    const applied = await l5x.call('ftview_apply', { output_root: 'out' })
    expect(applied.error?.code).toBe('NO_DRAFT')
  })

  it('refuses malformed JSON and an empty array', async () => {
    const { l5x, view } = await opened()
    const broken = await l5x.call('ftview_draft_tags', { view_id: view, tags_json: '[' })
    expect(broken.error?.code).toBe('INVALID_ARGUMENT')
    const empty = await l5x.call('ftview_draft_tags', { view_id: view, tags_json: '[]' })
    expect(empty.error?.code).toBe('INVALID_ARGUMENT')
  })
  it('points at the renderer after writing a display', async () => {
    const { l5x, view } = await opened()
    await l5x.call('ftview_draft_object_add', {
      view_id: view,
      display: 'Main',
      type: 'panel',
      name: 'HintPanel',
      attributes_json: JSON.stringify({ left: '40', top: '300', width: '200', height: '80' }),
    })
    const applied = await l5x.call('ftview_apply', { output_root: 'hint' })
    expect(applied.error).toBeUndefined()
    const steps = (applied.next ?? []) as Array<{ tool: string; args?: Record<string, unknown> }>
    const render = steps.find(step => step.tool === 'ftview_render')
    expect(render?.args?.display).toBe('Main')
  })
  it('stages many attributes in one call and reports each one', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_display_attrs', {
      view_id: view,
      display: 'Main',
      attributes_json: JSON.stringify({ backColor: '#101820', width: 640, visible: true }),
    })
    expect(staged.error).toBeUndefined()
    expect(staged.data?.operation_count).toBe(3)
    const operations = staged.data?.operations as Array<{ attribute: string; value: string }>
    expect(operations.map(operation => operation.attribute)).toEqual(['backColor', 'width', 'visible'])
    expect(operations[1]?.value).toBe('640')
  })

  it('refuses a batch that is not a JSON object of scalars', async () => {
    const { l5x, view } = await opened()
    const broken = await l5x.call('ftview_draft_display_attrs', { view_id: view, display: 'Main', attributes_json: '[' })
    expect(broken.error?.code).toBe('INVALID_ARGUMENT')
    const array = await l5x.call('ftview_draft_display_attrs', { view_id: view, display: 'Main', attributes_json: '["a"]' })
    expect(array.error?.code).toBe('INVALID_ARGUMENT')
    const nested = await l5x.call('ftview_draft_display_attrs', { view_id: view, display: 'Main', attributes_json: '{"states":{"a":1}}' })
    expect(nested.error?.code).toBe('INVALID_ARGUMENT')
  })


  it('does not move an object when only its caption changes', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_draft_object_set', { view_id: view, display: 'Main', object: 'StartPB', caption: 'Start' })
    expect(staged.error).toBeUndefined()
    const applied = await l5x.call('ftview_apply', { draft_id: staged.data?.draft_id as string, output_root: 'out' })
    expect(applied.error).toBeUndefined()
    const written = l5x.written.get('out/Main.xml') ?? ''
    expect(written).toContain('Start')
    expect(written).not.toContain('left="10"')
    expect(written).not.toContain('top="10"')
  })

  it('reports what a bulk change would touch before staging it', async () => {
    const { l5x, view } = await opened()
    const dry = await l5x.call('ftview_bulk_set', {
      view_id: view, match_json: JSON.stringify({ name: 'Start*' }), attributes_json: JSON.stringify({ visible: '0' }), dry_run: 'yes',
    })
    expect(dry.error).toBeUndefined()
    expect(dry.data?.matched).toBe(1)
    expect(dry.data?.dry_run).toBe(true)
    const abandoned = await l5x.call('ftview_apply', { output_root: 'out' })
    expect(abandoned.error?.code).toBe('NO_DRAFT')
  })

  it('stages one change per matching object across displays', async () => {
    const { l5x, view } = await opened()
    const staged = await l5x.call('ftview_bulk_set', {
      view_id: view, match_json: JSON.stringify({ name: '*' }), attributes_json: JSON.stringify({ visible: '0' }),
    })
    expect(staged.error).toBeUndefined()
    expect(staged.data?.matched).toBe(2)
    expect(staged.data?.displays).toBe(2)
    const applied = await l5x.call('ftview_apply', { draft_id: staged.data?.draft_id as string, output_root: 'out' })
    expect(applied.error).toBeUndefined()
    expect(l5x.written.get('out/Main.xml')).toContain('visible="0"')
    expect(l5x.written.get('out/Overview.xml')).toContain('visible="0"')
  })

  it('refuses a bulk change that matches nothing and names the types it saw', async () => {
    const { l5x, view } = await opened()
    const result = await l5x.call('ftview_bulk_set', {
      view_id: view, match_json: JSON.stringify({ type: 'keypadButton' }), attributes_json: JSON.stringify({ visible: '0' }),
    })
    expect(result.error?.code).toBe('NO_MATCH')
    expect(result.error?.fix).toContain('Object')
  })
})

describe('artwork beside the display', () => {
  it('copies an image the display names into the applied folder', async () => {
    const files = exportFiles()
    files.set('export/Main.xml', '<Display name="Main"><Object name="StartPB"/><Image name="Logo" imageName="Logo"/></Display>')
    files.set('export/Images/Logo.png', '\u0089PNG-bytes')
    const l5x = harness(files, { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const view = open.data?.view_id as string
    await l5x.call('ftview_draft_object_add', { view_id: view, display: 'Main', type: 'text', name: 'Hint', attributes_json: JSON.stringify({ left: 4, top: 4, width: 60, height: 20, caption: 'Ready' }) })
    const applied = await l5x.call('ftview_apply', { output_root: 'out' })
    const data = applied.data as { images: string[]; missing_images: string[] }
    expect(data.images).toContain('Logo.png')
    expect(data.missing_images).toEqual([])
    expect(l5x.written.has('out/Images/Logo.png')).toBe(true)
  })
})

describe('package scope', () => {
  it('a full package lists every display and copies artwork an untouched display names', async () => {
    const files = exportFiles()
    files.set('export/Overview.xml', '<Display name="Overview"><Image name="Plate" imageName="Plate"/></Display>')
    files.set('export/Images/Plate.png', '\u0089PNG-plate')
    const l5x = harness(files, { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const view = open.data?.view_id as string
    await l5x.call('ftview_draft_object_add', { view_id: view, display: 'Main', type: 'text', name: 'Hint', attributes_json: JSON.stringify({ left: 4, top: 4, width: 60, height: 20, caption: 'Ready' }) })
    const applied = await l5x.call('ftview_apply', { output_root: 'out', package: 'full' })
    const data = applied.data as { package: string; manifest: string; images: string[] }
    expect(data.package).toBe('full')
    expect(data.images).toContain('Plate.png')
    const manifest = l5x.written.get(`out/${data.manifest}`) ?? ''
    expect(manifest).toContain('display="Main"')
    expect(manifest).toContain('display="Overview"')
  })

  it('a delta package lists only the changed display', async () => {
    const { l5x, view } = await opened()
    await l5x.call('ftview_draft_object_add', { view_id: view, display: 'Main', type: 'text', name: 'Hint', attributes_json: JSON.stringify({ left: 4, top: 4, width: 60, height: 20, caption: 'Ready' }) })
    const applied = await l5x.call('ftview_apply', { output_root: 'out' })
    const data = applied.data as { package: string; manifest: string }
    const manifest = l5x.written.get(`out/${data.manifest}`) ?? ''
    expect(data.package).toBe('delta')
    expect(manifest).toContain('display="Main"')
    expect(manifest).not.toContain('display="Overview"')
  })
})

describe('object drift between a draft and an export', () => {
  const application = {
    root: 'export',
    name: 'Line',
    displays: [
      {
        file: 'Main.xml',
        name: 'Main',
        parseError: undefined,
        objects: [
          { type: 'panel', name: 'Frame', attributes: { left: '20', top: '20', width: '100', height: '40' } },
        ],
      },
    ],
    tags: [],
  } as unknown as Application
  const draft = (operations: unknown[]) => ({ id: 'd1', operations } as unknown as EditDraft)

  it('reports a staged object the export does not contain', () => {
    const verdict = verifyDraft(draft([
      { kind: 'object_add', file: 'Main.xml', type: 'panel', name: 'NeverImported', attributes: { left: '10' } },
    ]), application)
    expect(verdict.landed).toBe(false)
    expect(verdict.missing).toBe(1)
    expect(verdict.displays[0]?.missing).toContain('NeverImported')
  })

  it('reports geometry drift on an object the export has', () => {
    const verdict = verifyDraft(draft([
      { kind: 'object_set', file: 'Main.xml', object: 'Frame', attributes: { left: '404' } },
    ]), application)
    expect(verdict.landed).toBe(false)
    expect(verdict.changed).toBe(1)
    const row = verdict.displays[0]?.changed[0]?.drift.find(entry => entry.field === 'left')
    expect(row?.staged).toBe('404')
    expect(row?.landed).toBe('20')
  })

  it('accepts a draft whose staged values match the export', () => {
    const verdict = verifyDraft(draft([
      { kind: 'object_set', file: 'Main.xml', object: 'Frame', attributes: { left: '20', top: '20' } },
    ]), application)
    expect(verdict.landed).toBe(true)
    expect(verdict.matched).toBe(1)
  })
})

describe('apply carries artwork', () => {
  const DISPLAY = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
    '    <displaySettings width="640" height="480" backColor="#FFFFFF"/>',
    '    <image name="Logo" left="10" top="10" width="120" height="60" imageName="Logo"/>',
    '    <text name="Title" left="10" top="100" width="200" height="20" caption="Before"/>',
    '</gfx>',
    '',
  ].join('\n')

  it('writes Images/ beside the displays it copies', async () => {
    const l5x = harness(new Map([
      ['export/Displays/Main.xml', DISPLAY],
      ['export/Images/Logo.png', 'PNG-bytes'],
      ['export/Tags/Tags.csv', CSV],
    ]), { edit: true })
    const opened = await l5x.call('ftview_open', { root: 'export' })
    expect(opened.error).toBeUndefined()
    const staged = await l5x.call('ftview_draft_display_set', {
      view_id: opened.data?.view_id,
      display: 'Main',
      object: 'Title',
      attribute: 'caption',
      value: 'After',
    })
    expect(staged.error).toBeUndefined()
    const applied = await l5x.call('ftview_apply', { output_root: 'out' })
    expect(applied.error).toBeUndefined()
    expect(l5x.written.get('out/Images/Logo.png')).toBe('PNG-bytes')
    expect(l5x.written.get('out/Displays/Main.xml')).toContain('After')
  })
})

describe('verify against a hand-made export', () => {
  const DISPLAY = (caption: string): string => [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
    '    <displaySettings width="640" height="480" backColor="#FFFFFF"/>',
    `    <text name="Title" left="10" top="10" width="200" height="20" caption="${caption}"/>`,
    '</gfx>',
    '',
  ].join('\n')

  it('proves the staged object landed without the vendor exporter', async () => {
    const l5x = harness(new Map([
      ['base/Displays/Main.xml', DISPLAY('Before')],
      ['base/Tags/Tags.csv', CSV],
      ['landed/Displays/Main.xml', DISPLAY('After')],
      ['landed/Tags/Tags.csv', CSV],
    ]), { edit: true })
    const opened = await l5x.call('ftview_open', { root: 'base' })
    const staged = await l5x.call('ftview_draft_display_set', {
      view_id: opened.data?.view_id,
      display: 'Main',
      object: 'Title',
      attribute: 'caption',
      value: 'After',
    })
    expect(staged.error).toBeUndefined()
    const verified = await l5x.call('ftview_verify_import', {
      application: 'AnyApp',
      export_root: 'landed',
    })
    expect(verified.error).toBeUndefined()
    expect(verified.summary).toContain('1/1 display(s) match')
    expect(verified.summary).toContain('staged objects all landed')
  })

  it('treats vendor default attributes as normalisation, not a mismatch', async () => {
    const display = (attributes: string, caption: string, colour: string) => [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME16.xsd">',
      `    <displaySettings width="640" height="480" backColor="#FFFFFF"${attributes}/>`,
      `    <text name="Title" left="10" top="10" width="200" height="20" foreColor="${colour}" caption="${caption}"/>`,
      '</gfx>',
      '',
    ].join('\n')
    const l5x = harness(new Map([
      ['base/Displays/Main.xml', display('', 'Before', '#FFFFFF')],
      ['base/Tags/Tags.csv', CSV],
      ['landed/Displays/Main.xml', display(' displayNumber="1"', 'After', 'white')],
      ['landed/Tags/Tags.csv', CSV],
    ]), { edit: true })
    const opened = await l5x.call('ftview_open', { root: 'base' })
    await l5x.call('ftview_draft_display_set', {
      view_id: opened.data?.view_id,
      display: 'Main',
      object: 'Title',
      attribute: 'caption',
      value: 'After',
    })
    const verified = await l5x.call('ftview_verify_import', {
      application: 'AnyApp',
      export_root: 'landed',
    })
    expect(verified.error).toBeUndefined()
    expect(verified.summary).toContain('1/1 display(s) match')
    expect(verified.summary).toContain('vendor added 1 default attribute(s)')
    expect(verified.data?.normalised).toHaveLength(1)
  })

  it('refuses to guess when the vendor export cannot run', async () => {
    const l5x = harness(new Map([
      ['base/Displays/Main.xml', DISPLAY('Before')],
      ['base/Tags/Tags.csv', CSV],
    ]), { edit: true })
    const opened = await l5x.call('ftview_open', { root: 'base' })
    await l5x.call('ftview_draft_display_set', {
      view_id: opened.data?.view_id,
      display: 'Main',
      object: 'Title',
      attribute: 'caption',
      value: 'After',
    })
    const verified = await l5x.call('ftview_verify_import', { application: 'AnyApp' })
    expect(verified.error?.code).toBe('NO_IMPORT_PROOF')
    expect(verified.error?.fix).toContain('export_root')
  })

  it('names the export it compared against', async () => {
    const l5x = harness(new Map([
      ['base/Displays/Main.xml', DISPLAY('Before')],
      ['base/Tags/Tags.csv', CSV],
      ['landed/Displays/Main.xml', DISPLAY('After')],
      ['landed/Tags/Tags.csv', CSV],
    ]), { edit: true })
    const opened = await l5x.call('ftview_open', { root: 'base' })
    await l5x.call('ftview_draft_display_set', {
      view_id: opened.data?.view_id,
      display: 'Main',
      object: 'Title',
      attribute: 'caption',
      value: 'After',
    })
    const verified = await l5x.call('ftview_verify_import', {
      application: 'AnyApp',
      export_root: 'landed',
    })
    expect(verified.summary).toContain('Compared against the export you passed')
  })

  it('reports a display that did not land as staged', async () => {
    const l5x = harness(new Map([
      ['base/Displays/Main.xml', DISPLAY('Before')],
      ['base/Tags/Tags.csv', CSV],
      ['landed/Displays/Main.xml', DISPLAY('Something else')],
      ['landed/Tags/Tags.csv', CSV],
    ]), { edit: true })
    const opened = await l5x.call('ftview_open', { root: 'base' })
    await l5x.call('ftview_draft_display_set', {
      view_id: opened.data?.view_id,
      display: 'Main',
      object: 'Title',
      attribute: 'caption',
      value: 'After',
    })
    const verified = await l5x.call('ftview_verify_import', {
      application: 'AnyApp',
      export_root: 'landed',
    })
    expect(verified.error).toBeUndefined()
    expect(verified.summary).toContain('0/1 display(s) match')
  })
})

describe('full-row tag authoring', () => {
  // A wizard export: header BEFORE the version line, comma-separated with a leading
  // ';' comment, folder rows marked "F", then quoted tag rows under a ";Tag Section".
  const WIZARD = [
    ';Tag Type, Tag Name, Tag Description, Read Only, Data Source, Security Code, Alarmed, Native Type, Value Type, Min Analog, Max Analog, Initial Analog, Scale, Offset, DeadBand, Units, Off Label Digital, On Label Digital, Initial Digital, Length String, Initial String, Retentive, Address',
    ';###002 - THIS LINE CONTAINS VERSION INFORMATION. DO NOT REMOVE!!!',
    '',
    ';Folders Section (Must define folders before tags)',
    '"F","Machine1","Machine folder","F"',
    '',
    ';Tag Section',
    '"A","Speed","Motor speed","F","D","","F","I","L","0","100","0","1","0","0","rpm","","","","","","0","PLC::[Prog]:Speed"',
    '',
  ].join('\r\n')

  /** The tag rows a written CSV parses back to, keyed by header name. */
  const rowsOf = (csv: string): Map<string, Record<string, string>> => {
    const parsed = parseTagCsv(csv)
    const map = new Map<string, Record<string, string>>()
    for (const row of parsed.rows) map.set(row.raw['Tag Name'] ?? '', row.raw)
    return map
  }

  it('writes a full analog row that parses back with every column set', () => {
    const next = upsertTag(WIZARD, {
      kind: 'tag_upsert', name: 'Level', type: 'A', description: 'Tank level', readOnly: 'F', dataSource: 'D',
      alarmed: 'T', nativeType: 'F', valueType: 'F', min: '0', max: '100', initial: '50', scale: '1', offset: '0', deadBand: '2', units: '%', retentive: '0', address: 'PLC::[Prog]:Level',
    })
    // The header stays the wizard's comma header, never rewritten to semicolons.
    expect(next.split('\r\n')[0]).toContain('Tag Type, Tag Name')
    const level = rowsOf(next).get('Level')
    expect(level).toBeDefined()
    expect(level?.['Tag Description']).toBe('Tank level')
    expect(level?.['Units']).toBe('%')
    expect(level?.['Address']).toBe('PLC::[Prog]:Level')
    expect(level?.['Max Analog']).toBe('100')
    // The folder row is never mistaken for the header and stays intact.
    expect(next).toContain('"F","Machine1","Machine folder","F"')
  })

  it('updates description and address on an existing wizard row without touching other columns', () => {
    const next = upsertTag(WIZARD, { kind: 'tag_upsert', name: 'Speed', description: 'Motor rpm', address: 'PLC::[Prog]:RPM' })
    const speed = rowsOf(next).get('Speed')
    expect(speed?.['Tag Description']).toBe('Motor rpm')
    expect(speed?.['Address']).toBe('PLC::[Prog]:RPM')
    // Untouched cells survive the round-trip: units and the analog maximum remain.
    expect(speed?.['Units']).toBe('rpm')
    expect(speed?.['Max Analog']).toBe('100')
  })

  it('keeps a semicolon export semicolon-delimited when a row is edited', () => {
    const semi = [
      ';###002 - THIS LINE CONTAINS VERSION INFORMATION. DO NOT REMOVE!!!',
      'Tag Type;Tag Name;Tag Description;Data Source;Address',
      'A;Speed;Motor speed;PLC;PLC::[Prog]:Speed',
      '',
    ].join('\n')
    const next = upsertTag(semi, { kind: 'tag_upsert', name: 'Speed', description: 'Motor rpm' })
    expect(next.split('\n')[1]).toBe('Tag Type;Tag Name;Tag Description;Data Source;Address')
    expect(rowsOf(next).get('Speed')?.['Tag Description']).toBe('Motor rpm')
  })

  it('refuses to set a column the export does not carry', () => {
    expect(() => upsertTag(CSV, { kind: 'tag_upsert', name: 'StartPB', address: 'PLC::[Prog]:X' })).toThrow(/Address/u)
  })
})

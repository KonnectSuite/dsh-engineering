/**
 * SVG rendering of a display, and the rasteriser fallback.
 */
import { composeSheet } from '../src/render-svg.ts'
import { existsSync, readFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { findBrowser, renderDisplaySvg, settingsFromXml } from '../src/render-svg.ts'
import { parseDisplay } from '../src/model.ts'
import { harness } from './harness.ts'

const GFX = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
  '    <displaySettings width="800" height="600" backColor="#101820"/>',
  '    <screen name="Header" type="panel" left="0" top="0" width="800" height="80" backColor="#005A8C"/>',
  '    <screen name="Title" type="text" left="24" top="24" width="400" height="32" fontSize="28" color="#FFFFFF" caption="PILOT &amp; LINE"/>',
  '    <screen name="Start" type="momentaryButton" left="40" top="120" width="160" height="48" fontSize="18" caption="START" backColor="#FFFFFF"/>',
  '    <screen name="Lamp" type="multistateIndicator" left="240" top="120" width="40" height="40" backColor="#00C853"/>',
  '    <screen name="Hidden" type="text" left="0" top="0" caption="no geometry"/>',
  '</gfx>',
  '',
].join('\n')

describe('settingsFromXml', () => {
  it('reads the canvas and falls back to the template defaults', () => {
    expect(settingsFromXml(GFX)).toEqual({ width: 800, height: 600, backColor: '#101820' })
    expect(settingsFromXml('<gfx></gfx>')).toEqual({ width: 640, height: 480, backColor: '#C6C6C6' })
  })
})

describe('renderDisplaySvg', () => {
  const settings = settingsFromXml(GFX)
  const objects = [
    { type: 'panel', name: 'Header', attributes: { left: '0', top: '0', width: '800', height: '80', backColor: '#005A8C' } },
    { type: 'text', name: 'Title', attributes: { left: '24', top: '24', width: '400', height: '32', fontSize: '28', color: '#FFFFFF', caption: 'PILOT & LINE' } },
    { type: 'momentaryButton', name: 'Start', attributes: { left: '40', top: '120', width: '160', height: '48', fontSize: '18', caption: 'START', backColor: '#FFFFFF' } },
    { type: 'multistateIndicator', name: 'Lamp', attributes: { left: '240', top: '120', width: '40', height: '40', backColor: '#00C853' } },
    { type: 'text', name: 'Hidden', attributes: {} },
  ]

  it('draws the canvas and the geometry of each object', () => {
    const result = renderDisplaySvg('Overview', objects, settings)
    expect(result.width).toBe(800)
    expect(result.height).toBe(600)
    expect(result.drawn).toBe(4)
    expect(result.skipped).toEqual(['Hidden'])
    expect(result.svg).toContain('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"')
    expect(result.svg).toContain('fill="#101820"')
    expect(result.svg).toContain('<rect x="0" y="0" width="800" height="80" fill="#005A8C"/>')
  })

  it('escapes text and centres button captions', () => {
    const result = renderDisplaySvg('Overview', objects, settings)
    expect(result.svg).toContain('PILOT &amp; LINE')
    expect(result.svg).toContain('text-anchor="middle"')
    expect(result.svg).toContain('>START</text>')
  })

  it('draws indicators as circles', () => {
    const result = renderDisplaySvg('Overview', objects, settings)
    expect(result.svg).toContain('<circle cx="260" cy="140" r="20" fill="#00C853"/>')
  })

  it('inlines a raster the display references', () => {
    const images = new Map([['Carpenter', { mime: 'image/png', base64: 'AAAA' }]])
    const result = renderDisplaySvg('Overview', [{ type: 'image', name: 'Logo', attributes: { left: '10', top: '10', width: '100', height: '40', imageName: 'Carpenter' } }], settings, images)
    expect(result.svg).toContain('href="data:image/png;base64,AAAA"')
  })

  it('labels an image whose file was not found', () => {
    const result = renderDisplaySvg('Overview', [{ type: 'image', name: 'Logo', attributes: { left: '10', top: '10', width: '100', height: '40', imageName: 'Missing' } }], settings)
    expect(result.svg).toContain('>Logo</text>')
  })
  it('labels widgets it cannot render instead of dropping them', () => {
    const result = renderDisplaySvg('Overview', [{ type: 'vendorWidget', name: 'Trend1', attributes: { left: '10', top: '10', width: '100', height: '50' } }], settings)
    expect(result.svg).toContain('>Trend1</text>')
  })

  it('reads a staged line as percent of its box and an exported one as pixels', () => {
    const object = { type: 'line', name: 'Rule', attributes: { left: '10', top: '10', width: '100', height: '10', line: '0 0 100 0', lineWidth: '2' } }
    const drafted = renderDisplaySvg('Draft', [object], settings, new Map(), { mode: 'draft' })
    expect(drafted.mode).toBe('draft')
    expect(drafted.svg).toContain('points="10,10 110,10"')

    // Measured: Studio wrote `0 0 100 0` on this box as `15 15 105 15 `, i.e. the
    // same percentage with the pen inset; the display coordinates are absolute.
    const exported = renderDisplaySvg('Export', [{ ...object, attributes: { ...object.attributes, line: '15 15 105 15 ' } }], settings, new Map(), { mode: 'export' })
    expect(exported.mode).toBe('export')
    expect(exported.svg).toContain('points="15,15 105,15"')
  })

  it('draws a polygon from its path attribute', () => {
    const result = renderDisplaySvg('Draft', [{ type: 'polygon', name: 'Triangle', attributes: { left: '0', top: '0', width: '100', height: '100', path: '0 0 100 0 50 100', backColor: '#00FF00' } }], settings, new Map(), { mode: 'draft' })
    expect(result.svg).toContain('<polygon points="0,0 100,0 50,100"')
  })

  it('names the object types the installed schema does not declare', () => {
    const result = renderDisplaySvg('Overview', [
      { type: 'vendorWidget', name: 'Trend1', attributes: { left: '10', top: '10', width: '100', height: '50' } },
      { type: 'momentaryButton', name: 'Start', attributes: { left: '10', top: '10', width: '100', height: '50' } },
    ], settings)
    expect(result.unknown).toEqual(['Trend1'])
  })
})

describe('ftview_render', { timeout: 30_000 }, () => {
  it('writes the SVG next to the export and reports the browser', async () => {
    const files = new Map([['export/Displays/Overview.xml', GFX]])
    const l5x = harness(files, { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const output = join(mkdtempSync(join(tmpdir(), 'ftview-render-')), 'renders')
    const result = await l5x.call('ftview_render', { view_id: open.data?.view_id as string, display: 'Overview', output })
    expect(result.error).toBeUndefined()
    const svg = result.data?.svg as string
    expect(existsSync(svg)).toBe(true)
    expect(readFileSync(svg, 'utf8')).toContain('<svg')
    expect(result.data?.browser).toBe(findBrowser() ?? null)
  })

  it('renders the staged draft before it is applied', async () => {
    const files = new Map([['export/Displays/Overview.xml', GFX]])
    const l5x = harness(files, { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const view = open.data?.view_id as string
    const staged = await l5x.call('ftview_draft_object_add', { view_id: view, display: 'Overview', type: 'text', name: 'DraftNote', attributes_json: '{"left":"40","top":"220","width":"320","height":"24","caption":"DRAFT ONLY"}' })
    expect(staged.error).toBeUndefined()
    const output = join(mkdtempSync(join(tmpdir(), 'ftview-draft-')), 'renders')
    const result = await l5x.call('ftview_render', { view_id: view, display: 'Overview', source: 'draft', output })
    expect(result.error).toBeUndefined()
    expect(result.data?.source).toBe('draft')
    expect(readFileSync(result.data?.svg as string, 'utf8')).toContain('>DRAFT ONLY</tspan>')
  })

  it('says so when the draft does not touch the display', async () => {
    const files = new Map([['export/Displays/Overview.xml', GFX], ['export/Displays/Other.xml', GFX.replace('Overview', 'Other')]])
    const l5x = harness(files, { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const view = open.data?.view_id as string
    await l5x.call('ftview_draft_object_add', { view_id: view, display: 'Overview', type: 'text', name: 'DraftNote', attributes_json: '{"left":"10","top":"10","width":"100","height":"20","caption":"X"}' })
    const result = await l5x.call('ftview_render', { view_id: view, display: 'Other', source: 'draft' })
    expect(result.error?.code).toBe('NOT_FOUND')
  })
  it('inlines artwork from the export Images folder', async () => {
    const withImage = GFX.replace(
      '    <screen name="Hidden"',
      '    <screen name="Logo" type="image" left="0" top="0" width="40" height="40" imageName="Mark"/>',
    )
    const files = new Map([['export/Displays/Overview.xml', withImage], ['export/Images/Mark.png', 'png-bytes']])
    const l5x = harness(files, { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const output = join(mkdtempSync(join(tmpdir(), 'ftview-image-')), 'renders')
    const result = await l5x.call('ftview_render', { view_id: open.data?.view_id as string, display: 'Overview', output })
    expect(result.error).toBeUndefined()
    expect(readFileSync(result.data?.svg as string, 'utf8')).toContain('data:image/png;base64,')
  })
  it('refuses a display that is not in the export', async () => {
    const files = new Map([['export/Displays/Overview.xml', GFX]])
    const l5x = harness(files, { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const result = await l5x.call('ftview_render', { view_id: open.data?.view_id as string, display: 'Nope' })
    expect(result.error?.code).toBe('NOT_FOUND')
  })
  it('draws a vendor polyline, not a diagonal between its corners', () => {
    const display = settingsFromXml(GFX)
    const svg = renderDisplaySvg('Lines', [
      { type: 'line', name: 'Rule', attributes: { left: '10', top: '20', width: '100', height: '4', line: '12 24 80 24 80 60', lineWidth: '3', foreColor: '#112233', lineStyle: 'dash' } },
    ], display).svg
    expect(svg).toContain('points="12,24 80,24 80,60"')
    expect(svg).toContain('stroke-dasharray="6 4"')
    expect(svg).toContain('stroke-width="3"')
  })

  it('draws a trend and a bar graph as gridded tracks', () => {
    const display = settingsFromXml(GFX)
    const svg = renderDisplaySvg('Charts', [
      { type: 'barGraph', name: 'Speed', attributes: { left: '20', top: '40', width: '120', height: '40', backColor: '#001C38', borderColor: '#94A3B8', borderWidth: '1' } },
      { type: 'trend', name: 'History', attributes: { left: '20', top: '120', width: '160', height: '80', borderColor: '#94A3B8', borderWidth: '1' } },
    ], display).svg
    const lines = svg.split('<line ').length - 1
    expect(lines).toBeGreaterThanOrEqual(4)
    expect(svg).toContain('stroke-opacity="0.5"')
  })

  it('draws the caption a state face carries, not the object name', () => {
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
      '<displaySettings width="200" height="100" backColor="#C6C6C6"/>',
      '<screen>',
      '<momentaryButton name="PB1" left="10" top="10" width="80" height="30" backColor="#0088C8">',
      '<states><state stateId="Error"><caption caption="Error"/></state><state stateId="0"><caption caption="START"/></state></states>',
      '</momentaryButton>',
      '<text name="Title" left="10" top="60" width="180" height="20" caption="LINE ONE&#xA;LINE TWO" fontSize="12"/>',
      '</screen>',
      '</gfx>',
    ].join('\n')
    const parsed = parseDisplay('Faces.xml', xml)
    const svg = renderDisplaySvg('Faces', parsed.objects, settingsFromXml(xml)).svg
    expect(svg).toContain('>START</text>')
    expect(svg).not.toContain('>PB1</text>')
    expect(svg).toContain('>LINE ONE</tspan>')
    expect(svg).toContain('>LINE TWO</tspan>')
  })

  it('lifts the connections an object is wired to', () => {
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
      '<displaySettings width="200" height="100" backColor="#C6C6C6"/>',
      '<screen>',
      '<numericDisplay name="Speed" left="10" top="10" width="120" height="24">',
      '<connections><connection name="Value" expression="{Cutter}Hmi_MainDriveSpeed"/></connections>',
      '</numericDisplay>',
      '</screen>',
      '</gfx>',
    ].join('\n')
    const parsed = parseDisplay('Wired.xml', xml)
    const field = parsed.objects.find(object => object.name === 'Speed')
    expect(field?.connections).toEqual({ Value: '{Cutter}Hmi_MainDriveSpeed' })
    const svg = renderDisplaySvg('Wired', parsed.objects, settingsFromXml(xml)).svg
    expect(svg).toContain('{Cutter}Hmi_MainDrive')
  })

  it('draws the tag an indicator reads, not only its lamp', () => {
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
      '<displaySettings width="200" height="100" backColor="#C6C6C6"/>',
      '<screen>',
      '<multistateIndicator name="Ready" left="10" top="10" width="60" height="60">',
      '<connections><connection name="Indicator" expression="LineReady"/></connections>',
      '<states><state stateId="0" value="0"><caption caption="Off"/></state></states>',
      '</multistateIndicator>',
      '</screen>',
      '</gfx>',
    ].join('\n')
    const parsed = parseDisplay('Lamp.xml', xml)
    const lamp = parsed.objects.find(object => object.name === 'Ready')
    expect(lamp?.connections).toEqual({ Indicator: 'LineReady' })
    const svg = renderDisplaySvg('Lamp', parsed.objects, settingsFromXml(xml)).svg
    expect(svg).toContain('LineReady')
    expect(svg).toContain('<circle')
  })

})


describe('layout problems', () => {
  /** A display with one text object placed by the test. */
  function textDisplay(left: number, top: number, width: number, height: number, caption: string, fontSize = 12): string {
    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<gfx xmlns="http://www.rockwellautomation.com/FactoryTalk/View/ME/17.00">',
      '<screen width="640" height="480"/>',
      '<displaySettings width="640" height="480" backColor="#C6C6C6"/>',
      '<object type="text" name="Note" left="' + left + '" top="' + top + '" width="' + width + '" height="' + height + '" fontSize="' + fontSize + '" caption="' + caption + '"/>',
      '</gfx>',
    ].join('\n')
  }

  it('reports an object that leaves the canvas', () => {
    const xml = textDisplay(600, 20, 200, 40, 'Outside')
    const result = renderDisplaySvg('Outside', parseDisplay('Outside.xml', xml).objects, settingsFromXml(xml))
    expect(result.problems).toEqual([expect.objectContaining({ object: 'Note', kind: 'outside' })])
    expect(result.problems[0]?.detail).toContain('640x480')
  })
  it('outlines a problem object so the image shows where it is', () => {
    const outside = [{ type: 'panel', name: 'Wide', attributes: { left: '600', top: '10', width: '300', height: '40', backColor: '#334155' } }]
    const result = renderDisplaySvg('Main', outside, { width: 640, height: 480, backColor: '#FFFFFF' })
    expect(result.problems.length).toBe(1)
    expect(result.svg).toContain('stroke="#FF5A5F"')
    expect(result.drawn).toBe(1)
  })


  it('reports text that cannot fit its box', () => {
    const caption = 'a caption far too long for this small box'
    const xml = textDisplay(20, 20, 120, 16, caption)
    const result = renderDisplaySvg('Tight', parseDisplay('Tight.xml', xml).objects, settingsFromXml(xml))
    expect(result.problems.map(problem => problem.kind)).toEqual(['overflows'])
    expect(result.problems[0]?.detail).toContain(String(caption.length))
  })

  it('stays quiet when every box fits', () => {
    const xml = textDisplay(20, 20, 560, 200, 'Short caption')
    const result = renderDisplaySvg('Room', parseDisplay('Room.xml', xml).objects, settingsFromXml(xml))
    expect(result.problems).toEqual([])
  })
})


describe('ftview_render batch', { timeout: 60_000 }, () => {
  /** Two displays in one export. */
  function files(): Map<string, string> {
    return new Map([
      ['export/Displays/Overview.xml', GFX],
      ['export/Displays/Other.xml', GFX.replace('Overview', 'Other')],
    ])
  }

  it('draws several displays in one call and reports each one', async () => {
    const l5x = harness(files(), { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const output = join(mkdtempSync(join(tmpdir(), 'ftview-batch-')), 'renders')
    const result = await l5x.call('ftview_render', {
      view_id: open.data?.view_id as string,
      displays_json: JSON.stringify(['Overview', 'Other']),
      output,
    })
    expect(result.error).toBeUndefined()
    const screens = result.data?.screens as Array<{ display: string; svg: string; problems: unknown[] }>
    expect(screens.map(screen => screen.display)).toEqual(['Overview', 'Other'])
    for (const screen of screens) expect(existsSync(screen.svg)).toBe(true)
    expect(Array.isArray(result.data?.problems)).toBe(true)
  })

  it('writes one review sheet for a set of displays', async () => {
    const l5x = harness(files(), { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const output = join(mkdtempSync(join(tmpdir(), 'ftview-sheet-')), 'renders')
    const result = await l5x.call('ftview_render', {
      view_id: open.data?.view_id as string,
      displays_json: JSON.stringify(['Overview', 'Other']),
      output,
      sheet: 'yes',
    })
    expect(result.error).toBeUndefined()
    const sheet = String(result.data?.sheet ?? '')
    expect(sheet.endsWith('sheet.svg') || sheet.endsWith('sheet.png')).toBe(true)
    expect(existsSync(sheet)).toBe(true)
    const drawn = readFileSync(sheet.replace(/\.png$/u, '.svg'), 'utf8')
    expect(drawn).toContain('data:image/svg+xml;base64,')
    expect(drawn).toContain('display(s) from the export')
  })

  it('refuses more than eight displays in one call', async () => {
    const l5x = harness(files(), { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const result = await l5x.call('ftview_render', {
      view_id: open.data?.view_id as string,
      displays_json: JSON.stringify(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']),
    })
    expect(result.error?.code).toBe('INVALID_ARGUMENT')
    expect(result.error?.fix).toContain('eight')
  })

  it('asks for a display when neither argument is given', async () => {
    const l5x = harness(files(), { edit: true })
    const open = await l5x.call('ftview_open', { root: 'export' })
    const result = await l5x.call('ftview_render', { view_id: open.data?.view_id as string })
    expect(result.error?.code).toBe('INVALID_ARGUMENT')
  })
})

describe('review sheet', () => {
  it('stacks drawings with a title each and embeds their documents', () => {
    const one = '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"></svg>'
    const two = '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480"></svg>'
    // The sheet embeds each drawing's raster through its image: headless Chrome
    // cannot rasterise an SVG nested inside an <image>, so the tool passes the
    // PNG a browser produced, or the SVG bytes when none did.
    const sheet = composeSheet([
      { name: 'Main', image: { mime: 'image/svg+xml', base64: Buffer.from(one).toString('base64') }, width: 400, height: 300 },
      { name: 'Alarms', image: { mime: 'image/svg+xml', base64: Buffer.from(two).toString('base64') }, width: 640, height: 480 },
    ], 640, '2 display(s) from the export; no layout problems')
    expect(sheet.width).toBe(640)
    expect(sheet.height).toBeGreaterThan(300 + 480)
    expect(sheet.svg).toContain('>Main<')
    expect(sheet.svg).toContain('>Alarms<')
    expect(sheet.svg).toContain('data:image/svg+xml;base64,')
    expect(sheet.svg.split('<image ').length - 1).toBe(2)
    expect(sheet.svg).toContain('2 display(s) from the export')
  })
})

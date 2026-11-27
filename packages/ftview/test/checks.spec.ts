/**
 * Binding checks: a screen that names a tag the CSV does not declare.
 */
import { describe, expect, it } from 'vitest'
import { harness } from './harness.ts'

/** A comma-delimited Studio tag export with two tags. */
const CSV = [
  ';###002 - THIS LINE CONTAINS VERSION INFORMATION. DO NOT REMOVE!!!',
  'Tag Type;Tag Name;Tag Description;Read Only;Data Source;Native Type',
  'A;StartPB;Start pushbutton;False;PLC;BOOL',
  'A;BeltSpeed;Belt speed setpoint;False;PLC;REAL',
  '',
].join('\n')

/** One display that binds two known tags and one unknown tag. */
const DISPLAY = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
  '    <displaySettings width="640" height="480" backColor="#C6C6C6"/>',
  '    <object type="numericDisplay" name="Speed"><connections><connection name="Value" expression="BeltSpeed"/></connections></object>',
  '    <object type="numericDisplay" name="SpeedTypo"><connections><connection name="Value" expression="BeltSped"/></connections></object>',
  '    <object type="momentaryButton" name="Start"><connections><connection name="Value" expression="StartPB"/></connections></object>',
  '    <object type="numericDisplay" name="Literal"><connections><connection name="Value" expression="123"/></connections></object>',
  '    <object type="numericDisplay" name="System"><connections><connection name="Value" expression="{::[Shortcut]Tag}"/></connections></object>',
  '</gfx>',
  '',
].join('\n')

/** Open the fixture. */
async function opened() {
  const l5x = harness(new Map([
    ['export/Displays/Main.xml', DISPLAY],
    ['export/tags.csv', CSV],
  ]))
  const open = await l5x.call('ftview_open', { root: 'export' })
  expect(open.error).toBeUndefined()
  return l5x
}

describe('GOTO_TARGET_MISSING', () => {
  it('reports a navigation button that names no display', async () => {
    const gfx = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
      '    <displaySettings width="640" height="480"/>',
      '    <object type="gotoButton" name="ToManual" display="Manual" width="100" height="40"><caption><text>MANUAL</text></caption></object>',
      '    <object type="gotoButton" name="ToTypo" display="Manaul" width="100" height="40"><caption><text>MANAUL</text></caption></object>',
      '</gfx>',
      '',
    ].join('\n')
    const l5x = harness(new Map([
      ['export/Displays/Main.xml', gfx],
      ['export/Displays/Manual.xml', gfx.replaceAll('Manaul', 'Manual').replaceAll('ToTypo', 'ToManual2')],
    ]))
    await l5x.call('ftview_open', { root: 'export' })
    const checked = await l5x.call('ftview_check', {})
    const rows = (checked.data?.findings ?? []).filter(finding => finding.rule === 'GOTO_TARGET_MISSING')
    expect(rows).toHaveLength(1)
    expect(rows[0]?.evidence).toMatchObject({ display: 'Main', object: 'ToTypo', target: 'Manaul' })
    expect(String(rows[0]?.message)).toContain('"Manaul"')
  })
})

describe('TAG_NOT_BOUND', () => {
  it('reports the misspelled tag and nothing else', async () => {
    const l5x = await opened()
    const checked = await l5x.call('ftview_check', {})
    expect(checked.error).toBeUndefined()
    const findings = (checked.data?.findings ?? []) as Array<Record<string, unknown>>
    const unbound = findings.filter(finding => finding.rule === 'TAG_NOT_BOUND')
    expect(unbound).toHaveLength(1)
    expect(unbound[0]?.evidence).toMatchObject({ display: 'Main', object: 'SpeedTypo', expression: 'BeltSped' })
    expect(String(unbound[0]?.message)).toContain('"BeltSped"')
  })

  it('reads a brace-wrapped expression and skips an alias binding', async () => {
    const l5x = harness(new Map([
      ['export/Displays/Main.xml', [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
        '    <displaySettings width="640" height="480" backColor="#C6C6C6"/>',
        '    <object type="numericDisplay" name="Good"><connections><connection name="Value" expression="{BeltSpeed}"/></connections></object>',
        '    <object type="numericDisplay" name="Bad"><connections><connection name="Value" expression="{BeltSped}"/></connections></object>',
        '    <object type="numericDisplay" name="Alias"><connections><connection name="Value" expression="{[PLC]BeltSpeed}"/></connections></object>',
        '</gfx>',
        '',
      ].join('\n')],
      ['export/tags.csv', CSV],
    ]))
    await l5x.call('ftview_open', { root: 'export' })
    const checked = await l5x.call('ftview_check', {})
    const rows = (checked.data?.findings ?? []).filter(finding => finding.rule === 'TAG_NOT_BOUND')
    expect(rows).toHaveLength(1)
    expect(rows[0]?.evidence).toMatchObject({ object: 'Bad', expression: '{BeltSped}' })
  })

  it('stays quiet on an export with no tag CSV', async () => {
    const l5x = harness(new Map([['export/Displays/Main.xml', DISPLAY]]))
    const open = await l5x.call('ftview_open', { root: 'export' })
    expect(open.error).toBeUndefined()
    const checked = await l5x.call('ftview_check', {})
    const findings = (checked.data?.findings ?? []) as Array<Record<string, unknown>>
    expect(findings.filter(finding => finding.rule === 'TAG_NOT_BOUND')).toHaveLength(0)
  })
})

describe('GLOBAL_LINK_ORPHAN', () => {
  // A real export puts globals under a "Global Objects" folder (with the space)
  // and cites them as "<global name>.<object>" in linkBaseObject.
  const BANNER = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
    '    <displaySettings width="800" height="60"/>',
    '    <group name="Group1" visible="true" isReferenceObject="true"/>',
    '</gfx>',
    '',
  ].join('\n')

  function screen(linksTo: string) {
    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
      '    <displaySettings width="800" height="600"/>',
      `    <group name="Chrome" visible="true" isReferenceObject="true" linkSize="true" linkConnections="true" linkAnimations="linkWithExpression" linkBaseObject="${linksTo}"/>`,
      '</gfx>',
      '',
    ].join('\n')
  }

  it('flags a link to a global the export does not ship, and accepts a real one', async () => {
    const l5x = harness(new Map([
      ['export/Global Objects/Banner.xml', BANNER],
      ['export/Displays/Main.xml', screen('Banner.Group1')],
      ['export/Displays/Orphan.xml', screen('Ghost.Group9')],
    ]))
    await l5x.call('ftview_open', { root: 'export' })
    const checked = await l5x.call('ftview_check', {})
    const rows = (checked.data?.findings ?? []).filter(finding => finding.rule === 'GLOBAL_LINK_ORPHAN')
    expect(rows).toHaveLength(1)
    expect(rows[0]?.evidence).toMatchObject({ display: 'Orphan', object: 'Chrome', base: 'Ghost.Group9' })
    expect(String(rows[0]?.message)).toContain('"Ghost.Group9"')
  })

  it('matches a global name containing a space by its prefix', async () => {
    const l5x = harness(new Map([
      ['export/Global Objects/Screen Objects.xml', BANNER],
      ['export/Displays/Main.xml', screen('Screen Objects.Polygon43')],
    ]))
    await l5x.call('ftview_open', { root: 'export' })
    const checked = await l5x.call('ftview_check', {})
    const rows = (checked.data?.findings ?? []).filter(finding => finding.rule === 'GLOBAL_LINK_ORPHAN')
    expect(rows).toHaveLength(0)
  })
})

describe('SECURITY_GATE_UNREACHABLE', () => {
  function gated(code: string) {
    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
      `    <displaySettings width="800" height="600" securityCode="${code}"/>`,
      '    <text name="Label" width="100" height="20"><caption><text>SETUP</text></caption></text>',
      '</gfx>',
      '',
    ].join('\n')
  }

  it('flags a gated display when no login control exists anywhere', async () => {
    const l5x = harness(new Map([
      ['export/Displays/Main.xml', gated('*')],
      ['export/Displays/Setup.xml', gated('B')],
    ]))
    await l5x.call('ftview_open', { root: 'export' })
    const checked = await l5x.call('ftview_check', {})
    const rows = (checked.data?.findings ?? []).filter(finding => finding.rule === 'SECURITY_GATE_UNREACHABLE')
    expect(rows).toHaveLength(1)
    expect(rows[0]?.evidence).toMatchObject({ display: 'Setup', securityCode: 'B' })
    expect(String(rows[0]?.message)).toContain('"B"')
  })

  it('stays quiet once a loginButton exists', async () => {
    const l5x = harness(new Map([
      ['export/Displays/Main.xml', [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<gfx xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="Gfx-ME17.xsd">',
        '    <displaySettings width="800" height="600"/>',
        '    <loginButton name="LoginButton1" width="55" height="66" keyAssignment="F8"/>',
        '</gfx>',
        '',
      ].join('\n')],
      ['export/Displays/Setup.xml', gated('B')],
    ]))
    await l5x.call('ftview_open', { root: 'export' })
    const checked = await l5x.call('ftview_check', {})
    const rows = (checked.data?.findings ?? []).filter(finding => finding.rule === 'SECURITY_GATE_UNREACHABLE')
    expect(rows).toHaveLength(0)
  })
})

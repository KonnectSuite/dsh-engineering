import { describe, expect, it } from 'vitest'
import { buildModuleEditExport, moduleDescriptions, readModuleDescription } from '../src/engine/io-description.ts'
import { parseXml } from '../src/model/xml.ts'

const MODULES = `<?xml version="1.0" encoding="UTF-8"?>
<RSLogix5000Content SoftwareRevision="37.11" TargetType="Controller">
  <Controller Use="Target" Name="Line" ProcessorType="5069-L310ERS2" MajorRev="37" MinorRev="11">
    <Modules>
      <Module Name="Local:1" CatalogNumber="5069-IY4/A" ParentModule="Local" ParentModPortId="1" Inhibited="false">
        <Description><![CDATA[Old analog card]]></Description>
        <Connection>
          <InputTag>
            <Comments><Comment Operand=".CH00.DATA"><![CDATA[Old channel]]></Comment></Comments>
            <EngineeringUnits><EngineeringUnit Operand=".CH00.DATA"><![CDATA[V]]></EngineeringUnit></EngineeringUnits>
            <Data>0</Data>
          </InputTag>
        </Connection>
      </Module>
      <Module Name="Local:2" CatalogNumber="5069-OB16/A" ParentModule="Local" ParentModPortId="2" Inhibited="false">
        <Connection>
          <OutputTag>
            <Comments><Comment Operand=".PT00.DATA"><![CDATA[Old point]]></Comment></Comments>
            <Data>0</Data>
          </OutputTag>
        </Connection>
      </Module>
    </Modules>
  </Controller>
</RSLogix5000Content>`

describe('I/O module descriptions', () => {
  it('reads the module description and channel text', () => {
    const module = readModuleDescription(MODULES, 'Local:1')
    expect(module.description).toBe('Old analog card')
    expect(module.points).toEqual([{ operand: '.CH00.DATA', index: 0, description: 'Old channel', engineering_units: 'V' }])
    const digital = readModuleDescription(MODULES, 'Local:2')
    expect(digital.points).toEqual([{ operand: '.PT00.DATA', index: 0, description: 'Old point', engineering_units: '' }])
  })

  it('builds a module-target partial import and keeps the controller as context', () => {
    const built = buildModuleEditExport(MODULES, {
      module: 'Local:1',
      description: 'New analog card',
      channels: [{ operand: '.CH00.DATA', description: 'New channel', engineering_units: 'mA' }],
    })
    expect(built.changes[0]?.description).toBe('New analog card')
    expect(built.changes[0]?.channels[0]).toEqual({ operand: '.CH00.DATA', description: 'New channel', engineering_units: 'mA' })
    expect(built.xml).toContain('TargetType="Module"')
    expect(built.xml).toContain('Use="Target"')
    expect(built.xml).toContain('Use="Context"')
    expect(built.xml).toContain('New channel')
    expect(built.xml).toContain('mA')
    expect(() => parseXml(built.xml)).not.toThrow()
  })

  it('resolves a channel index to the operand the module already uses', () => {
    const built = buildModuleEditExport(MODULES, { module: 'Local:2', channels: [{ channel: 0, description: 'Point zero' }] })
    expect(built.changes[0]?.channels[0]?.operand).toBe('.PT00.DATA')
    expect(built.xml).toContain('Point zero')
  })

  it('refuses an edit that changes nothing', () => {
    expect(() => buildModuleEditExport(MODULES, { module: 'Local:1', description: 'Old analog card' })).toThrowError(/changes nothing/u)
  })

  it('names the modules the export contains', () => {
    expect(moduleDescriptions(MODULES).map(module => module.name)).toEqual(['Local:1', 'Local:2'])
  })
})
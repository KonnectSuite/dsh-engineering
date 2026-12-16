import { describe, expect, it } from 'vitest'
import { harness, type Harness } from './harness.ts'
import { aoi, l5x, program, rllRoutine, tag, task } from './l5x-build.ts'

/**
 * The S5 migration shape: OSR one-shots in a plain series, inside a parallel branch, and
 * two on one rung; one more in a second program; and one inside an AOI routine the draft
 * must report but never stage.
 */
const bulkBytes = new TextEncoder().encode(l5x({
  name: 'BulkFixture',
  tags: [tag('Start'), tag('Run'), tag('Stop'), tag('Bit1'), tag('Bit2'), tag('Bit3')].join(''),
  programs: [
    program('Main', rllRoutine('MainRoutine', [
      { text: 'XIC(Start)OSR(Bit1,Bit2)OTE(Run);' },
      { text: '[XIC(Start),XIC(Bit2)]OSR(Bit1,Bit2)OTE(Run);' },
      { text: 'XIC(Stop)OSR(Bit1,Bit2)OSR(Bit2,Bit1)OTE(Run);' },
      { text: 'XIC(Run)OTE(Run);' },
    ])),
    program('Other', rllRoutine('OtherRoutine', [
      { text: 'XIC(Start)OSR(Bit1,Bit2)OTE(Run);' },
    ])),
  ].join(''),
  aois: aoi('AOI_A', {
    localTags: tag('AoiBit'),
    routines: rllRoutine('AoiRoutine', [{ text: 'XIC(AoiBit)OSR(AoiBit,Bit2)OTE(Run);' }]),
  }),
  tasks: task('MainTask', ['Main', 'Other']),
}))

/** Open the bulk fixture in a fresh chat and return the harness plus the source project id. */
async function opened(): Promise<{ l5x: Harness; sourceId: unknown }> {
  const files = new Map<string, Uint8Array>([['bulk.l5x', bulkBytes]])
  const l5x = harness(files, { editing: true })
  const open = await l5x.call('l5x_open_project', { path: 'bulk.l5x' })
  expect(open.error).toBeUndefined()
  return { l5x, sourceId: open.data?.project_id }
}

describe('l5x_draft_bulk_replace', () => {
  it('stages one replace_rung per changed rung, branches and double sites included', async () => {
    const { l5x, sourceId } = await opened()
    const staged = await l5x.call('l5x_draft_bulk_replace', {
      instruction: 'OSR', to: 'ONS', operands: [{ source: 1 }], program: 'Main',
    })
    expect(staged.error).toBeUndefined()
    expect(staged.data?.sites_staged).toBe(3)
    // Four instances: the branch rung and the double-site rung each carry one and two.
    expect(staged.data?.instances).toBe(4)
    expect((staged.data?.sites as { rung: number }[]).map(site => site.rung)).toEqual([0, 1, 2])
    expect(staged.summary).toContain('4 OSR instance(s) → ONS')

    const validated = await l5x.call('l5x_draft_validate', {})
    expect(validated.error).toBeUndefined()

    const applied = await l5x.call('l5x_draft_apply', { output_path: 'bulk-out.L5X' })
    expect(applied.error).toBeUndefined()

    // The applied file converts only the scanned scope: Main's rungs are ONS, while the
    // unscanned program and the AOI routine keep their OSR. The source export is a
    // different matter — it is never modified, so all five OSR rungs are still there.
    const reopened = await l5x.call('l5x_open_project', { path: 'bulk-out.L5X' })
    expect(reopened.error).toBeUndefined()
    const outId = reopened.data?.project_id
    const onSites = await l5x.call('l5x_search_logic', { query: 'ONS(Bit2)', project_id: outId })
    expect(onSites.error).toBeUndefined()
    expect(onSites.data?.total).toBe(3)
    const osrInOutput = await l5x.call('l5x_search_logic', { query: 'OSR(', project_id: outId })
    expect(osrInOutput.data?.total).toBe(2)
    const osrSource = await l5x.call('l5x_search_logic', { query: 'OSR(', project_id: sourceId })
    expect(osrSource.data?.total).toBe(5)
    const onsSource = await l5x.call('l5x_search_logic', { query: 'ONS(', project_id: sourceId })
    expect(onsSource.data?.total).toBe(0)
  })

  it('refuses a mapping that copies an operand the instruction does not carry', async () => {
    const { l5x } = await opened()
    const result = await l5x.call('l5x_draft_bulk_replace', {
      instruction: 'OSR', to: 'ONS', operands: [{ source: 5 }], program: 'Main',
    })
    expect(result.error?.code).toBe('BULK_MAPPING')
    expect(result.error?.message).toContain('carries 2 operand(s)')
    expect(result.error?.message).toContain('MainRoutine#0')
  })

  it('refuses a mapping whose arity disagrees with the catalog', async () => {
    const { l5x } = await opened()
    const result = await l5x.call('l5x_draft_bulk_replace', {
      instruction: 'OSR', to: 'ONS', operands: [{ source: 1 }, { source: 1 }], program: 'Main',
    })
    expect(result.error?.code).toBe('INVALID_BULK_REPLACE')
    expect(result.error?.message).toContain('ONS takes 1 operand(s) per the catalog')
  })

  it('reports AOI instances without staging them', async () => {
    const { l5x } = await opened()
    const staged = await l5x.call('l5x_draft_bulk_replace', {
      instruction: 'OSR', to: 'ONS', operands: [{ source: 1 }],
    })
    expect(staged.error).toBeUndefined()
    // Main's three rungs plus Other's one; the AOI routine is reported, never staged.
    expect(staged.data?.sites_staged).toBe(4)
    expect(staged.data?.instances).toBe(5)
    expect(staged.data?.aoi_instances).toEqual([{ aoi: 'AOI_A', routine: 'AoiRoutine', count: 1 }])
    expect(staged.summary).toContain('reported, not staged')
  })

  it('writes the literal for a value operand', async () => {
    const { l5x } = await opened()
    const staged = await l5x.call('l5x_draft_bulk_replace', {
      instruction: 'OSR', to: 'ONS', operands: [{ value: 'Bit3' }], program: 'Main',
    })
    expect(staged.error).toBeUndefined()
    const validated = await l5x.call('l5x_draft_validate', {})
    expect(validated.error).toBeUndefined()
    const applied = await l5x.call('l5x_draft_apply', { output_path: 'bulk-literal.L5X' })
    expect(applied.error).toBeUndefined()
    const reopened = await l5x.call('l5x_open_project', { path: 'bulk-literal.L5X' })
    expect(reopened.error).toBeUndefined()
    const found = await l5x.call('l5x_search_logic', { query: 'ONS(Bit3)', project_id: reopened.data?.project_id })
    expect(found.error).toBeUndefined()
    expect(found.data?.total).toBe(3)
  })

  it('answers with an empty site list when the instruction is absent', async () => {
    const { l5x } = await opened()
    const result = await l5x.call('l5x_draft_bulk_replace', {
      instruction: 'TON', to: 'RES', operands: [{ source: 0 }],
    })
    expect(result.error).toBeUndefined()
    expect(result.data?.sites).toEqual([])
    expect(result.summary).toContain('No TON found')
  })

  it('limits the scan to the named program', async () => {
    const { l5x } = await opened()
    const staged = await l5x.call('l5x_draft_bulk_replace', {
      instruction: 'OSR', to: 'ONS', operands: [{ source: 1 }], program: 'Other',
    })
    expect(staged.error).toBeUndefined()
    expect(staged.data?.sites_staged).toBe(1)
    expect((staged.data?.sites as { program: string }[])[0]?.program).toBe('Other')
  })
})
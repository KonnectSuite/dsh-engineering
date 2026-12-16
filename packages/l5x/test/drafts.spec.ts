import { describe, expect, it } from 'vitest'
import { fixtureBytes, harness, type Harness } from './harness.ts'

/** Open the fixture in a fresh chat and return the harness. */
async function opened(): Promise<Harness> {
  const files = new Map<string, Uint8Array>([['sample.l5x', fixtureBytes()]])
  const l5x = harness(files, { editing: true })
  const open = await l5x.call('l5x_open_project', { path: 'sample.l5x' })
  expect(open.error).toBeUndefined()
  return l5x
}

describe('draft accumulation', () => {
  it('writes a Structured Text preview the chat can draw', async () => {
    // Staging an ST body used to leave the reader with nothing to look at until the whole draft applied.
    const l5x = await opened()
    const staged = await l5x.call('l5x_draft_st', { program: 'MainProgram', routine: 'Structured', code: 'Total := Total + 1;\nIF Total > 10 THEN Total := 0; END_IF;' })
    expect(staged.error).toBeUndefined()
    const path = String((staged.data as { preview_path?: unknown } | undefined)?.preview_path ?? '')
    expect(path).toBe('.l5x-preview/MainProgram-Structured.L5X')
    const xml = l5x.written.get(path) ?? ''
    expect(xml).toContain('Type="ST"')
    // One <Line> per source line, and no newline inside a CDATA: Studio refuses both.
    expect((xml.match(/<Line Number="/gu) ?? []).length).toBe(2)
    expect(/<!\[CDATA\[[^\]]*\n/u.test(xml)).toBe(false)
    expect(staged.next?.map(step => step.tool)).toContain('present')
  })

  it('refuses a rung whose right rail is not an output', async () => {
    const l5x = await opened()
    const result = await l5x.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'replace', rung: 0, text: 'XIC(Start)XIC(Run);',
    })
    expect(result.error?.code).toBe('INVALID_LADDER')
    expect(result.error?.message).toContain('right power rail')
    expect(result.error?.fix).toContain('OTE')
  })

  it('appends one operation per call and returns a stable draft handle', async () => {
    const l5x = await opened()
    const first = await l5x.call('l5x_draft_tag', {
      scope: 'controller', name: 'SP_Start', data_type: 'REAL', description: 'Start threshold', value: 80,
    })
    expect(first.error).toBeUndefined()
    const id = first.data?.draft_id
    expect(id).toBeTypeOf('string')
    expect(first.data?.operation_count).toBe(1)
    const second = await l5x.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'replace', rung: 0, text: 'XIC(StartPB)OTE(SystemRunning);',
    })
    expect(second.error).toBeUndefined()
    expect(second.data?.draft_id).toBe(id)
    expect(second.data?.operation_count).toBe(2)
  })

  it('refuses a rung operation without its required arguments', async () => {
    const l5x = await opened()
    const missing = await l5x.call('l5x_draft_rung', { program: 'MainProgram', routine: 'MainRoutine', mode: 'delete' })
    expect(missing.error?.code).toBe('INVALID_ARGUMENT')
    expect(missing.error?.fix).toContain('rung number')
  })

  it('accepts a scalar tag with no initial value', async () => {
    // Studio gives every scalar a typed default (0 / FALSE). Requiring `value`
    // rejected the ordinary "declare a REAL" operation in a live session.
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'hmi_StagedThickness', data_type: 'REAL', description: 'Staged thickness (in)' })
    const validated = await l5x.call('l5x_draft_validate', {})
    expect(validated.error).toBeUndefined()
    expect(validated.data?.operation_count).toBe(1)
  })
})

describe('validate and apply', () => {
  it('validates the accumulated draft and returns its hash and review data', async () => {
    const l5x = await opened()
    const appended = await l5x.call('l5x_draft_tag', {
      scope: 'controller', name: 'SP_Start', data_type: 'REAL', description: 'Start threshold', value: 80,
    })
    const id = appended.data?.draft_id
    const validated = await l5x.call('l5x_draft_validate', { draft_id: id })
    expect(validated.error).toBeUndefined()
    expect(validated.data?.operation_count).toBe(1)
    expect(validated.data?.draft_sha256).toMatch(/^[0-9a-f]{64}$/u)
    expect(validated.data?.validation).toBeTypeOf('object')
    expect(validated.summary).toContain('prepared')
  })

  it('writes one new file, never the source, and clears the draft', async () => {
    const l5x = await opened()
    const appended = await l5x.call('l5x_draft_tag', {
      scope: 'controller', name: 'SP_Start', data_type: 'REAL', description: 'Start threshold', value: 80,
    })
    const id = appended.data?.draft_id
    const applied = await l5x.call('l5x_draft_apply', { draft_id: id, output_path: 'draft.l5x' })
    expect(applied.error).toBeUndefined()
    expect(applied.data?.output_path).toBe('draft.l5x')
    expect(l5x.written.get('draft.l5x')).toContain('SP_Start')
    expect(l5x.written.has('sample.l5x')).toBe(false)
    const again = await l5x.call('l5x_draft_apply', { draft_id: id, output_path: 'draft2.l5x' })
    expect(again.error?.code).toBe('UNKNOWN_DRAFT')
  })

  it('refuses to overwrite an existing output file', async () => {
    const l5x = await opened()
    const appended = await l5x.call('l5x_draft_tag', {
      scope: 'controller', name: 'SP_Start', data_type: 'REAL', description: 'Start threshold', value: 80,
    })
    const applied = await l5x.call('l5x_draft_apply', { draft_id: appended.data?.draft_id, output_path: 'sample.l5x' })
    expect(applied.error?.code).toBe('OUTPUT_EXISTS')
    expect(applied.error?.fix).toContain('new output_path')
  })
})

describe('empty ladder routine', () => {
  /** The fixture with MainRoutine exported the way a brand-new Studio project does: self-closing, no RLLContent region. */
  function emptiedFixture(): Uint8Array {
    const xml = new TextDecoder().decode(fixtureBytes())
      .replace(/<Routine Name="MainRoutine"[^>]*>\s*<RLLContent>[\s\S]*?<\/RLLContent>\s*<\/Routine>/u, '<Routine Name="MainRoutine" Type="RLL" Description="Main control logic"/>')
    return new TextEncoder().encode(xml)
  }

  it('creates the RLLContent region when the first rung lands in a routine with none', async () => {
    const l5x = harness(new Map([['empty.l5x', emptiedFixture()]]), { editing: true })
    const open = await l5x.call('l5x_open_project', { path: 'empty.l5x' })
    expect(open.error).toBeUndefined()
    const staged = await l5x.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'insert', rung: 0,
      text: 'XIC(StartPB)OTE(SystemRunning);', comment: 'First rung of a new project.',
    })
    expect(staged.error).toBeUndefined()
    const applied = await l5x.call('l5x_draft_apply', { output_path: 'seeded.l5x' })
    expect(applied.error).toBeUndefined()
    const written = l5x.written.get('seeded.l5x') ?? ''
    expect(written).toContain('<RLLContent>')
    expect(written).toContain('XIC(StartPB)OTE(SystemRunning);')
    // The seeded export then behaves like any routine: a second insert appends and the numbering is 0,1.
    const reopened = harness(new Map([['seeded.l5x', new TextEncoder().encode(written)]]), { editing: true })
    await reopened.call('l5x_open_project', { path: 'seeded.l5x' })
    const second = await reopened.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'insert', rung: 1,
      text: 'XIC(SystemRunning)OTE(SystemRunning);',
    })
    expect(second.error).toBeUndefined()
    const applied2 = await reopened.call('l5x_draft_apply', { output_path: 'seeded2.l5x' })
    expect(applied2.error).toBeUndefined()
    const twice = harness(new Map([['seeded2.l5x', new TextEncoder().encode(reopened.written.get('seeded2.l5x') ?? '')]]))
    await twice.call('l5x_open_project', { path: 'seeded2.l5x' })
    const routine = await twice.call('l5x_get_component', { kind: 'routine', name: 'MainRoutine', scope: 'MainProgram' })
    const rungs = (routine.data?.component as { body: { rungs: { number: number, text: string, comment?: string }[] } }).body.rungs
    expect(rungs.map(row => row.number)).toEqual([0, 1])
    expect(rungs[0]?.comment).toContain('First rung of a new project.')
  })

  it('refuses a position other than 0 in an empty routine and names the only legal position', async () => {
    const l5x = harness(new Map([['empty.l5x', emptiedFixture()]]), { editing: true })
    await l5x.call('l5x_open_project', { path: 'empty.l5x' })
    const staged = await l5x.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'insert', rung: 3,
      text: 'XIC(StartPB)OTE(SystemRunning);',
    })
    expect(staged.error).toBeUndefined()
    const validated = await l5x.call('l5x_draft_validate', {})
    expect(validated.error?.code).toBe('INVALID_OPERATION')
    expect(validated.error?.message).toContain('position is 0')
  })
})

describe('rung numbering', () => {
  it('inserts at the top and renumbers the rungs below it', async () => {
    const l5x = await opened()
    const staged = await l5x.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'insert', rung: 0,
      text: 'XIC(StartPB)XIO(StopPB)OTE(SystemRunning);', comment: 'Inserted first.',
    })
    expect(staged.error).toBeUndefined()
    const applied = await l5x.call('l5x_draft_apply', { output_path: 'inserted-top.L5X' })
    expect(applied.error).toBeUndefined()
    const written = l5x.written.get('inserted-top.L5X') ?? ''
    const reopened = harness(new Map([['inserted-top.L5X', new TextEncoder().encode(written)]]), { editing: true })
    await reopened.call('l5x_open_project', { path: 'inserted-top.L5X' })
    const routine = await reopened.call('l5x_get_component', { kind: 'routine', name: 'MainRoutine', scope: 'MainProgram' })
    const rungs = (routine.data?.component as { body: { rungs: { number: number, text: string, comment?: string }[] } }).body.rungs
    expect(rungs.map(row => row.number)).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    expect(rungs[0]?.text).toContain('OTE(SystemRunning)')
    expect(rungs[1]?.comment).toContain('System start/stop')
  })

  it('closes the numbering after deleting a middle rung', async () => {
    const l5x = await opened()
    const staged = await l5x.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'delete', rung: 1,
    })
    expect(staged.error).toBeUndefined()
    const applied = await l5x.call('l5x_draft_apply', { output_path: 'deleted-middle.L5X' })
    expect(applied.error).toBeUndefined()
    const written = l5x.written.get('deleted-middle.L5X') ?? ''
    const reopened = harness(new Map([['deleted-middle.L5X', new TextEncoder().encode(written)]]), { editing: true })
    await reopened.call('l5x_open_project', { path: 'deleted-middle.L5X' })
    const routine = await reopened.call('l5x_get_component', { kind: 'routine', name: 'MainRoutine', scope: 'MainProgram' })
    const rungs = (routine.data?.component as { body: { rungs: { number: number, text: string }[] } }).body.rungs
    expect(rungs.map(row => row.number)).toEqual([0, 1, 2, 3, 4, 5])
    expect(rungs[1]?.text).toContain('FaultActive')
  })

  it('refuses a position past the last rung and says where it may go', async () => {
    const l5x = await opened()
    const staged = await l5x.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'insert', rung: 9,
      text: 'XIC(StartPB)OTE(SystemRunning);',
    })
    expect(staged.error).toBeUndefined()
    const validated = await l5x.call('l5x_draft_validate', {})
    expect(validated.error?.code).toBe('INVALID_OPERATION')
    expect(validated.error?.message).toContain('0..7')
    expect(validated.error?.fix).toContain('append')
  })

  it('keeps numbering when a composed batch follows a l5x_draft_rung insert', async () => {
    const l5x = await opened()
    const first = await l5x.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'insert', rung: 0,
      text: 'XIC(StartPB)OTE(SystemRunning);', comment: 'Staged one by one.',
    })
    expect(first.error).toBeUndefined()
    const batch = await l5x.call('l5x_compose_batch', {
      rungs_json: JSON.stringify([{ spec: { series: [{ instr: 'XIC', args: ['SystemRunning'] }, { instr: 'OTE', args: ['SystemRunning'] }] } }]),
      program: 'MainProgram', routine: 'MainRoutine', rung: 1,
    })
    expect(batch.error).toBeUndefined()
    const validated = await l5x.call('l5x_draft_validate', {})
    expect(validated.error).toBeUndefined()
    const applied = await l5x.call('l5x_draft_apply', { output_path: 'mixed.L5X' })
    expect(applied.error).toBeUndefined()
    const written = l5x.written.get('mixed.L5X') ?? ''
    const reopened = harness(new Map([['mixed.L5X', new TextEncoder().encode(written)]]), { editing: true })
    await reopened.call('l5x_open_project', { path: 'mixed.L5X' })
    const routine = await reopened.call('l5x_get_component', { kind: 'routine', name: 'MainRoutine', scope: 'MainProgram' })
    const rungs = (routine.data?.component as { body: { rungs: { number: number, text: string }[] } }).body.rungs
    expect(rungs.map(row => row.number)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8])
    expect(rungs[0]?.text).toContain('OTE(SystemRunning)')
    expect(rungs[1]?.text).toBe('XIC(SystemRunning)OTE(SystemRunning);')
    expect(rungs[2]?.comment).toContain('System start/stop')
  })
})

describe('draft handles', () => {
  it('refuses an unknown draft id and lists the chat drafts', async () => {
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'SP_Start', data_type: 'REAL', description: 'x', value: 1 })
    const missing = await l5x.call('l5x_draft_validate', { draft_id: 'nope' })
    expect(missing.error?.code).toBe('UNKNOWN_DRAFT')
    expect(missing.error?.candidates.length).toBe(1)
  })

  it('refuses validation when no draft exists', async () => {
    const l5x = await opened()
    const none = await l5x.call('l5x_draft_validate', {})
    expect(none.error?.code).toBe('NO_DRAFT')
  })
})

describe('TIMER and COUNTER tags with presets', () => {
  it('writes the Decorated structure Studio expects, not a scalar L5K value', async () => {
    // A scalar L5K value on a TIMER is what Studio refused with "Failed to set the 'Data'
    // property (Data type mismatch)"; Studio writes PRE/ACC/EN/TT/DN as named members, and the
    // L5K form it pairs with them carries an opaque live status word a fresh tag cannot
    // synthesize, so the Decorated form is emitted alone.
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'Delay_Timer', data_type: 'TIMER', description: 'Delay', value: 4000 })
    const applied = await l5x.call('l5x_draft_apply', { output_path: 'timer.L5X' })
    expect(applied.error).toBeUndefined()
    const written = l5x.written.get('timer.L5X') ?? ''
    const tagElement = /<Tag Name="Delay_Timer"[\s\S]*?<\/Tag>/u.exec(written)?.[0] ?? ''
    expect(tagElement).toContain('<Tag Name="Delay_Timer" TagType="Base" DataType="TIMER" Constant="false" ExternalAccess="Read/Write">')
    expect(tagElement).toContain('<Data Format="Decorated"><Structure DataType="TIMER">')
    expect(tagElement).toContain('<DataValueMember Name="PRE" DataType="DINT" Radix="Decimal" Value="4000"/>')
    expect(tagElement).toContain('<DataValueMember Name="ACC" DataType="DINT" Radix="Decimal" Value="0"/>')
    expect(tagElement).toContain('<DataValueMember Name="EN" DataType="BOOL" Value="0"/>')
    expect(tagElement).toContain('<DataValueMember Name="TT" DataType="BOOL" Value="0"/>')
    expect(tagElement).toContain('<DataValueMember Name="DN" DataType="BOOL" Value="0"/>')
    expect(tagElement).not.toContain('Format="L5K"')
  })

  it('writes the counter members in the order Studio exports them', async () => {
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'Part_Count', data_type: 'COUNTER', description: 'Parts', value: 10 })
    const applied = await l5x.call('l5x_draft_apply', { output_path: 'counter.L5X' })
    expect(applied.error).toBeUndefined()
    const written = l5x.written.get('counter.L5X') ?? ''
    expect(written).toContain('<Structure DataType="COUNTER">')
    const pre = written.indexOf('<DataValueMember Name="PRE"')
    const acc = written.indexOf('<DataValueMember Name="ACC"')
    const cu = written.indexOf('<DataValueMember Name="CU"')
    const cd = written.indexOf('<DataValueMember Name="CD"')
    const dn = written.indexOf('<DataValueMember Name="DN"')
    const ov = written.indexOf('<DataValueMember Name="OV"')
    const un = written.indexOf('<DataValueMember Name="UN"')
    expect([pre, acc, cu, cd, dn, ov, un].every(index => index >= 0)).toBe(true)
    expect([pre, acc, cu, cd, dn, ov, un]).toEqual([...[pre, acc, cu, cd, dn, ov, un]].sort((a, b) => a - b))
    expect(written).toContain('<DataValueMember Name="PRE" DataType="DINT" Radix="Decimal" Value="10"/>')
  })

  it('refuses a fresh PID with a value and names the path that does not guess', async () => {
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'Loop', data_type: 'PID', description: 'Loop', value: 1 })
    const validated = await l5x.call('l5x_draft_validate', {})
    expect(validated.error?.code).toBe('INVALID_CHANGE_SET')
    expect(validated.error?.message).toContain('l5x_draft_tag_update')
  })

  it('writes the full default structure even without a value', async () => {
    // A TIMER tag with no Data at all imports but then fails verify with "Invalid kind of
    // operand" on the instruction (a real session proved it), so the structure is always
    // emitted — preset zero until something sets it.
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'Bare_Timer', data_type: 'TIMER', description: 'No preset yet' })
    const applied = await l5x.call('l5x_draft_apply', { output_path: 'bare.L5X' })
    expect(applied.error).toBeUndefined()
    const written = l5x.written.get('bare.L5X') ?? ''
    const tagElement = /<Tag Name="Bare_Timer"[\s\S]*?<\/Tag>/u.exec(written)?.[0] ?? ''
    expect(tagElement).toContain('<Data Format="Decorated"><Structure DataType="TIMER">')
    expect(tagElement).toContain('<DataValueMember Name="PRE" DataType="DINT" Radix="Decimal" Value="0"/>')
    expect(tagElement).not.toContain('Format="L5K"')
  })
})

describe('the tunable timer preset pattern', () => {
  it('stages and validates MOVE-into-.PRE with a member preset operand', async () => {
    // Kim's Slitter safety session found the robust house pattern: MOVE the tunable source into
    // Timer.PRE, then run the timer against Timer.PRE. The preset stays adjustable online, and
    // the accumulator follows Studio's own three-operand NeutralText (TON(Timer,2000,0)); the
    // two-operand TON(Timer,1000) fails Studio with RxCMP_E_AUDIT_INVALIDNOOFOPS, and the
    // rung-timers knowledge page used to teach exactly that.
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'Blink_Time', data_type: 'DINT', description: 'Tunable blink preset', value: 500 })
    const staged = await l5x.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'replace', rung: 0,
      text: 'XIC(SystemRunning)MOVE(Blink_Time,MainTimer.PRE)TON(MainTimer,MainTimer.PRE,0)OTE(FaultActive);',
    })
    expect(staged.error).toBeUndefined()
    const validated = await l5x.call('l5x_draft_validate', {})
    expect(validated.error).toBeUndefined()
  })

  it('refuses the copy-format ? marker and says what to write instead', async () => {
    // Studio's copy format shows an unconnected operand as ?, but the draft path refuses the
    // marker: the canonical written form is the value Studio's own exports carry (0 for the
    // accumulator), so the refusal names the replacement instead of passing the marker through.
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'Blink_Time', data_type: 'DINT', description: 'Tunable blink preset', value: 500 })
    const staged = await l5x.call('l5x_draft_rung', {
      program: 'MainProgram', routine: 'MainRoutine', mode: 'replace', rung: 0,
      text: 'XIC(SystemRunning)MOVE(Blink_Time,MainTimer.PRE)TON(MainTimer,MainTimer.PRE,?)OTE(FaultActive);',
    })
    expect(staged.error?.code).toBe('INVALID_LADDER')
    expect(staged.error?.fix).toContain('Replace every ?')
  })
})

describe('draft editing', () => {
  it('lists staged operations with the index each occupies', async () => {
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'SP_Start', data_type: 'REAL', description: 'Start threshold', value: 80 })
    await l5x.call('l5x_draft_rung', { program: 'MainProgram', routine: 'MainRoutine', mode: 'replace', rung: 0, text: 'XIC(StartPB)OTE(SystemRunning);' })
    const list = await l5x.call('l5x_draft_list', {})
    expect(list.error).toBeUndefined()
    expect(list.data?.operation_count).toBe(2)
    const operations = list.data?.operations as readonly { index: number; operation: string; rung?: number }[]
    expect(operations.map(operation => operation.index)).toEqual([0, 1])
    expect(operations[0]?.operation).toBe('add_tag')
    expect(operations[1]?.operation).toBe('replace_rung')
  })

  it('removes exactly one operation and keeps the rest', async () => {
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'SP_Start', data_type: 'REAL', description: 'first' })
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'SP_Stop', data_type: 'REAL', description: 'second' })
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'SP_Hold', data_type: 'REAL', description: 'third' })
    const removed = await l5x.call('l5x_draft_remove_op', { index: 1 })
    expect(removed.error).toBeUndefined()
    expect(removed.data?.operation_count).toBe(2)
    const names = (removed.data?.operations as readonly { name?: string }[]).map(operation => operation.name)
    expect(names).toEqual(['SP_Start', 'SP_Hold'])
  })

  it('refuses an index past the end and points at l5x_draft_list', async () => {
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'SP_Start', data_type: 'REAL', description: 'only' })
    const outOfRange = await l5x.call('l5x_draft_remove_op', { index: 4 })
    expect(outOfRange.error?.code).toBe('UNKNOWN_OPERATION')
    expect(outOfRange.error?.fix).toContain('l5x_draft_list')
  })
})
describe('composition against staged tags', () => {
  const spec = '{"series":[{"instr":"XIC","args":["SP_Start"]},{"instr":"OTE","args":["SP_Latch"]}]}'

  it('refuses a staged name before the draft declares it', async () => {
    const l5x = await opened()
    const composed = await l5x.call('l5x_compose_rung', { spec_json: spec })
    expect(composed.error?.code).toBe('TAG_NOT_FOUND')
  })

  it('composes once the same draft declares the tag', async () => {
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'SP_Start', data_type: 'BOOL', description: 'staged start' })
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'SP_Latch', data_type: 'BOOL', description: 'staged latch' })
    const composed = await l5x.call('l5x_compose_rung', { spec_json: spec })
    expect(composed.error).toBeUndefined()
    const rungs = composed.data?.rungs as readonly { neutral_text: string }[] | undefined
    expect(rungs?.[0]?.neutral_text).toContain('XIC(SP_Start)')
  })

  it('still type-checks the staged declaration', async () => {
    const l5x = await opened()
    await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'SP_Start', data_type: 'REAL', description: 'wrong type' })
    const composed = await l5x.call('l5x_compose_rung', { spec_json: spec })
    expect(composed.error?.code).toBe('INVALID_OPERAND')
    expect(composed.error?.message).toContain('BOOL')
  })
})

describe('l5x_compose_batch', () => {
  const two = [
    { spec: { series: [{ instr: 'XIC', args: ['Motor_1.Running'] }, { instr: 'OTE', args: ['Motor_1.RunCommand'] }] } },
    { spec: { series: [{ instr: 'XIO', args: ['Motor_2.Running'] }, { instr: 'OTE', args: ['Motor_2.RunCommand'] }] } },
  ]

  it('composes and stages several rungs in one call', async () => {
    const l5x = await opened()
    const staged = await l5x.call('l5x_compose_batch', { rungs_json: JSON.stringify(two), program: 'MainProgram', routine: 'MainRoutine' })
    expect(staged.error).toBeUndefined()
    const rungs = staged.data?.rungs as readonly { rung: number; neutral_text: string }[]
    expect(rungs[1]!.rung).toBe(rungs[0]!.rung + 1)
    expect(rungs[0]?.neutral_text).toContain('XIC(Motor_1.Running)')
    expect(rungs[1]?.neutral_text).toContain('OTE(Motor_2.RunCommand)')
    expect(staged.data?.operation_count).toBe(2)
    const validate = await l5x.call('l5x_draft_validate', {})
    expect(validate.error).toBeUndefined()
  })

  it('refuses the whole batch when one rung names an undeclared tag', async () => {
    const l5x = await opened()
    const staged = await l5x.call('l5x_compose_batch', {
      rungs_json: JSON.stringify([two[0], { spec: { series: [{ instr: 'XIC', args: ['NoSuchTag'] }, { instr: 'OTE', args: ['RunAlias'] }] } }]),
      program: 'MainProgram',
      routine: 'MainRoutine',
      rung: 1,
    })
    expect(staged.error?.code).toBe('TAG_NOT_FOUND')
    const list = await l5x.call('l5x_draft_list', {})
    expect(list.error?.code).toBe('NO_DRAFT')
  })

  it('refuses an entry that names neither a pattern nor a spec', async () => {
    const l5x = await opened()
    const staged = await l5x.call('l5x_compose_batch', { rungs_json: '[{}]', program: 'MainProgram', routine: 'MainRoutine', rung: 4 })
    expect(staged.error?.code).toBe('INVALID_ARGUMENT')
  })
})

describe('composition payload', () => {
  const spec = '{"series":[{"instr":"XIC","args":["Motor_1.Running"]},{"instr":"OTE","args":["Motor_1.RunCommand"]}]}'

  it('answers with a document the host can carry when no pattern was named', async () => {
    const l5x = await opened()
    const composed = await l5x.call('l5x_compose_rung', { spec_json: spec })
    expect(composed.error).toBeUndefined()
    expect(Object.keys(composed.data as Record<string, unknown>)).toEqual(['rungs', 'paste_text'])
    // The host serialises this document as lossless JSON; an empty member is
    // refused outright, so the round trip has to return the same document.
    expect(JSON.parse(JSON.stringify(composed))).toEqual(composed)
  })
})


describe('built-in structure tags', () => {
  it('creates the alarm and control structures Studio defaults', async () => {
    // An export that declares these with no Data block builds: ALMD/ALMA, SRT/STD and the ASCII
    // instructions were all build-verified in this cycle with exactly such tags.
    const l5x = harness(new Map([['sample.l5x', fixtureBytes()]]), { editing: true })
    expect((await l5x.call('l5x_open_project', { path: 'sample.l5x' })).error).toBeUndefined()
    for (const [name, type] of [['almD', 'ALARM_DIGITAL'], ['almA', 'ALARM_ANALOG'], ['ctl', 'CONTROL'], ['spc', 'SERIAL_PORT_CONTROL']]) {
      const created = await l5x.call('l5x_draft_tag', { scope: 'controller', name, data_type: type, description: type })
      expect(created.error, name).toBeUndefined()
    }
    const applied = await l5x.call('l5x_draft_apply', { output_path: 'structures.L5X' })
    expect(applied.error).toBeUndefined()
    const written = l5x.written.get('structures.L5X') ?? ''
    expect(written).toContain('<Tag Name="almD" TagType="Base" DataType="ALARM_DIGITAL"')
    expect(written).toContain('<Tag Name="spc" TagType="Base" DataType="SERIAL_PORT_CONTROL"')
  })

  it('still refuses a type the project does not declare', async () => {
    const l5x = harness(new Map([['sample.l5x', fixtureBytes()]]), { editing: true })
    expect((await l5x.call('l5x_open_project', { path: 'sample.l5x' })).error).toBeUndefined()
    const created = await l5x.call('l5x_draft_tag', { scope: 'controller', name: 'x', data_type: 'NOT_A_TYPE', description: 'no' })
    expect(created.error).toBeUndefined()
    // The type is checked when the draft is applied, not while it is staged.
    const applied = await l5x.call('l5x_draft_apply', { output_path: 'badtype.L5X' })
    expect(String(applied.error?.message)).toContain('NOT_A_TYPE')
  })
})


/** A project whose only program runs in a safety task. */
const SAFETY_DRAFT_L5X = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<RSLogix5000Content SchemaRevision=\"1.0\" SoftwareRevision=\"37.00\" TargetType=\"Controller\" ContainsContext=\"false\">\n  <Controller Name=\"SafetyDraft\" ProcessorType=\"1756-L8\" MajorRev=\"37\" MinorRev=\"0\">\n    <Tags><Tag Name=\"A\" TagType=\"Base\" DataType=\"BOOL\"/><Tag Name=\"B\" TagType=\"Base\" DataType=\"BOOL\"/></Tags>\n    <Programs><Program Name=\"Safe\" MainRoutineName=\"R\"><Routines>\n      <Routine Name=\"R\" Type=\"RLL\"><RLLContent><Rung Number=\"0\" Type=\"N\"><Text><![CDATA[XIC(A)OTE(B);]]></Text></Rung></RLLContent></Routine>\n    </Routines></Program></Programs>\n    <Tasks>\n      <Task Name=\"SafetyTask\" Type=\"PERIODIC\" Rate=\"20\" Priority=\"10\" Class=\"Safety\"><ScheduledPrograms><ScheduledProgram Name=\"Safe\"/></ScheduledPrograms></Task>\n    </Tasks>\n  </Controller>\n</RSLogix5000Content>"

describe('editing a safety-scheduled program', () => {
  it('stages the edit and leaves the safety rule to the SDK', async () => {
    // Safety is not a plugin policy. The edit is staged and applied like any other; the Studio
    // SDK reports whether it can build the result. The plugin must not refuse it first.
    const l5x = harness(new Map([['s.l5x', new TextEncoder().encode(SAFETY_DRAFT_L5X)]]), { editing: true })
    expect((await l5x.call('l5x_open_project', { path: 's.l5x' })).error).toBeUndefined()
    const staged = await l5x.call('l5x_draft_rung', { program: 'Safe', routine: 'R', rung: 0, mode: 'replace', text: 'XIC(B)OTE(B);' })
    expect(staged.error).toBeUndefined()
    expect(staged.data?.draft_id).toBeTruthy()
    const applied = await l5x.call('l5x_draft_apply', { output_path: 's-out.L5X' })
    expect(applied.error?.code).not.toBe('PROTECTED_TARGET')
  })

  it('stages structured text, a tag, a routine and the composers there too', async () => {
    const l5x = harness(new Map([['s.l5x', new TextEncoder().encode(SAFETY_DRAFT_L5X)]]), { editing: true })
    await l5x.call('l5x_open_project', { path: 's.l5x' })
    const st = await l5x.call('l5x_draft_st', { program: 'Safe', routine: 'R', code: 'A := 1;' })
    expect(st.error).toBeUndefined()
    const tag = await l5x.call('l5x_draft_tag', { scope: 'Safe', name: 'T1', data_type: 'DINT', description: 'x' })
    expect(tag.error).toBeUndefined()
    const routine = await l5x.call('l5x_draft_routine', { program: 'Safe', name: 'X1', language: 'ST', code: 'A := 1;' })
    expect(routine.error).toBeUndefined()
    const composed = await l5x.call('l5x_compose_rung', { program: 'Safe', routine: 'R', rung: 0, mode: 'replace', spec_json: JSON.stringify({ series: [{ instr: 'XIC', args: ['B'] }, { instr: 'OTE', args: ['B'] }] }) })
    expect(composed.error).toBeUndefined()
    const batch = await l5x.call('l5x_compose_batch', { program: 'Safe', routine: 'R', rung: 1, rungs_json: JSON.stringify([{ spec: { series: [{ instr: 'XIC', args: ['A'] }, { instr: 'OTE', args: ['B'] }] } }]) })
    expect(batch.error).toBeUndefined()
  })
})


/** A project with one vendor-owned type and one user type. */
const VENDOR_TYPE_L5X = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<RSLogix5000Content SchemaRevision=\"1.0\" SoftwareRevision=\"37.00\" TargetType=\"Controller\" ContainsContext=\"false\">\n  <Controller Name=\"VendorTypes\" ProcessorType=\"1756-L8\" MajorRev=\"37\" MinorRev=\"0\">\n    <Tags/>\n    <DataTypes>\n      <DataType Name=\"STRING_5\" Family=\"StringFamily\" Class=\"String\"><Members/></DataType>\n      <DataType Name=\"MY_TYPE\" Family=\"NoFamily\" Class=\"User\"><Members><Member Name=\"A\" DataType=\"DINT\"/></Members></DataType>\n    </DataTypes>\n    <Programs><Program Name=\"P\" MainRoutineName=\"R\"><Routines>\n      <Routine Name=\"R\" Type=\"RLL\"><RLLContent><Rung Number=\"0\" Type=\"N\"><Text><![CDATA[NOP();]]></Text></Rung></RLLContent></Routine>\n    </Routines></Program></Programs>\n    <Tasks><Task Name=\"T\" Type=\"CONTINUOUS\"><ScheduledPrograms><ScheduledProgram Name=\"P\"/></ScheduledPrograms></Task></Tasks>\n  </Controller>\n</RSLogix5000Content>"

describe('editing a data type', () => {
  it('refuses a vendor-owned type at staging', async () => {
    const l5x = harness(new Map([['v.l5x', new TextEncoder().encode(VENDOR_TYPE_L5X)]]), { editing: true })
    expect((await l5x.call('l5x_open_project', { path: 'v.l5x' })).error).toBeUndefined()
    const member = await l5x.call('l5x_draft_udt_member', { udt: 'STRING_5', name: 'X', data_type: 'DINT', description: 'x' })
    expect(member.error?.code).toBe('PROTECTED_TARGET')
    const description = await l5x.call('l5x_draft_udt_description', { udt: 'STRING_5', description: 'x' })
    expect(description.error?.code).toBe('PROTECTED_TARGET')
    // Reader and listing must agree: the type exists, is readable, and is vendor-owned.
    const read = await l5x.call('l5x_get_component', { kind: 'udt', name: 'STRING_5' })
    expect(read.error).toBeUndefined()
    expect((read.data?.component as { vendorOwned?: boolean } | undefined)?.vendorOwned).toBe(true)
    const listed = await l5x.call('l5x_list_components', { kind: 'udt' })
    expect(String(listed.summary)).toContain('1 vendor-owned not listed')
    const withVendor = await l5x.call('l5x_list_components', { kind: 'udt', include_vendor: true })
    expect(String(withVendor.summary)).toContain('including 1 vendor-owned (not editable)')
    const vendorRows = (withVendor.data?.rows ?? []) as { name: string; vendorOwned?: boolean }[]
    expect(vendorRows.some(row => row.name === 'STRING_5' && row.vendorOwned === true)).toBe(true)
  })

  it('still stages an edit to a user type', async () => {
    const l5x = harness(new Map([['v.l5x', new TextEncoder().encode(VENDOR_TYPE_L5X)]]), { editing: true })
    await l5x.call('l5x_open_project', { path: 'v.l5x' })
    const member = await l5x.call('l5x_draft_udt_member', { udt: 'MY_TYPE', name: 'B', data_type: 'DINT', description: 'y' })
    expect(member.error).toBeUndefined()
  })
})


/** A project whose only routine is an encrypted body. */
const ENCRYPTED_ROUTINE_L5X = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<RSLogix5000Content SchemaRevision=\"1.0\" SoftwareRevision=\"37.00\" TargetType=\"Controller\" ContainsContext=\"false\">\n  <Controller Name=\"Encrypted\" ProcessorType=\"1756-L8\" MajorRev=\"37\" MinorRev=\"0\">\n    <Tags/>\n    <Programs><Program Name=\"P\" MainRoutineName=\"R\"><Routines>\n      <EncodedData EncodedType=\"Routine\" Name=\"R\"/>\n    </Routines></Program></Programs>\n    <Tasks><Task Name=\"T\" Type=\"CONTINUOUS\"><ScheduledPrograms><ScheduledProgram Name=\"P\"/></ScheduledPrograms></Task></Tasks>\n  </Controller>\n</RSLogix5000Content>"

describe('editing a source-protected routine', () => {
  it('says it is protected instead of saying it does not exist', async () => {
    const l5x = harness(new Map([['e.l5x', new TextEncoder().encode(ENCRYPTED_ROUTINE_L5X)]]), { editing: true })
    expect((await l5x.call('l5x_open_project', { path: 'e.l5x' })).error).toBeUndefined()
    const staged = await l5x.call('l5x_draft_rung', { program: 'P', routine: 'R', rung: 0, mode: 'replace', text: 'NOP();' })
    expect(staged.error?.code).toBe('PROTECTED_TARGET')
    expect(String(staged.error?.message)).toContain('source-protected')
    // The reader must agree with the editor instead of reporting a missing routine.
    const read = await l5x.call('l5x_get_component', { kind: 'routine', name: 'R', scope: 'P' })
    expect(read.error?.code).toBe('PROTECTED_TARGET')
    expect(String(read.error?.message)).toContain('source-protected')
    // The listing must show the row rather than reporting an empty program.
    const listed = await l5x.call('l5x_list_components', { kind: 'routine', scope: 'P' })
    expect(String(listed.summary)).toContain('1 source-protected')
    const rows = (listed.data?.rows ?? []) as { name: string; type: string }[]
    expect(rows.some(row => row.name === 'R' && row.type === 'PROTECTED')).toBe(true)
    // Search tools must say the body was not searched rather than reporting a clean zero.
    const search = await l5x.call('l5x_search_logic', { query: 'OTE' })
    expect(String(search.summary)).toContain('source-protected routine(s) were not searched')
    const refs = await l5x.call('l5x_find_references', { symbol: 'Anything' })
    expect(String(refs.summary)).toContain('source-protected routine(s) were not searched')
    // The first call anyone makes must state the export's limits too.
    const overview = await l5x.call('l5x_project_overview')
    expect(String(overview.summary)).toContain('Limits:')
    expect(String(overview.summary)).toContain('source-protected routine(s)')
    expect((overview.data?.limits ?? []).length).toBeGreaterThan(0)
  })
})

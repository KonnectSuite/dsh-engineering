/**
 * Declaring what a fresh upload lacks: a data type, a program, its schedule.
 *
 * The controller uploaded on 2026-11-29 (5069-L320ER, one program, no user types) could not be
 * programmed through the plugin at all: `l5x_draft_udt_member` extends an existing type and
 * `l5x_draft_routine` needs an existing program, so the session hand-spliced XML instead. These
 * tests keep the sanctioned path whole: declare, fill, schedule, apply, reopen, resolve.
 */
import { describe, expect, it } from 'vitest'
import { harness } from './harness.ts'
import { l5x, tag, task } from './l5x-build.ts'

/** A fresh upload as Studio returns it: no user types, no programs. */
function uploaded(): string {
  return l5x({ name: 'E2E_Standard', tags: tag('Start', 'BOOL') + tag('Run', 'BOOL'), tasks: task('MainTask', []) })
}

/** Apply the draft and reopen the written export in a second harness. */
async function reopen(source: string, path: string): Promise<ReturnType<typeof harness>> {
  const drafted = harness(new Map([[path, new TextEncoder().encode(source)]]), { editing: true })
  const opened = await drafted.call('l5x_open_project', { path })
  expect(opened.error).toBeUndefined()
  const applied = await drafted.call('l5x_draft_apply', { output_path: 'declared.L5X' })
  expect(applied.error).toBeUndefined()
  const text = drafted.written.get('declared.L5X')
  expect(text).toBeDefined()
  const reopened = harness(new Map([['declared.L5X', new TextEncoder().encode(text as string)]]), { editing: true })
  expect((await reopened.call('l5x_open_project', { path: 'declared.L5X' })).error).toBeUndefined()
  return reopened
}

describe('declaring a program a fresh upload does not have', () => {
  it('declares a data type and a tag that uses it in one draft', async () => {
    const drafted = harness(new Map([['upload.L5X', new TextEncoder().encode(uploaded())]]), { editing: true })
    await drafted.call('l5x_open_project', { path: 'upload.L5X' })
    const udt = await drafted.call('l5x_draft_udt', {
      name: 'Oee_Machine',
      description: 'One machine interface',
      members: '[{"name":"StateWord","data_type":"DINT"},{"name":"Good","data_type":"DINT","description":"Accepted parts"},{"name":"Rate","data_type":"REAL"}]',
    })
    expect(udt.error).toBeUndefined()
    // The same draft may use the type it just declared: validation is sequential, not a snapshot.
    const tagResult = await drafted.call('l5x_draft_tag', { scope: 'controller', name: 'M1', data_type: 'Oee_Machine', description: 'Machine 1' })
    expect(tagResult.error).toBeUndefined()
    const validated = await drafted.call('l5x_draft_validate', {})
    expect(validated.error).toBeUndefined()

    const applied = await drafted.call('l5x_draft_apply', { output_path: 'declared.L5X' })
    expect(applied.error).toBeUndefined()
    const text = drafted.written.get('declared.L5X') as string
    // Studio only treats a DataType as user-defined when Class says so; a missing Class is what
    // made the hand-spliced type invisible to the plugin's own tools.
    expect(text).toContain('<DataType Name="Oee_Machine" Family="NoFamily" Class="User"')
    // The SDK flags a Description attribute on DataType (XMLSrv_W_INVALID_ATTRIBUTE) and keeps the
    // child element a real export uses; the attribute form imported with a warning and lost nothing.
    expect(text).toContain('<Description>One machine interface</Description><Members>')
    expect(text).not.toContain('Class="User" Description=')
    expect(text).toContain('<Member Name="Good" DataType="DINT"')
    expect(text).toContain('<Description>Accepted parts</Description>')
    expect(text).toContain('<Tag Name="M1" TagType="Base" DataType="Oee_Machine"')

    const reopened = harness(new Map([['declared.L5X', new TextEncoder().encode(text)]]), { editing: true })
    expect((await reopened.call('l5x_open_project', { path: 'declared.L5X' })).error).toBeUndefined()
    const resolved = await reopened.call('l5x_resolve_tag', { address: 'M1.StateWord' })
    expect(resolved.error).toBeUndefined()
    expect(resolved.data).toMatchObject({ resolved: true, data_type: 'DINT' })
  })

  it('declares a program, fills it, schedules it, and reads the rung back', async () => {
    const drafted = harness(new Map([['upload.L5X', new TextEncoder().encode(uploaded())]]), { editing: true })
    await drafted.call('l5x_open_project', { path: 'upload.L5X' })
    expect((await drafted.call('l5x_draft_program', { name: 'OeeProgram', description: 'OEE interface', language: 'RLL', task: 'MainTask' })).error).toBeUndefined()
    expect((await drafted.call('l5x_draft_rung', { program: 'OeeProgram', routine: 'MainRoutine', mode: 'insert', rung: 0, text: 'XIC(Start)OTE(Run);' })).error).toBeUndefined()
    const validated = await drafted.call('l5x_draft_validate', {})
    expect(validated.error).toBeUndefined()
    expect(JSON.stringify(validated.data?.checks)).not.toContain('not scheduled')

    const applied = await drafted.call('l5x_draft_apply', { output_path: 'declared.L5X' })
    expect(applied.error).toBeUndefined()
    const text = drafted.written.get('declared.L5X') as string
    expect(text).toContain('<Program Name="OeeProgram" MainRoutineName="MainRoutine">')
    expect(text).toContain('<Description>OEE interface</Description>')
    expect(text).toContain('<ScheduledProgram Name="OeeProgram" />')

    const reopened = harness(new Map([['declared.L5X', new TextEncoder().encode(text)]]), { editing: true })
    expect((await reopened.call('l5x_open_project', { path: 'declared.L5X' })).error).toBeUndefined()
    const routine = await reopened.call('l5x_get_component', { kind: 'routine', name: 'MainRoutine', scope: 'OeeProgram' })
    expect(routine.error).toBeUndefined()
    expect(JSON.stringify(routine.data?.component)).toContain('XIC(Start)OTE(Run);')
    const overview = await reopened.call('l5x_project_overview', {})
    expect(JSON.stringify(overview.data)).toContain('OeeProgram')
  })

  it('warns that an unscheduled program does not run', async () => {
    const drafted = harness(new Map([['upload.L5X', new TextEncoder().encode(uploaded())]]), { editing: true })
    await drafted.call('l5x_open_project', { path: 'upload.L5X' })
    expect((await drafted.call('l5x_draft_program', { name: 'IdleProgram' })).error).toBeUndefined()
    const validated = await drafted.call('l5x_draft_validate', {})
    expect(validated.error).toBeUndefined()
    const findings = (validated.data?.checks as { readonly new_findings: readonly { readonly rule: string }[] }).new_findings
    expect(findings.map(finding => finding.rule)).toContain('UNSCHEDULED_PROGRAM')
  })

  it('schedules into a self-closing ScheduledPrograms without breaking the task', async () => {
    const programXml = '<Program Name="EventProgram" MainRoutineName="MainRoutine"><Tags></Tags><Routines><Routine Name="MainRoutine" Type="RLL"><RLLContent/></Routine></Routines></Program>'
    const source = l5x({
      name: 'E2E_Standard',
      programs: programXml,
      tasks: `${task('MainTask', [])}<Task Name="EventTask" Type="EVENT"><ScheduledPrograms /></Task>`,
    })
    const drafted = harness(new Map([['event.L5X', new TextEncoder().encode(source)]]), { editing: true })
    expect((await drafted.call('l5x_open_project', { path: 'event.L5X' })).error).toBeUndefined()
    expect((await drafted.call('l5x_draft_program', { name: 'OtherProgram', task: 'EventTask' })).error).toBeUndefined()
    const applied = await drafted.call('l5x_draft_apply', { output_path: 'event-out.L5X' })
    expect(applied.error).toBeUndefined()
    const text = drafted.written.get('event-out.L5X') as string
    expect(text).toContain('<Task Name="EventTask" Type="EVENT"><ScheduledPrograms><ScheduledProgram Name="OtherProgram" /></ScheduledPrograms></Task>')
  })

  it('refuses a type or program name that already exists', async () => {
    const drafted = harness(new Map([['upload.L5X', new TextEncoder().encode(l5x({ name: 'E2E_Standard', dataTypes: '<DataType Name="Motor_UDT" Family="NoFamily" Class="User"><Members><Member Name="Speed" DataType="REAL" Radix="Float" Dimension="0" ExternalAccess="Read/Write"/></Members></DataType>', programs: '<Program Name="Plug" MainRoutineName="MainRoutine"><Tags></Tags><Routines></Routines></Program>' }))]]), { editing: true })
    await drafted.call('l5x_open_project', { path: 'upload.L5X' })
    expect((await drafted.call('l5x_draft_udt', { name: 'Motor_UDT', members: '[{"name":"Speed","data_type":"REAL"}]' })).error).toBeUndefined()
    expect((await drafted.call('l5x_draft_program', { name: 'Plug' })).error).toBeUndefined()
    const validated = await drafted.call('l5x_draft_validate', {})
    expect(validated.error?.code).toBe('NAME_COLLISION')
  })

  it('refuses a member type nothing declares, and a BIT member', async () => {
    const drafted = harness(new Map([['upload.L5X', new TextEncoder().encode(uploaded())]]), { editing: true })
    await drafted.call('l5x_open_project', { path: 'upload.L5X' })
    const unknown = await drafted.call('l5x_draft_udt', { name: 'Bad_UDT', members: '[{"name":"Field","data_type":"Nope_UDT"}]' })
    expect(unknown.error).toBeUndefined()
    const validated = await drafted.call('l5x_draft_validate', {})
    // A rejected operation surfaces through the change set's own envelope (#0 [UNKNOWN_DATA_TYPE]).
    expect(validated.error?.code).toBe('INVALID_CHANGE_SET')
    expect(validated.error?.message).toContain('UNKNOWN_DATA_TYPE')
    expect(validated.error?.message).toContain('declares')

    const bit = harness(new Map([['upload2.L5X', new TextEncoder().encode(uploaded())]]), { editing: true })
    await bit.call('l5x_open_project', { path: 'upload2.L5X' })
    const bitResult = await bit.call('l5x_draft_udt', { name: 'Bits_UDT', members: '[{"name":"Flag","data_type":"BIT"}]' })
    expect(bitResult.error).toBeUndefined()
    expect((await bit.call('l5x_draft_validate', {})).error?.message).toContain('UNSUPPORTED_OPERATION')
  })

  it('names the declared tasks when a schedule target does not exist', async () => {
    const drafted = harness(new Map([['upload.L5X', new TextEncoder().encode(uploaded())]]), { editing: true })
    await drafted.call('l5x_open_project', { path: 'upload.L5X' })
    expect((await drafted.call('l5x_draft_program', { name: 'OeeProgram' })).error).toBeUndefined()
    expect((await drafted.call('l5x_draft_program', { name: 'OeeProgram2', task: 'NoSuchTask' })).error).toBeUndefined()
    const validated = await drafted.call('l5x_draft_validate', {})
    expect(validated.error?.code).toBe('COMPONENT_NOT_FOUND')
    expect(validated.error?.message).toContain('MainTask')
  })
})
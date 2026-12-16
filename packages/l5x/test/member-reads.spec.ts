/**
 * Scalar member reads.
 *
 * An engineer debugging a timer needs PRE and ACC, not just the whole TIMER. The
 * live surface used to refuse any name that was not a declared scalar tag; these
 * tests hold that one scalar member resolves to its own type, that a structured
 * tag is still refused whole, and that a write cannot target a member.
 */
import { describe, expect, it } from 'vitest'
import { ProjectSession } from '../src/session.ts'
import { batchReadRequest, writableTagRequest } from '../src/engine/cip-request.ts'
import { pollingRequest, summarizeSamples, type PollSample } from '../src/engine/direct-polling.ts'
import { fixtureBytes } from './harness.ts'
import { l5x, program, rllRoutine, tag, task } from './l5x-build.ts'

const bytes = fixtureBytes()
const fs = {
  async resolve(path: string) { return { targetKey: path, displayPath: path } },
  async stat() { return { type: 'file' } },
  async readBytes() { return bytes },
}
const config = {
  enabled: true,
  minIntervalMs: 50,
  defaultIntervalMs: 200,
  maxTags: 16,
  maxSamples: 10,
  maxDurationMs: 60_000,
  requestTimeoutMs: 3_000,
  maxConcurrent: 1,
  allowedAddresses: [] as readonly string[],
}

async function project() {
  return await new ProjectSession(fs as never, 64 * 1024 * 1024).open('sample.l5x')
}

/** A fixture carrying the shapes the live surface must read: built-in structures and arrays. */
const liveFixture = new TextEncoder().encode(l5x({
  name: 'LiveFixture',
  tags: [
    tag('Loop', 'PID'),
    tag('Ctrl', 'CONTROL'),
    tag('F8', 'INT', ' Dimensions="40"'),
    tag('R6', 'CONTROL', ' Dimensions="1"'),
    tag('Mirror', 'REAL'),
  ].join(''),
  programs: program('Main', rllRoutine('MainRoutine', [])),
  tasks: task('MainTask', ['Main']),
}))
const liveFs = {
  async resolve(path: string) { return { targetKey: path, displayPath: path } },
  async stat() { return { type: 'file' } },
  async readBytes() { return liveFixture },
}
async function liveProject() {
  return await new ProjectSession(liveFs as never, 64 * 1024 * 1024).open('live.l5x')
}

describe('one scalar member of a structured tag', () => {
  it('resolves to the member type for a batch read', async () => {
    const snapshot = await project()
    const result = batchReadRequest(snapshot, {
      ip_address: '192.168.1.10',
      tags_json: JSON.stringify([{ name: 'MainTimer.PRE', scope: 'MainProgram' }]),
    }, config, 64)
    expect(result.request.tags[0]).toMatchObject({ name: 'MainTimer.PRE', data_type: 'DINT' })
  })

  it('resolves to the member type for a trend', async () => {
    const snapshot = await project()
    const result = pollingRequest(snapshot, {
      ip_address: '192.168.1.10',
      sample_count: 2,
      interval_ms: 200,
      tags_json: JSON.stringify([{ name: 'MainTimer.ACC', scope: 'MainProgram' }]),
    }, config)
    expect(result.request.tags[0]).toMatchObject({ name: 'MainTimer.ACC', data_type: 'DINT' })
  })

  it('still refuses the structured tag itself', async () => {
    const snapshot = await project()
    expect(() => batchReadRequest(snapshot, {
      ip_address: '192.168.1.10',
      tags_json: JSON.stringify([{ name: 'MainTimer', scope: 'MainProgram' }]),
    }, config, 64)).toThrow(/TIMER/)
  })

  it('refuses a write that names a member', async () => {
    const snapshot = await project()
    expect(() => writableTagRequest(snapshot, {
      ip_address: '192.168.1.10',
      name: 'MainTimer.PRE',
      program: 'MainProgram',
      value: 5,
    }, config)).toThrow(/member/)
  })
})

describe('built-in structure members beyond TIMER', () => {
  // A real session (the Slitter unwinder) needed Loop.SP/.ERR/.OUT/.CTL live while the
  // controller was running; the read path refused them although its own error promised
  // "one scalar member". PID and CONTROL members now resolve exactly as Studio's own
  // exports write them (the Unwind_Tension_PID and R6 structures of that project).
  it('resolves the PID members a live diagnosis needed, for a batch read', async () => {
    const snapshot = await liveProject()
    const result = batchReadRequest(snapshot, {
      ip_address: '192.168.1.10',
      tags_json: JSON.stringify([{ name: 'Loop.SP' }, { name: 'Loop.ERR' }, { name: 'Loop.OUT' }, { name: 'Loop.CTL' }]),
    }, config, 64)
    expect(result.request.tags.map(row => [row.name, row.data_type])).toEqual([
      ['Loop.SP', 'REAL'], ['Loop.ERR', 'REAL'], ['Loop.OUT', 'REAL'], ['Loop.CTL', 'DINT'],
    ])
  })

  it('resolves PID and CONTROL members for a trend', async () => {
    const snapshot = await liveProject()
    const result = pollingRequest(snapshot, {
      ip_address: '192.168.1.10',
      sample_count: 1,
      interval_ms: 200,
      tags_json: JSON.stringify([{ name: 'Loop.PV' }, { name: 'Ctrl.ER' }]),
    }, config)
    expect(result.request.tags.map(row => [row.name, row.data_type])).toEqual([['Loop.PV', 'REAL'], ['Ctrl.ER', 'BOOL']])
  })

  it('refuses a PID member that is not a scalar', async () => {
    const snapshot = await liveProject()
    // The PID's DATA member is an ArrayMember; the table deliberately carries no type for
    // it, so the read names the refusal instead of guessing an element type.
    expect(() => batchReadRequest(snapshot, {
      ip_address: '192.168.1.10',
      tags_json: JSON.stringify([{ name: 'Loop.DATA' }]),
    }, config, 64)).toThrow(/Loop\.DATA/)
  })
})

describe('array element reads', () => {
  // The CIP driver parses F8[39] itself; the export proves the bound. A real session
  // needed F8[39] beside mirror scalars and the surface refused the whole array.
  it('reads one element of a declared scalar array beside scalars, in one batch', async () => {
    const snapshot = await liveProject()
    const result = batchReadRequest(snapshot, {
      ip_address: '192.168.1.10',
      tags_json: JSON.stringify([{ name: 'F8[39]' }, { name: 'Mirror' }]),
    }, config, 64)
    expect(result.request.tags.map(row => [row.name, row.data_type])).toEqual([['F8[39]', 'INT'], ['Mirror', 'REAL']])
  })

  it('reads one element in a trend', async () => {
    const snapshot = await liveProject()
    const result = pollingRequest(snapshot, {
      ip_address: '192.168.1.10',
      sample_count: 1,
      interval_ms: 200,
      tags_json: JSON.stringify([{ name: 'F8[0]' }]),
    }, config)
    expect(result.request.tags[0]).toMatchObject({ name: 'F8[0]', data_type: 'INT' })
  })

  it('refuses an index the export does not declare', async () => {
    const snapshot = await liveProject()
    expect(() => batchReadRequest(snapshot, {
      ip_address: '192.168.1.10',
      tags_json: JSON.stringify([{ name: 'F8[40]' }]),
    }, config, 64)).toThrow(/out of range/)
  })

  it('refuses more indices than the array has dimensions', async () => {
    const snapshot = await liveProject()
    expect(() => batchReadRequest(snapshot, {
      ip_address: '192.168.1.10',
      tags_json: JSON.stringify([{ name: 'F8[1,2]' }]),
    }, config, 64)).toThrow(/1 dimension\(s\)/)
  })

  it('refuses the whole array and names the element form', async () => {
    const snapshot = await liveProject()
    let thrown: unknown
    try {
      batchReadRequest(snapshot, {
        ip_address: '192.168.1.10',
        tags_json: JSON.stringify([{ name: 'F8' }]),
      }, config, 64)
    } catch (error) { thrown = error }
    expect(thrown).toBeInstanceOf(Error)
    expect(String((thrown as Error).message)).toContain('array')
    expect(String((thrown as { fix?: string }).fix ?? '')).toContain('F8[i]')
  })

  it('refuses an element of a structure array', async () => {
    const snapshot = await liveProject()
    expect(() => batchReadRequest(snapshot, {
      ip_address: '192.168.1.10',
      tags_json: JSON.stringify([{ name: 'R6[0]' }]),
    }, config, 64)).toThrow(/CONTROL/)
  })

  it('refuses a write that names an array element', async () => {
    const snapshot = await liveProject()
    expect(() => writableTagRequest(snapshot, {
      ip_address: '192.168.1.10',
      name: 'F8[39]',
      value: 5,
    }, config)).toThrow(/array element/)
  })
})

/** One sweep of values in the shape the worker emits. */
function sweep(index: number, values: { tag: string; value: string | number | boolean | null; quality: string }[]): PollSample {
  return {
    index,
    elapsed_ms: index * 10,
    sweep_ms: 1,
    overrun: false,
    values: values.map(value => ({ ...value, observed_at: '2026-12-16T00:00:00Z' })),
  }
}

describe('summarizeSamples', () => {
  it('reduces a numeric series to range, drift and quality', () => {
    const summaries = summarizeSamples([
      sweep(0, [{ tag: 'Speed', value: 10, quality: 'good' }, { tag: 'Run', value: true, quality: 'good' }]),
      sweep(1, [{ tag: 'Speed', value: 30, quality: 'good' }, { tag: 'Run', value: false, quality: 'good' }]),
      sweep(2, [{ tag: 'Speed', value: 20, quality: 'good' }, { tag: 'Run', value: null, quality: 'bad' }]),
    ])
    expect(summaries).toEqual([
      { tag: 'Speed', sweeps: 3, good: 3, bad: 0, first: 10, last: 20, min: 10, max: 30, mean: 20 },
      { tag: 'Run', sweeps: 3, good: 2, bad: 1, first: true, last: false, true_sweeps: 1 },
    ])
  })

  it('keeps a string series to first and last', () => {
    const summaries = summarizeSamples([
      sweep(0, [{ tag: 'State', value: 'RUN', quality: 'good' }]),
      sweep(1, [{ tag: 'State', value: 'FAULT', quality: 'good' }]),
    ])
    expect(summaries).toEqual([
      { tag: 'State', sweeps: 2, good: 2, bad: 0, first: 'RUN', last: 'FAULT' },
    ])
  })

  it('counts every sweep bad when nothing reads good', () => {
    const summaries = summarizeSamples([
      sweep(0, [{ tag: 'Speed', value: null, quality: 'bad', error: 'read failed' }]),
    ])
    expect(summaries).toEqual([
      { tag: 'Speed', sweeps: 1, good: 0, bad: 1, first: null, last: null },
    ])
  })
})

/**
 * The open-project lifetime.
 *
 * Four projects stay open per chat and the fifth drops the oldest. Dropping it silently is how a
 * caller loses the baseline it exported two calls ago and reads `UNKNOWN_PROJECT` as a bug about
 * the file, so the drop is reported and the failure names the path to reopen.
 */
import { describe, expect, it } from 'vitest'
import { fixtureBytes, harness } from './harness.ts'

/** Open one export and return its handle. */
async function open(l5x: ReturnType<typeof harness>, path: string) {
  const result = await l5x.call('l5x_open_project', { path })
  expect(result.error).toBeUndefined()
  return result
}

describe('the four-project cap', () => {
  it('reports the path it dropped when a fifth project opens', async () => {
    const l5x = harness(fixtureBytes)
    const paths = ['one.L5X', 'two.L5X', 'three.L5X', 'four.L5X']
    const handles: string[] = []
    for (const path of paths) {
      const opened = await open(l5x, path)
      expect(opened.data?.dropped_project_ids).toBeUndefined()
      handles.push(opened.data?.project_id as string)
    }

    const fifth = await open(l5x, 'five.L5X')
    const dropped = fifth.data?.dropped_project_ids as { readonly path: string }[]
    expect(dropped.map(entry => entry.path)).toEqual(['one.L5X'])
    expect(fifth.summary).toContain('one.L5X')

    // The dropped handle is explained by path, not just by a missing id.
    const lost = await l5x.call('l5x_project_overview', { project_id: handles[0] as string })
    expect(lost.error?.code).toBe('UNKNOWN_PROJECT')
    expect(lost.error?.message).toContain('dropped')
    expect(lost.error?.fix).toContain('one.L5X')

    // The four newest handles still work.
    const kept = await l5x.call('l5x_project_overview', { project_id: handles[3] as string })
    expect(kept.error).toBeUndefined()
  })

  it('does not repeat a drop it already reported', async () => {
    const l5x = harness(fixtureBytes)
    for (const path of ['one.L5X', 'two.L5X', 'three.L5X', 'four.L5X', 'five.L5X', 'six.L5X']) await open(l5x, path)
    const again = await open(l5x, 'seven.L5X')
    const dropped = again.data?.dropped_project_ids as { readonly path: string }[]
    expect(dropped.map(entry => entry.path)).toEqual(['three.L5X'])
  })
})
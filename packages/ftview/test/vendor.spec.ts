import { mkdirSync, mkdtempSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { vendorFailure, withDatabaseRecency } from '../src/vendor.ts'

describe('withDatabaseRecency', () => {
  it('stamps each application with its database mtime, and leaves apps without one absent', () => {
    const root = mkdtempSync(join(tmpdir(), 'ftview-recency-'))
    const store = join(root, 'RSView Enterprise/ME/HMI projects')
    const older = join(store, 'SL10_PV1000_30OCT2024')
    const newer = join(store, 'Slitter10_HMI')
    const storeless = join(store, 'NoStore')
    mkdirSync(older, { recursive: true })
    mkdirSync(newer, { recursive: true })
    mkdirSync(storeless, { recursive: true })
    const oldDb = join(older, 'SL10_PV1000_30OCT2024.med')
    const newDb = join(newer, 'Slitter10_HMI.med')
    writeFileSync(oldDb, 'x')
    writeFileSync(newDb, 'x')
    const day = 86_400_000
    const now = Date.now()
    utimesSync(oldDb, new Date(now - 2 * day), new Date(now - 2 * day))
    utimesSync(newDb, new Date(now - day), new Date(now - day))
    const apps = withDatabaseRecency([
      { name: 'SL10_PV1000_30OCT2024' },
      { name: 'Slitter10_HMI' },
      { name: 'NoStore' },
      { name: 'NotInstalled' },
    ], root)
    // The two databases carry their dates; the store without a database and
    // the application without a store keep the field absent.
    expect(apps[0]?.modified).toMatch(/^\d{4}-\d{2}-\d{2}$/u)
    expect(apps[1]?.modified).toMatch(/^\d{4}-\d{2}-\d{2}$/u)
    expect(apps[2]?.modified).toBeUndefined()
    expect(apps[3]?.modified).toBeUndefined()
    // The recency signal picks the newer database, the way S7 compared by hand.
    expect((apps[1]?.modified ?? '') > (apps[0]?.modified ?? '')).toBe(true)
  })
})

describe('vendorFailure', () => {
  it('keeps the sentences out of a CLIXML dump', () => {
    const dump = [
      '#< CLIXML',
      '<Objs Version="1.1.0.1" xmlns="http://schemas.microsoft.com/powershell/2004/04">',
      '<S S="Error">Exception from HRESULT: 0x80040301_x000D__x000A_</S>',
      '<S S="Error">At line:1 char:1_x000D__x000A_</S>',
      '</Objs>',
    ].join('\n')
    const text = vendorFailure(dump)
    expect(text).toContain('Exception from HRESULT: 0x80040301')
    expect(text).toContain('At line:1 char:1')
    expect(text).not.toContain('CLIXML')
    expect(text).not.toContain('<S')
  })

  it('passes an ordinary message through, and caps a long one', () => {
    expect(vendorFailure('the engine is busy')).toBe('the engine is busy')
    expect(vendorFailure('')).toBe('')
    expect(vendorFailure('x'.repeat(500)).length).toBeLessThanOrEqual(400)
  })
})

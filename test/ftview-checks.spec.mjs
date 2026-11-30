/**
 * The structural checks `packages/ftview/src/checks.ts` runs over a View export.
 *
 * This guards the object-name census: a screen tool names every numericDisplay's
 * value connection `Value` and every indicator `Indicator`, so the parser reports
 * those connection rows as objects. They are bookkeeping, not controls, and must
 * never be counted as duplicate object names — otherwise a clean authored screen
 * cries wolf with a warning per repeated connection.
 *
 * Run with: node --import tsx --test test/ftview-checks.spec.mjs
 *
 * @module dsh-engineering/test/ftview-checks.spec.mjs
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findingsOf } from '../packages/ftview/lib/checks.js'

/** A minimal export the checks can read. */
function exportWith(objects) {
  return { displays: [{ file: 'Displays/Main.xml', name: 'Main', objects }], tags: [], tagErrors: [], diagnostics: [] }
}

test('connection rows named Value are not duplicate object names', () => {
  // Three numericDisplays, each carrying a `Value` connection child, the way the
  // screen tool writes them. The real controls (Speed/Flow/Total) are distinct.
  const found = findingsOf(exportWith([
    { type: 'numericDisplay', name: 'Speed', attributes: {} },
    { type: 'connections', attributes: {} },
    { type: 'connection', name: 'Value', attributes: {} },
    { type: 'numericDisplay', name: 'Flow', attributes: {} },
    { type: 'connections', attributes: {} },
    { type: 'connection', name: 'Value', attributes: {} },
    { type: 'numericDisplay', name: 'Total', attributes: {} },
    { type: 'connections', attributes: {} },
    { type: 'connection', name: 'Value', attributes: {} },
  ])).filter(finding => finding.rule === 'DUPLICATE_OBJECT_NAME')
  assert.deepEqual(found, [], 'three Value connection rows must not produce duplicate-object-name findings')
})

test('two real controls sharing a name still report one duplicate', () => {
  const found = findingsOf(exportWith([
    { type: 'momentaryButton', name: 'Start', attributes: {} },
    { type: 'maintainedButton', name: 'Start', attributes: {} },
  ])).filter(finding => finding.rule === 'DUPLICATE_OBJECT_NAME')
  assert.equal(found.length, 1, 'two distinct controls named Start are one defect')
  assert.equal(found[0].evidence.count, 2)
})

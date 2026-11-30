/**
 * The controller route contract.
 *
 * A FactoryTalk Linx route the engineer types must reach the upload without a project file, and a
 * saved route that targets another address must name both addresses. The 2026-11-29 session had the
 * typed route in hand and still had to copy an unrelated project and edit its CommPath, because the
 * only route input was a project path.
 */
import { describe, expect, it } from 'vitest'
import { fixtureBytes, harness } from './harness.ts'
import { validateControllerRoute } from '../src/engine/studio-sdk.ts'
import type { L5xError } from '../src/core/errors.ts'

/** A studio harness that can be asked about approval, mounted over the read entry. */
function studioHarness() {
  return harness(fixtureBytes, { studio: true, approval: { policy: 'ask' } })
}

/** Run one call that must fail, and return the failure. */
async function failure(promise: Promise<{ readonly error?: { readonly code: string; readonly message: string; readonly fix: string } }>) {
  const result = await promise
  expect(result.error).toBeDefined()
  return result.error as { readonly code: string; readonly message: string; readonly fix: string }
}

describe('validateControllerRoute', () => {
  it('accepts a typed route whose last hop is the controller', () => {
    const route = 'DESKTOP-N9UEQO4!AB_ETHIP-1\\192.168.1.3'
    expect(validateControllerRoute('192.168.1.3', route)).toBe(route)
  })

  it('names the saved address and the requested address when they differ', () => {
    let raised: L5xError | undefined
    try {
      validateControllerRoute('192.168.1.3', 'AB_ETHIP-1\\192.168.1.21')
    } catch (error) {
      raised = error as L5xError
    }
    expect(raised?.code).toBe('CONTROLLER_IP_MISMATCH')
    expect(raised?.message).toContain('192.168.1.21')
    expect(raised?.message).toContain('192.168.1.3')
    expect(raised?.fix).toContain('linx_route')
  })

  it('refuses a route that carries no address at all', () => {
    let raised: L5xError | undefined
    try {
      validateControllerRoute('192.168.1.3', 'AB_ETHIP-1')
    } catch (error) {
      raised = error as L5xError
    }
    expect(raised?.code).toBe('CONTROLLER_IP_MISMATCH')
    expect(raised?.message).toContain('no IP address')
  })
})

describe('l5x_capture_controller_snapshot route arguments', () => {
  it('refuses a typed route and a route project together', async () => {
    const l5x = studioHarness()
    const error = await failure(l5x.call('l5x_capture_controller_snapshot', {
      ip_address: '192.168.1.3',
      linx_route: 'DESKTOP-ABC!AB_ETHIP-1\\192.168.1.3',
      route_project_path: 'Carrier.ACD',
      output_path: 'Upload.ACD',
    }))
    expect(error.code).toBe('INVALID_ARGUMENT')
    expect(error.message).toContain('exactly one')
  })

  it('refuses a call with neither route input, and says not to edit a project to make one', async () => {
    const l5x = studioHarness()
    const error = await failure(l5x.call('l5x_capture_controller_snapshot', {
      ip_address: '192.168.1.3',
      output_path: 'Upload.ACD',
    }))
    expect(error.code).toBe('INVALID_ARGUMENT')
    expect(error.fix).toContain('Never edit a project copy')
  })
})

describe('l5x_read_controller_mode without a project', () => {
  it('says the open project is required rather than answering a bare NO_PROJECT', async () => {
    const l5x = studioHarness()
    const error = await failure(l5x.call('l5x_read_controller_mode', { ip_address: '192.168.1.3' }))
    expect(error.code).toBe('NO_PROJECT')
    expect(error.message).toContain('even when snapshot_path supplies the route')
    expect(error.fix).toContain('l5x_open_project')
  })
})
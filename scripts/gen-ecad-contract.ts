/**
 * Regenerate the Electrical Designer contract snapshot.
 *
 * The snapshot is derived from `packages/electrical/src/contract.ts`, never
 * hand-maintained, so the file the tarball ships and the code that compares it
 * cannot drift. The plugin ships daily; the contract file is the auditable
 * record of the TAG the row was written against and which commands, tools and
 * features it may use. `--check` fails when the committed file is stale.
 *
 * Usage:
 *   pnpm ecad:contract          write packages/electrical/contract.json
 *   pnpm ecad:contract --check  fail when it is stale
 *
 * @module scripts/gen-ecad-contract
 */

import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import {
  FEATURES,
  HOST_TOOLS,
  MODULE_CLASSES,
  OCE_COMMANDS,
  PLUGIN_TOOLS,
  SNAPSHOT,
  TEMPLATES,
  TESTED_VERSIONS,
  UNCLAIMED_COMMANDS,
} from '../packages/electrical/src/contract.ts'

const path = fileURLToPath(new URL('../packages/electrical/contract.json', import.meta.url))

/** What the row was written against, and the exact surface it may use. */
export interface ContractFile {
  readonly captured: string
  readonly host: { readonly version: string; readonly api: number; readonly commit: string }
  readonly plugin: {
    readonly repo: string
    readonly version: string
    readonly tag: string
    readonly api: number
    readonly floor: string
    readonly commit: string
    readonly tested: readonly string[]
  }
  readonly commands: readonly string[]
  readonly unclaimedCommands: readonly string[]
  readonly hostTools: readonly string[]
  readonly pluginTools: readonly string[]
  readonly features: typeof FEATURES
  readonly moduleClasses: typeof MODULE_CLASSES
  readonly templates: readonly string[]
  readonly fingerprint: string
}

/**
 * Build the snapshot with its fingerprint.
 * @returns the contract file content.
 */
export function build(): ContractFile {
  const body = {
    captured: SNAPSHOT.captured,
    host: { version: SNAPSHOT.host, api: SNAPSHOT.hostApi, commit: SNAPSHOT.hostCommit },
    plugin: {
      repo: 'https://github.com/KonnectSuite/OpenCadElectrical',
      version: SNAPSHOT.plugin,
      tag: SNAPSHOT.pluginTag,
      api: 46,
      floor: '0.9.0',
      commit: SNAPSHOT.pluginCommit,
      tested: [...TESTED_VERSIONS],
    },
    commands: [...OCE_COMMANDS],
    unclaimedCommands: [...UNCLAIMED_COMMANDS],
    hostTools: [...HOST_TOOLS],
    pluginTools: [...PLUGIN_TOOLS],
    features: FEATURES,
    moduleClasses: MODULE_CLASSES,
    templates: [...TEMPLATES],
  }
  const digest = createHash('sha256').update(JSON.stringify(body)).digest('hex')
  return { ...body, fingerprint: `sha256:${digest}` }
}

const check = process.argv.includes('--check')
const text = `${JSON.stringify(build(), null, 2)}\n`
if (check) {
  const current = await readFile(path, 'utf8').catch(() => '')
  if (current !== text) {
    console.error('gen-ecad-contract: packages/electrical/contract.json is stale; run pnpm ecad:contract')
    process.exitCode = 1
  }
} else {
  await writeFile(path, text)
  console.log(`Wrote ${path} (${String(build().commands.length)} commands, ${String(build().hostTools.length)} host tools, ${String(build().pluginTools.length)} plugin tools)`)
}
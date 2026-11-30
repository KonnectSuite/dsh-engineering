/**
 * Open L5X exports for one chat.
 *
 * A snapshot names the parsed document, the XML it came from, and the hash of
 * the bytes. Reads are pure over the document, so a project is parsed once;
 * every later call re-reads the file only to prove the document is still the
 * file's content.
 *
 * Handles belong to the calling chat. A second chat starts with none open,
 * which is why an unknown handle names the handles that chat does have.
 *
 * @module dsh-engineering-l5x/session
 */

import { createHash, randomUUID } from 'node:crypto'
import { L5xParseError, loadL5x, type L5xDocument, type L5xTag } from './model/index.ts'
import { styleProfileOf, type L5xStyleProfile } from './engine/style.ts'
import type { ExecContext } from './core/tool.ts'
import { L5xError } from './core/errors.ts'
import { decodeExport } from './fs.ts'
import type { FsService, FsTarget, SandboxPolicyResolver } from './core/tool.ts'

/** How completely one export feature can be analyzed. */
export type FeatureLevel = 'analyzed' | 'partial' | 'unsupported' | 'not_present'

/** One parsed export, identified by the handle the reader passes back. */
export interface ProjectSnapshot {
  /** Handle returned by `l5x_open_project`. */
  readonly id: string
  /** Path as the caller supplied it. */
  readonly requestedPath: string
  /** Routines whose bodies are encrypted in this export, so they cannot be read. */
  readonly protectedRoutines?: number
  /** Resolved path the filesystem provider returned, for model- and engine-facing output. */
  readonly path: string
  /** Filesystem target used to re-read the export. */
  readonly target: FsTarget
  /** SHA-256 of the bytes this document was parsed from. */
  readonly sha256: string
  /** Size of the export in bytes. */
  readonly bytes: number
  /** Decoded XML text. */
  readonly xml: string
  /** The parsed document. */
  readonly document: L5xDocument
  /** Tags a draft declares that the export does not have yet; composition resolves them, nothing is written. */
  readonly stagedTags?: readonly L5xTag[]
  /** Program the rung being composed belongs to, so a local tag is resolved only in its own program. */
  readonly programScope?: string
  /** Studio software revision the export declares. */
  readonly softwareRevision: string
  /** Whether this revision is in the parser's observed test matrix. */
  readonly verification: 'observed_parse' | 'untested_revision'
  /** Export target type, `Controller` for a full project. */
  readonly targetType: string
  /** Whether the export is a whole controller or one component. */
  readonly exportKind: 'controller' | 'component'
  /**
   * Where the file came from.
   *
   * `preview_document` is the drawing container `l5x_rung_preview` and the composer write: its
   * controller name, processor type and revision are placeholders, so nothing may be authored or
   * verified against them. Detected from the path and the `ExportDate="Preview"` marker Studio never
   * writes.
   */
  readonly origin: 'studio_export' | 'preview_document'
  /** Feature analysis level for this export. */
  readonly features: Readonly<Record<string, FeatureLevel>>
  /** ISO timestamp of the open. */
  readonly openedAt: string
}

/** A failure raised by an analysis engine. */
export class EngineeringError extends L5xError {
  /**
   * @param code - Stable identifier for tests and logs.
   * @param message - What failed, in the reader's terms.
   * @param fix - The next call or check; defaults to re-reading the project state.
   */
  constructor(code: string, message: string, fix = 'Call l5x_project_overview to confirm the project state, then retry.') {
    super(code, message, fix)
  }
}

/** Most projects one chat retains before the oldest is dropped. */
const MAX_PROJECTS = 4

/** How many dropped handles a chat remembers, so a lost one can be explained by path. */
const EVICTION_HISTORY = 20

/** The parsed-document store, keyed by chat. */
export class ProjectSession {
  /** Projects per chat; the key is the calling session object. */
  private readonly chats = new WeakMap<object, Map<string, ProjectSnapshot>>()
  /** Projects for a call without a chat identity, which happens only in tests. */
  private readonly detached = new Map<string, ProjectSnapshot>()
  /** Handles the project cap dropped per chat, oldest first, so `UNKNOWN_PROJECT` can name the path. */
  private readonly evicted = new WeakMap<Map<string, ProjectSnapshot>, { readonly id: string; readonly path: string }[]>()
  /** How many of each chat's dropped handles a caller has already been told about. */
  private readonly reported = new WeakMap<Map<string, ProjectSnapshot>, number>()

  /**
   * @param fs - Filesystem provider for the profile.
   * @param maxFileBytes - Largest export one open will read.
   * @param policy - Per-session sandbox policy, resolved for every mutation this store writes.
   */
  constructor(
    private readonly fs: FsService,
    private readonly maxFileBytes: number,
    private readonly policy?: SandboxPolicyResolver,
  ) {}

  /**
   * Handles open in the calling chat, in open order.
   *
   * @param exec - Calling context; its chat selects the handle set.
   * @returns The handles that chat can pass to a read.
   */
  ids(exec?: ExecContext): readonly string[] {
    return [...this.projectsOf(exec).keys()]
  }

  /**
   * Read, parse and retain one export for the calling chat.
   *
   * @param requestedPath - Path as the caller supplied it, absolute or relative to the session workspace.
   * @param exec - Calling context: cancellation, workspace root, and chat identity.
   * @returns The retained project, including its handle.
   */
  async open(requestedPath: string, exec?: ExecContext): Promise<ProjectSnapshot> {
    const { bytes, target, displayPath } = await this.readBytes(requestedPath, exec)
    const xml = decodeExport(bytes)
    if (/<!DOCTYPE\b|<!ENTITY\b/iu.test(xml)) {
      throw new L5xError(
        'UNSUPPORTED_XML',
        'The export declares a DTD or an entity, which this plugin does not accept.',
        'Re-export the project from Studio 5000 without a custom DTD, then reopen it.',
      )
    }
    let document: L5xDocument
    try {
      document = loadL5x(xml)
    } catch (error) {
      throw new L5xError(
        'INVALID_L5X',
        error instanceof L5xParseError ? error.message : `The file is not a readable L5X export: ${String(error)}`,
        'Open a full L5X export from Studio 5000 (File > Save As > L5X), then retry.',
      )
    }
    const sha256 = createHash('sha256').update(bytes).digest('hex')
    const targetType = attribute(xml, 'TargetType')
    const softwareRevision = attribute(xml, 'SoftwareRevision')
    const major = Number.parseInt(softwareRevision, 10)
    if (Number.isFinite(major) && major < 19) {
      throw new L5xError(
        'UNSUPPORTED_REVISION',
        `Software revision ${softwareRevision} predates the revision-19 target this parser supports.`,
        'Re-export the project from Studio 5000 revision 19 or later, then open that L5X.',
      )
    }
    const project: ProjectSnapshot = {
      id: randomUUID(),
      requestedPath,
      path: displayPath,
      target,
      sha256,
      bytes: bytes.length,
      xml,
      document,
      softwareRevision,
      verification: verificationOf(major),
      targetType,
      exportKind: targetType === 'Controller' ? 'controller' : 'component',
      origin: attribute(xml, 'ExportDate') === 'Preview' || isPreviewPath(requestedPath) ? 'preview_document' : 'studio_export',
      features: featureLevels(xml),
      protectedRoutines: (xml.match(/<EncodedData\b[^>]*EncodedType="Routine"/gu) ?? []).length,
      openedAt: new Date().toISOString(),
    }
    const projects = this.projectsOf(exec)
    projects.set(project.id, project)
    while (projects.size > MAX_PROJECTS) {
      const oldest = projects.keys().next().value
      if (oldest === undefined) break
      // Dropping a handle silently is how a caller loses the baseline it exported two calls ago and
      // reads UNKNOWN_PROJECT as a bug about the file. Keep the path so the failure can name it.
      const droppedProject = projects.get(oldest)
      projects.delete(oldest)
      const dropped = [...(this.evicted.get(projects) ?? []), { id: oldest, path: droppedProject?.requestedPath ?? droppedProject?.path ?? 'an earlier project' }]
      this.evicted.set(projects, dropped.slice(-EVICTION_HISTORY))
    }
    return project
  }

  /**
   * Handles the project cap dropped in this chat, in the order they were dropped.
   *
   * @param exec - Calling context; its chat selects the handle set.
   * @returns Dropped handles with the path they were opened from.
   */
  evictedIds(exec?: ExecContext): readonly { readonly id: string; readonly path: string }[] {
    return [...(this.evicted.get(this.projectsOf(exec)) ?? [])]
  }

  /**
   * Dropped handles the caller has not been told about yet.
   *
   * A cap that drops a project silently is the reason a baseline exported two calls ago reads as
   * `UNKNOWN_PROJECT`, so an open reports what it cost.
   *
   * @param exec - Calling context; its chat selects the handle set.
   * @returns Handles dropped since the last report, oldest first.
   */
  takeEvictions(exec?: ExecContext): readonly { readonly id: string; readonly path: string }[] {
    const projects = this.projectsOf(exec)
    const all = this.evicted.get(projects) ?? []
    const seen = this.reported.get(projects) ?? 0
    if (all.length <= seen) return []
    this.reported.set(projects, all.length)
    return all.slice(seen)
  }

  /**
   * Resolve the project a read applies to and prove it is still current.
   *
   * @param projectId - Explicit handle, or undefined to use the single open project in this chat.
   * @param exec - Calling context: cancellation and chat identity.
   * @returns The open project.
   */
  async require(projectId: string | undefined, exec?: ExecContext): Promise<ProjectSnapshot> {
    const projects = this.projectsOf(exec)
    const ids = [...projects.keys()]
    const project = projectId === undefined || projectId === ''
      ? this.single(ids, projects)
      : projects.get(projectId)
    if (project === undefined) {
      const dropped = this.evictedIds(exec).find(entry => entry.id === projectId)
      if (dropped !== undefined) {
        throw new L5xError(
          'UNKNOWN_PROJECT',
          `Project ${JSON.stringify(projectId)} was dropped when this chat opened more than ${MAX_PROJECTS} projects: only the newest ${MAX_PROJECTS} stay open.`,
          `Call l5x_open_project with ${JSON.stringify(dropped.path)} again, then retry.`,
          ids,
        )
      }
      throw new L5xError(
        'UNKNOWN_PROJECT',
        `No project is open with project_id ${JSON.stringify(projectId)} in this chat.`,
        ids.length === 0
          ? 'Call l5x_open_project with the L5X path, then retry.'
          : `Pass one of this chat's open project ids: ${ids.join(', ')}.`,
        ids,
      )
    }
    const bytes = await this.fs.readBytes(project.target, exec?.signal, this.maxFileBytes)
    const sha256 = createHash('sha256').update(bytes).digest('hex')
    if (sha256 !== project.sha256) {
      throw new L5xError(
        'STALE_EXPORT',
        `The export changed since l5x_open_project: ${project.requestedPath}`,
        'Call l5x_open_project again on the same path, then repeat the read.',
      )
    }
    return project
  }

  /**
   * Read the house style of one open project.
   *
   * @param projectId - Explicit handle, or undefined for the chat's only project.
   * @param exec - Calling context.
   * @returns The profile in the shared resources schema.
   */
  async styleProfile(projectId: string | undefined, exec?: ExecContext): Promise<L5xStyleProfile> {
    return styleProfileOf(await this.require(projectId, exec))
  }

  /**
   * Resolve one path through the filesystem provider without reading it.
   *
   * @param requestedPath - Path as the caller supplied it.
   * @param exec - Calling context: cancellation and workspace root.
   * @returns The resolved path.
   */
  async resolvePath(requestedPath: string, exec?: ExecContext): Promise<string> {
    const target = await this.fs.resolve(requestedPath, {
      ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
      ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
    })
    return target.displayPath
  }

  /**
   * Whether one path already exists.
   *
   * @param requestedPath - Path as the caller supplied it.
   * @param exec - Calling context: cancellation and workspace root.
   * @returns True when the provider reports a file or folder there.
   */
  async exists(requestedPath: string, exec?: ExecContext): Promise<boolean> {
    const target = await this.fs.resolve(requestedPath, {
      ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
      ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
    })
    return (await this.fs.stat(target, exec?.signal)) !== undefined
  }

  /**
   * Write one text file at an exact path, without the `.L5X` restriction.
   *
   * Used by the documentation bundle: the provider creates missing parent
   * folders, so a new `output_root` needs no separate mkdir.
   *
   * @param requestedPath - Destination as the caller supplied it.
   * @param text - File contents.
   * @param exec - Calling context: cancellation and workspace root.
   * @returns The resolved destination.
   */
  /**
   * The sandbox policy to stamp on one mutation.
   *
   * The provider falls back to the deployment default when this is absent, so an
   * omitted policy is not "no policy": it is workspace-write, even in a session
   * whose mode is wider. Resolve what the host service says about this session.
   * @param exec - The calling tool execution context.
   * @returns The policy, or undefined when this composition has no policy service.
   */
  private policyFor(exec?: ExecContext): unknown {
    if (this.policy === undefined) return undefined
    const owner = (exec?.agent as { readonly session?: unknown } | undefined)?.session
    return this.policy.resolve(owner === undefined ? {} : { session: owner })
  }

  async writeTextAt(requestedPath: string, text: string, exec?: ExecContext): Promise<string> {
    if (this.fs.writeText === undefined) {
      throw new L5xError(
        'OUTPUT_UNAVAILABLE',
        'The filesystem provider in this profile cannot write files.',
        'Use a profile whose filesystem provider allows writes.',
      )
    }
    const target = await this.fs.resolve(requestedPath, {
      ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
      ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
    })
    await this.fs.writeText(target, text, { kind: 'createIfAbsent' }, exec?.signal, this.policyFor(exec)).catch((error: unknown) => {
      // A provider denial is an environment condition, not a plugin defect: state the destination
      // and what to change, and say plainly that nothing was written.
      throw new L5xError(
        'WRITE_DENIED',
        `The filesystem provider refused to write ${target.displayPath}: ${error instanceof Error ? error.message : String(error)}`,
        'Choose a path the provider allows (for example one inside its writable workspace) or grant write access to this folder; the draft was not written.',
      )
    })
    return target.displayPath
  }

  /**
   * Read one text file from the workspace.
   *
   * Used by the ladder preview when the rungs were written to a file instead of
   * being pasted into the call.
   *
   * @param requestedPath - File as the caller supplied it.
   * @param exec - Calling context: cancellation and workspace root.
   * @returns The decoded text.
   */
  async readTextAt(requestedPath: string, exec?: ExecContext): Promise<string> {
    const target = await this.fs.resolve(requestedPath, {
      ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
      ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
    })
    const bytes = await this.fs.readBytes(target, exec?.signal)
    return new TextDecoder('utf-8').decode(bytes)
  }
  /**
   * Write one prepared draft to a new path, never overwriting.
   *
   * @param outputPath - Destination as the caller supplied it.
   * @param text - The prepared L5X document.
   * @param exec - Calling context: cancellation and workspace root.
   * @returns The resolved destination.
   */
  async writeNew(outputPath: string, text: string, exec?: ExecContext): Promise<string> {
    if (!/\.l5x$/iu.test(outputPath)) {
      throw new L5xError('OUTPUT_EXTENSION', 'The draft must be written to an .L5X file.', 'Pass output_path ending in .L5X.')
    }
    const target = await this.fs.resolve(outputPath, {
      ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
      ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
    })
    const info = await this.fs.stat(target, exec?.signal)
    if (info !== undefined) {
      throw new L5xError(
        'OUTPUT_EXISTS',
        `A file already exists at ${outputPath}.`,
        'Pass a new output_path; this tool never overwrites an existing file.',
      )
    }
    if (this.fs.writeText === undefined) {
      throw new L5xError(
        'OUTPUT_UNAVAILABLE',
        'The filesystem provider in this profile cannot write files.',
        'Use a profile whose filesystem provider allows writes, or copy the draft text into Studio manually.',
      )
    }
    await this.fs.writeText(target, text, { kind: 'createIfAbsent' }, exec?.signal, this.policyFor(exec)).catch((error: unknown) => {
      throw new L5xError(
        'WRITE_DENIED',
        `The filesystem provider refused to write ${target.displayPath}: ${error instanceof Error ? error.message : String(error)}`,
        'Choose a path the provider allows (for example one inside its writable workspace) or grant write access to this folder; nothing was written.',
      )
    })
    return target.displayPath
  }

  /** The handle set for one calling chat. */
  private projectsOf(exec?: ExecContext): Map<string, ProjectSnapshot> {
    const chat = exec?.chat
    if (chat === undefined) return this.detached
    const existing = this.chats.get(chat)
    if (existing !== undefined) return existing
    const created = new Map<string, ProjectSnapshot>()
    this.chats.set(chat, created)
    return created
  }

  /** The single open project in one chat, or the failure that explains how to choose one. */
  private single(ids: readonly string[], projects: Map<string, ProjectSnapshot>): ProjectSnapshot {
    const only = ids[0]
    if (only === undefined) {
      throw new L5xError(
        'NO_PROJECT',
        'No project is open in this chat.',
        'Open an export with l5x_open_project when the task is about an existing project; for chat-only ladder composition with no file, call l5x_compose_logic and paste its paste_text.',
      )
    }
    if (ids.length > 1) {
      throw new L5xError(
        'AMBIGUOUS_PROJECT',
        `${ids.length} projects are open in this chat, so project_id is required.`,
        `Pass one of this chat's open project ids: ${ids.join(', ')}.`,
        ids,
      )
    }
    return projects.get(only) as ProjectSnapshot
  }

  /** Resolve, check and read one path through the filesystem provider. */
  private async readBytes(requestedPath: string, exec?: ExecContext): Promise<{ bytes: Uint8Array; target: FsTarget; displayPath: string }> {
    if (requestedPath.trim() === '') {
      throw new L5xError(
        'INVALID_ARGUMENT',
        'path is required.',
        'Pass the L5X file path, for example "C:/Projects/Line/Line.L5X".',
      )
    }
    const target = await this.fs.resolve(requestedPath, {
      ...(exec?.cwd === undefined ? {} : { cwd: exec.cwd }),
      ...(exec?.signal === undefined ? {} : { signal: exec.signal }),
    })
    const info = await this.fs.stat(target, exec?.signal)
    if (info === undefined) {
      throw new L5xError(
        'FILE_NOT_FOUND',
        `No file exists at ${requestedPath}.`,
        'Check the path. Use an absolute path or a path inside this workspace, and the .L5X extension.',
      )
    }
    if (info.type !== 'file') {
      throw new L5xError(
        'INVALID_PATH',
        `${requestedPath} is not a file.`,
        'Pass the path of one .L5X export, not a directory.',
      )
    }
    return { bytes: await this.fs.readBytes(target, exec?.signal, this.maxFileBytes), target, displayPath: target.displayPath }
  }
}

/** Read one attribute from the export root element. */
function attribute(xml: string, name: string): string {
  const root = /<RSLogix5000Content\b([^>]*)>/u.exec(xml)?.[1] ?? ''
  return new RegExp(`\\b${name}=["']([^"']*)["']`, 'u').exec(root)?.[1] ?? ''
}

/** Revisions the parser has been exercised against; anything else is still read, but flagged. */
const OBSERVED_REVISIONS = new Set([19, 33, 34, 36, 37])

/** Whether a path sits in the folder the ladder preview writes. */
function isPreviewPath(path: string): boolean {
  return /(^|[\\/])\.l5x-preview([\\/]|$)/iu.test(path)
}

/** Whether a revision is in the observed test matrix. */
function verificationOf(major: number): 'observed_parse' | 'untested_revision' {
  return OBSERVED_REVISIONS.has(major) ? 'observed_parse' : 'untested_revision'
}

/** Feature analysis level for one export. */
function featureLevels(xml: string): Readonly<Record<string, FeatureLevel>> {
  return {
    ladder: 'analyzed',
    structuredText: 'analyzed',
    functionBlock: xml.includes('<FBDContent') ? 'partial' : 'not_present',
    sequentialFunctionChart: xml.includes('<SFCContent') ? 'partial' : 'not_present',
    alarms: /<Alarm\b|<TagBasedAlarm\b/u.test(xml) ? 'partial' : 'not_present',
    protectedContent: /<EncodedData\b|Encrypted="true"|SourceProtected="true"/u.test(xml) ? 'unsupported' : 'not_present',
  }
}

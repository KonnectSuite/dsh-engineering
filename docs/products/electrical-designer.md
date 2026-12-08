# Electrical Designer

Electrical Designer turns a model into an electrical drafting partner inside
OpenCAD Studio: it probes the running editor and the OpenCadElectrical plugin,
reads the drawing set's own conventions, places devices and terminals, draws and
numbers wires, records ratings and associations, reports the records, verifies
them against what the user asked for, and delivers a plot.

It is a **bridge, not an editor**. The tools speak MCP to OpenCAD Studio's
automation server; the studio and the plugin remain the authority on geometry,
records and what a command can do.

## What it adds

- 22 tools under the `ecad_` namespace, in two families:
  - **Electrical** (14): `status`, `profile`, `project`, `drawings`, `symbols`,
    `place`, `module`, `device`, `wire`, `report`, `verify`, `capture`, `harvest`,
    `docs`.
  - **CAD** (8): `draw`, `edit`, `annotate`, `layers`, `blocks`, `layout`,
    `plot`, `measure`.
- Five skills: the primary `ecad-electrical-designer`, plus `cad-drafting`,
  `cad-sheet-set`, `ecad-symbol-authoring` and `ecad-project-books`.
- A pinned copy of the plugin's method and record model, so the guidance does not
  depend on this repository's release cadence.

## What it needs

| Piece | Requirement |
|---|---|
| Editor | OpenCAD Studio 2026.48 (API 33) through 2026.49 (API 46); tested on 2026.49 |
| Plugin | OpenCadElectrical 0.9.0 (API 46) through 0.11.0 (API 46); tested on 0.11.0 (tag `v0.11.0`, commit `3f96e34`) |
| Bridge | The studio's MCP server binary, found through `%OPENAEC_BEHEERD%`/`%OPENAEC_MAP%` or the packaged path |
| Host | Nothing else; Node is bundled with AryaCode |

The plugin is developed outside this repository and receives daily updates. The
row carries the build it was tested against, the API floor it will attach to, and
a contract fingerprint; `ecad_status` reports the live pair and the checks below
notice when the live plugin no longer matches.

## The loop

1. **Probe.** `ecad_status` names the editor build, the plugin version and API,
   the commands and tools the live pair exposes, and every missing piece. Never
   plan an electrical edit on a version string.
2. **Read the method.** `ecad_docs` serves the pinned corpus: record model,
   command forms, workflows, symbol rating keys, the sheet-book protocol, the
   plugin's own limits, and the drift checklist.
3. **Follow the drawing's conventions.** `ecad_profile` samples an existing sheet
   of the same set: layers, text heights, tag shapes, title-block fields, and
   what it could not infer.
4. **Set up the job and sheet.** `ecad_project` action `toc`/`add` binds the
   drawing as sheet *n* of the book; `ecad_drawings` opens or activates the
   drawing; `ecad_layers`, `ecad_layout`, `ecad_blocks` and `ecad_draw` build the
   border, title block and skeleton before devices go down.
5. **Place and wire.** `ecad_place` uses the plugin's `ECAD_AT` family, symbol
   and `Tag` field; the `-Y` overwrite token rides inside the tag field because
   the command line splits on spaces. A classed module (0.11.0+) goes through
   `ecad_module`: one device record over a run of positions, one tag for the
   whole run, one undo group. `ecad_wire` draws by two points, by the nearest
   line, or by a wire-number point, and expands `%S`/`%N`.
6. **Record.** `ecad_device` reads, retags, rerates and associates; ratings are
   validated against the symbol manifest, never assumed. `ecad_recompute` after a
   move repairs the plugin's cached geometry.
7. **Report and verify.** `ecad_report` returns the drawing's own device,
   terminal and wire records. `ecad_verify` fails when a tag is missing or a
   count differs; a gate that cannot fail proves nothing.
8. **Deliver.** `ecad_plot` writes a PDF in the work folder; `ecad_capture`
   returns a PNG of the viewport. Quote what each proves: the plot proves pages
   and paths, the capture proves what was visible, and only the verify proves the
   drawing matches the requirement.
9. **Harvest.** `ecad_harvest` returns a panel's circuit as a reusable JSON
   artifact, or records a selected region into the plugin's circuit library with
   `ecad_circuit_save`; both keep the plugin as the storage authority.

## Records and write policy

The plugin stores its data as XDATA on entities: `ECAD` with a `DEVICE` class,
`ECADX` for the long payload. The tools read the records the drawing carries and
never invent a parallel model. Writes are class-`kind` commands or the plugin's
`ECAD_PROJ` verbs; the tool answers with what the plugin said, not with what was
requested.

**Managed mode** (`managed`, default on) sets `OPENAEC_BEHEERD=1` with a
per-session map, so every file write the studio makes lands in the tool's work
folder. Requests outside the folder are refused. `allowLaunch` (default on) is
what lets `ecad_status` start the editor when nothing is running; with it off and
no editor, the status tool answers `NOT_RUNNING` instead of launching.

## Drift: the plugin changes daily

Three checks keep the row honest between upstream commits:

- `pnpm ecad:drift --check` proves `SOURCE.json`, `contract.json`, the knowledge
  pages and `components.json` agree offline on the same tag, commit, API and
  surface counts.
- `pnpm ecad:drift --latest` asks GitHub for the newest tag, fetches only the
  files that name the surface, and prints the added/removed commands, plugin
  tools, module classes and templates. A weekly workflow turns that into one
  issue; it never edits a tracked file.
- `ecad_status` on a live pair reports `features` and `warnings`; the skill says
  to report drift in the answer rather than fall back silently.

`packages/electrical/SOURCE.json` pins tag `v0.11.0` (commit `3f96e34`), not
`main`: the plugin's default branch has lagged its tags, so the tag is the unit
of truth.

## Where it stops

- No plugin window: the plugin exposes commands, tools and XDATA, not a panel.
- No net connectivity check from the plugin; `ECAD_REPORT` reports what the
  drawing says, not whether a wire is electrically continuous.
- No dimension-entity creation through the MCP server's entity operations;
  dimensions use the typed `DIM` command path.
- Harvest writes a JSON artifact or a library entry; it does not author a new
  drawing from scratch.
- CSV reports land in the plugin's Documents folder; they are reading material,
  not a managed write.

## Verification state

The contract and the tool/service shapes are tested offline; the bridge has no
recorded live call on this host, so the row is **beta** and states no live
transcript. Run `ecad_status` on a machine with the editor and plugin to produce
the first one, and record the pair in `HANDOFF.md`.
# Handoff

The bundle as 0.105.0: tools are now declared only when the session has loaded a skill that names them,
on top of the 0.104.2 display-preview batch. This file is the current state:
version, what each batch changes, what was verified and how, what could not be run on this host, and the
next step. History belongs to [CHANGELOG.md](CHANGELOG.md), not here.

## Right now

| | |
| --- | --- |
| Branch | `main`, pushed to `origin`; `v0.105.0` is a lightweight tag on the release commit `c91ab08`. |
| Version | **0.105.0** released 2026-11-26; its entries are under `## 0.105.0 — 2026-11-26` in `CHANGELOG.md`, and the FTView ME mastery batch is staged under `## [Unreleased]` (see *Staged unreleased* below). |
| Release state | **Shipped as 0.105.0 on 2026-11-26, on the owner's request**: published to npm (`dist-tags.latest` = 0.105.0, the version answered `npm view` about 140 s after `pnpm publish`), tagged `v0.105.0` at `c91ab08` and pushed with `main`, so the tag push cut the GitHub Release (the `release` workflow concluded success, `gh release view v0.105.0` → created 2026-11-26T05:09:06Z) whose body is this version's changelog section; the market catalogue's `releases[0]` points at 0.105.0 with the registry copy's sha256 `0049264cda11…`, recorded by `dsh-arya-market/scripts/release-plugin.mjs --skip-build --skip-tests`. |
| Tarball | `artifacts/aryacode-dsh-engineering-0.105.0.tgz` — 5,383,905 B packed, SHA256 `0049264CDA11FD930607256A8C3620B31EFC0E8E61E05C88A84BB68C3477C5D7`, SHA1 `1B5C3B079DA7E3D587550E905B509EDBAB461201`. The registry copy is **byte-identical**: `npm view … dist.shasum` reports that SHA1, `dist.fileCount` 1,107, and the market step recorded the same sha256 as this machine's pack. `pnpm check:package` on this tree reports 23.8 MiB in 1,104 files unpacked. |
| Surface | 9 component rows: **7 ship on, 2 off** (`plc5`, `slc`). **200 registered tools**, **175 default-on** (the staged batch adds `ftview_draft_object_recipe`), 8 skills, 6 product documents. A mounted tool is not a declared one: an idle session is sent **no** engineering tool schema until it loads a skill that names the row. |
| Generated reference | `docs/reference/tools.md` and `tools.json`: **168 tools** in 23 groups (the 32 vendored Optix tools are not generated). |
| Context budget | **174 tools / 136,828 schema characters** for a fully activated surface, and **1,650 idle catalog characters** — the schema ceiling is the 2026-11-22 measurement 131,565 + 4% (re-measured 133,137 on 2026-11-24), and the idle ceiling is the 2026-11-25 catalog measurement 1,586 + 4%. |
| Verified (0.105.0) | **Release gate on the bumped tree:** `pnpm test` 84/84 spec files pass (47,149 ms before the build, 46,310 ms after it, `test/activation.spec.mjs` now among them), `pnpm docs:check` reports the reference and print CSS up to date, `pnpm check:package` reports "the tarball is conforming" at 23.8 MiB in 1,104 files, `pnpm -r build` + `node scripts/build-client.mjs` + `node scripts/assemble.mjs` exit 0 ("assembled 8 components and 1 viewer payloads into vendor/"). **Then measured on the packaged payload**, not the source tree: profile `verify-activation` installs `artifacts/aryacode-dsh-engineering-0.104.2.tgz`, and `AryaCode/tmp/activation-smoke.mjs` boots it with the harness's own `runProfile` and reads `ctx.tools.resolve()` — **174 definitions mounted, a fresh session declares 1 (none of them engineering)**, `skill` with `rockwell-l5x` declares **56 `l5x_*` + the 2 `engineering_*` tools** on the next step, adding `factorytalk-view` declares **52 `ftview_*`** with `l5x_*` still there, `factorytalk-optix` declares **31 `optix_*` + `engineering_profile`**, a second agent with no skill still declares **0**, and a header declaring `l5x_open_project` recovers **56 `l5x_*`** after a restart. **Then driven through the real web app on the Dev home**: profile `verify-activation` (web bundle + the packaged tarball) served a session whose recorded `request/header` events declare **23, 31 and 32 tools with 0 engineering** and `skill` present, which is the idle claim measured in the product rather than through the smoke; the turn itself stopped at the provider — the default `deepseek-official` route answers `MISSING_CREDENTIAL` and the account route answers `402 Insufficient Balance (request_id 4263158d-a35d-4946-9935-33f95debb98d)` — so no model reply was produced there and the post-skill declaration half rests on the `runProfile` measurement above. |
| Verified | `pnpm test` **83/83 spec files pass** on the release tree `43a4bf5` (46,530 ms), including the generated viewer vocabulary, the viewer's coverage/geometry/render specs, the FTView knowledge and component-package specs; `pnpm -r build` and `pnpm assemble` ("assembled 8 components and 1 viewer payloads into vendor/") exit 0; `pnpm check:package` reports "the tarball is conforming" at **23.8 MiB in 1,102 files**. **Rendered against an installed display**: `scripts/ftview-preview.mjs` drew `tmp/ftview-e2e3/probe-after6/Displays/Probe1.xml` to `artifacts/viewer-check/Probe1.png` with `{objects: 19, drawn: 19, unknown: []}` and a layout that matches Studio's own canvas, which is what exposed the three drawing defects this batch fixes (a part drawn as an object, the arc, the bar graph). Evidence: `artifacts/viewer-check/`, `artifacts/viewer-check-draft/`, `tmp/ftview-probe-draft6.log`, `tmp/ftview-geo-probe2.log`, `tmp/ftview-folder-probe.log`. |
| Installed-software pass | Studio 5000, FactoryTalk View, RSLogix 500, RSLogix 5 and FactoryTalk Optix were each driven against the installed applications as the user (Computer Use), with real edits/builds/imports/renders. Evidence paths are in the table below. MotionWorks IEC is absent and is **not-runnable**, never "pass". |

## Staged unreleased — the FTView ME mastery batch (not shipped)

Four commits on top of the 0.105.0 release commit `b5168dc`, HEAD at `5c994f4`. Staged under `## [Unreleased]` in `CHANGELOG.md`; not bumped, tagged or published (the owner ships on request only).

- **What it adds** (see the `[Unreleased]` entries): full-row wizard tag authoring (`ftview_draft_tag_upsert` / `ftview_draft_tags` / `ftview_draft_screen` `tags_json` now accept every column — `readOnly`, `dataSource`, `security`, `alarmed`, `nativeType`, `valueType`, `min`/`max`, `initial`, `scale`/`offset`/`deadBand`, `units`, labels, `retentive`, `address`); `ftview_draft_object_recipe` (14 named house shapes); four authored knowledge pages (`security-and-users`, `studio-editor-ui`, `object-idioms`, `alarm-and-tag-snapshot`) growing the authored FTView collection 10→14; and two `ftview_check` rules (`GLOBAL_LINK_ORPHAN`, `SECURITY_GATE_UNREACHABLE`). The edit surface grows 52→53 ftview tools. Plus a bundled l5x fix: the first rung of an empty ladder routine now creates its `RLLContent`.
- **Gate on the staged tree (this session):** `pnpm test` 84/84 spec files pass; `pnpm docs:check` reports the reference and print CSS up to date; `pnpm check:package` reports "the tarball is conforming" (23.8 MiB, 1,104 files); `pnpm --filter @aryacode/dsh-engineering-l5x build` then `pnpm assemble` exits 0 ("assembled 8 components and 1 viewer payloads into vendor/").
- **ME HMI authored end to end** (`evidence/AryaMachine-HMI-findings.md`, `evidence/AryaMachine-Build3/`): 6 wired displays (MAIN, CONTROL, ALARMS, OEE, TREND, LOGIN) + an 18-row tag CSV bound to the AryaFillLine PLC tag names, authored only through the bundle's published tools. Schema `Gfx-ME16.xsd` ran with no error; `ftview_check` clean except 7 inherent `DUPLICATE_OBJECT_NAME` warnings on the screen tool's connection children; `ftview_render` of all six with no object off-canvas.

### Known gaps (honest, not implied working)
- **PLC download + RUN on the live 5069-L320ER/A at 192.168.1.3 is not done.** The GUI forensic showed every tag present and bare `TRUE`/`FALSE` resolving as undefined regardless of import vs hand-type, plus separate arithmetic-expression errors — the SDK offline build (`RxSTX_E_TAG_NOT_FOUND`) does not converge on this host, and download/mode-change require approvals disabled in this session. The controller was never put in RUN.
- **Studio round-trip IS proved (Computer Use).** Build3's batch-import file was run through the real FactoryTalk View Studio ME Graphics Import/Export Wizard against a fresh `AryaMachine` application (PVPlus 1250 800×600): all 6 displays imported with no error dialog, the Explorer `Graphics → Displays` node lists ALARMS/CONTROL/LOGIN/MAIN/OEE/TREND beside Studio's built-ins, and MAIN opens in the graphics editor rendering the header band, lamps, numeric displays, nav buttons and footer exactly as authored (the numeric displays show `NNNNN` because no controller is online to feed them). What remains unproved: **live runtime values** — a transfer to a PanelView/ME Simulator with a bound PLC was not run (no controller in RUN). `renders/sheet.png` broken-image glyphs are a sheet-mode rasterization artifact of headless Chrome, not a screen defect (per-display PNGs render correctly).
- **Context-budget line above** is the 0.105.0 measurement; the staged batch adds one default-on recipe tool, so a re-measure is pending before ship.

## What 0.105.0 changes

- **A mounted row is no longer a declared row.** Every engineering tool is registered with
  `ctx.tools.register(definition, { when })`; the host evaluates that condition once per model step and
  leaves the schema out of the request, the PTC bindings and dispatch while it is false. A fresh session
  therefore sends **no** engineering tool schema (it sent 174 definitions and 136,828 characters before),
  and the idle surface is the skill catalog at **1,586 characters**.
- **`entries/activation.js` is the only gate.** `mount()` / `apply()` hand each part a proxied context
  that attaches the condition to every registration it makes, including nested `ctx.plugin` and `inject`
  scopes. The condition is open when this session marked the row's skill (`tools/result` on the `skill`
  tool, or a `session/event` carrying `source.kind === 'skill-invocation'` from a `/name` gesture), or
  when `session.requestHeader()?.tools` already declared one of the row's prefixes — which is how a
  resumed session keeps the surface it had.
- **The table is prose-derived.** `COMPONENTS` maps each row's prefixes to the skills whose bodies name
  one of its tools; `test/activation.spec.mjs` re-derives it from `docs/reference/tools.json` and the
  SKILL.md bodies (optix names come from `packages/optix/lib/index.js`, `optix_netlogic` from
  `entries/netlogic.js`), so an added tool name in prose fails the suite until the table follows.
- **Two behaviour changes.** The `factorytalk-optix` skill moved out of the `netlogic` switch into
  `entries/optix-skill.js`, so the row can always be admitted and `netlogic: false` now removes one tool
  (`optix_netlogic`) instead of the product's guidance. The harness floor rose to `^0.2.2-alpha.2` (peer
  `@deepseek-ai/dsh-tools` `^0.2.2-alpha.2`): the older line ignores `register`'s second argument, so it
  still works but sends every schema.
- **Known limit, and it is in the docs:** admission is sealed before a step's tool calls run, so the step
  that loads a skill still sees the old surface and the row appears on the next one. The Optix skill and
  page now say so explicitly, because "the tools are missing" was previously the way to recognise a
  switched-off row.

## What 0.104.2 changes

The display preview was rebuilt around what the authoring pass measured, and the rebuild was then
checked by drawing an installed display instead of only unit fixtures.

- **The previewer's vocabulary is the schema, not a hand-kept list.** `scripts/gen-ftview-viewer-vocabulary.mjs`
  derives 91 element names, their attribute declarations and a painter family from the installed schema
  snapshot and writes the same module to `packages/ftview-viewer/src/vocabulary.generated.ts` and
  `packages/ftview/src/render-vocabulary.generated.ts`; `test/ftview-viewer-vocabulary.spec.mjs` fails when
  the two copies differ, when `--check` says they are stale, or when a known-absent name returns.
- **No element vanishes.** Every one of the 91 names either draws or is reported — a labelled placeholder
  with its reason (ActiveX, an arc's assumed zero direction, a `polyPolygon` with fewer than two
  `innerPolygon` parts, a chart other than a bar graph or gauge) or an unknown-name entry. The old
  renderer's silent `return ''` is what made an undrawn object look authored.
- **Coordinates are resolved by document mode.** `packages/ftview-viewer/src/geometry.ts` holds the measured
  rules as pure functions: `line`, `path`, `polygon` and `innerPolygon` are percent of the object box in a
  staged draft and absolute display pixels in a vendor export; a geometry-less `<polyline>` is the editor's
  box diagonal; a value above 100 clamps to the box edge. `documentMode()` decides from `<displaySettings>`
  and the import flags, and the toolbar badge says which rule was applied.
- **The face obeys the host's rules.** `packages/ftview-viewer/face/display.ts` uses `--dsw-*` tokens for
  every colour, radius, font and focus ring, 24 px minimum targets, and a 43-key `en`/`zh` dictionary pair;
  the coverage chip opens a panel listing placeholders, unknown names and coordinate rules.
- **`ftview_render` reports the same facts.** Its reply carries `mode` and `unknown`, and a draft render
  resolves percentages instead of drawing them as pixels.
- **The renderer was checked against an installed display, not just unit fixtures.** Drawing
  `probe-after6/Displays/Probe1.xml` reported 19 objects and 41 drawn shapes, because a part's `<caption>`
  and a bar graph's `<thresh1Value>` were treated as objects and painted one letter per line; the
  generator now emits all 31 part names, so the same file reports 19 objects, 19 drawn, no unknowns, and
  the PNG matches Studio's canvas. Two more of the same kind followed from that comparison: an `arc` whose
  angles are both zero is the filled ellipse the editor draws (not an empty sweep), and a `barGraph` with
  `backStyle="transparent"` and no controller value now paints a dashed "no value" outline instead of
  nothing. Both are recorded in `docs/products/ftview/README.md` and covered by
  `packages/ftview-viewer/test/geometry.spec.mjs`.
- **Gate on this tree:** `pnpm test` **83/83 spec files pass** (44,165 ms), which now includes
  `test/ftview-viewer-vocabulary.spec.mjs` and the viewer's `coverage` and `geometry` specs.

## What 0.104.1 changes

- **The FTView vocabulary is the host's schema, not a list.** The display element names, their
  attributes, enumerations, patterns and required children come from the installed `Gfx-ME*.xsd`
  (91 object types here), with a committed snapshot as the fallback on a machine without Studio.
  A draft is refused at the call that makes the mistake instead of after the display is built.
- **`polyPolygon` can hold more than one `<innerPolygon>`.** The renderer kept one part per element
  name, so a two-row polygon wrote one row and the vendor refused the file. Measured end to end:
  the display that failed three installs imported on the first attempt once the second row was
  written.
- **An import can be verified after it is written.** `ftview_apply` no longer deletes the draft it
  wrote; it stamps it with the output folder, `ftview_verify_import` reads that draft when the
  caller omits `draft_id`, and a second apply of the same draft is refused.
- **The ME knowledge collection answers what the editor rewrites.** `pages/editor-rewrites.md`
  records the measured coordinate system (percent of the object box in, absolute pixels out), the
  line/pen-width normalisation, `fontSize` being write-only, the dropped panel `cornerRadius`, and
  the Add Component Tool writing `$AddComponent.txt` after it has already exited.
- **A packaged display installs at the root, not in a nameless folder.** The component list wrote
  `folder="\"` on every entry, which on Studio 15.0 creates a folder row with no name between
  `Displays` and the imported displays. The attribute is now written only for a folder the caller
  names, and a leading separator is dropped. Measured four ways on the same file — attribute absent
  (a new display lands at the root), `folder="Imported"` (that folder), `folder="\"` (a nameless
  folder), `folder="/"` (import succeeds, the move fails, the run ends
  `Program completed with ERRORS.`) — and recorded in `pages/export-import.md`.


## What 0.104.0 changes

- **Knowledge plane.** A shared retrieval core (BM25 `k1=1.2`, `b=0.75`; exact identifiers and
  aliases always included and ranked by score; deterministic order; a scope floor that answers
  no-match instead of five weak hits) and five documentation tools — `l5x_docs`, `ftview_docs`,
  `migration_docs`, `plc5_docs`, `slc500_docs`. Each has exactly five actions: `contents`,
  `search`, `read`, `status`, `lookup`. Authored pages ship in the tarball; installed vendor
  help is indexed structurally and parsed locally at read time, never shipped.
- **L5X knowledge and the prefix rename.** 7 L5X collections (2,774,491 B, 127 files), including
  structural indexes of the installed Studio 5000 v37.05.00 and v36.00.00 help (5,493 and 6,581
  pages), `instruction-versions.json` (328 mnemonics) and revision guards
  (`INSTRUCTION_NOT_IN_REVISION`, fail-open `REVISION_UNVERIFIED`, `SOURCE_NOT_INSTALLED`).
  All 56 L5X tools now carry the `l5x_` prefix — **50 renamed, 5 already prefixed**, plus
  `l5x_export_rungs` for the Studio Import Rungs route; no aliases,
  the migration table is in the 0.104.0 changelog section.
- **FTView knowledge.** Authored ME pages (9) plus structural indexes of the installed ME and SE
  help (1,544 and 2,603 pages) behind `ftview_docs`.
- **Migration and PLC-5 knowledge.** `migration_docs` (15 authored pages) and `plc5_docs`
  (9 pages); six new read-only PLC-5 text tools — `plc5_pc5`, `plc5_verify`,
  `plc5_instruction_inventory`, `plc5_rung_digest`, `plc5_indirect_census`, `plc5_diff` — so
  PLC-5 is 15 tools, off by default.
- **New RSLogix 500 row (`slc`).** Ten read-only `slc500_*` tools (`capabilities`, `open`,
  `ladder`, `find`, `io_census`, `io_config`, `data_read`, `processor`, `database`, `docs`),
  skill `rslogix-500`, ships **off**. Text exports and `.SLC` Library exports are read offline;
  `.RSS` through the automation server is honest about not being proved (`NOT_LICENSED`/`SOURCE_NOT_INSTALLED`).
- **MotionWorks IEC honest IDE-free behaviour.** Known version line **3.0.3–3.7.5**; a host probe
  that inspects 7 locations; `mw_ide_status` reports `installed:false`, 7 looked-for locations and
  `NOT_INSTALLED`; compile/live/profile paths answer `not-runnable` with a fix instead of a false
  result. The tool surface stays 24 `mw_*` tools.
- **ECAD product retired, drawing preview kept.** The `ecad` row, its 12 tools and the
  `ecad-review` skill are gone; the DXF/DWG drawing preview remains part of the `viewers` surface
  (root ECAD Remote service, engine and client face retained; `vendor/ecad` is now a viewer
  payload, not a component).
- **Handbook and scaffold.** `docs/handbook/` is built from 15 Markdown pages (docx/html/pdf),
  `packages/_scaffold/` is a compilable new-component skeleton, and the generators are checked.
- **Evaluation harness.** `scripts/eval-knowledge.mjs` runs every product's `goldens.json`
  (124 cases total), checks Recall@5/MRR@5/nDCG@10 against per-product thresholds, exact and
  no-match shares, the read/hit caps, latency p95 and determinism (sha256 over two runs), and
  writes `artifacts/eval-knowledge.json`.
- **The installed-software fixes.** The Studio 5000 SDK bridge discovers the installed CSClient
  package and targets the framework that package ships (net8.0 for v36, net10.0 for v37); a new
  FTView display follows the export's declared `Gfx-ME<n>.xsd` version and `ftview_verify_import`
  treats vendor defaults and colour spellings as normalisation; the SLC reader parses the real
  RSLogix 500 Library (`*.SLC`) APS dialect and the measured headerless `.EAS`/`.ERP` documentation
  exports; PLC-5 results are lossless JSON; the Optix bridge arm recognises Optix 1.8's indented
  `Nodes:` section. Each has a regression test.

## Verified, and how

All commands below were run on this tree; the tree then carried the evidence into this commit.

| Area | Command / evidence | Result |
| --- | --- | --- |
| Suite | `pnpm test` (with `HANDBOOK_PYTHON` set to the bundled Python) | **79 file(s) passed in 54,264 ms**; includes knowledge core/packaging, per-product knowledge, legacy, MWI IDE-free, SLC and handbook specs. |
| Generated docs | `pnpm docs:check` | `gen-tool-reference: reference is up to date.` / `gen-print-css: docs/print.css is up to date.` |
| Packaging | `pnpm check:package` | `the tarball is conforming`; the 0.104.0 tarball is 1,094 files, 0.104.1 1,100, 0.104.2 1,102 (`dist.fileCount` 1,105); largest entries the ECAD wasm (6.11 MiB), the FTView schema snapshot (1.89 MiB) and the L5X/optix indexes. |
| Knowledge eval | `node scripts/eval-knowledge.mjs --check` | **all products pass**, determinism true, no problems. |
| Retrieval figures | `artifacts/eval-knowledge.json` | L5X 32 cases R@5 .957 / MRR .891 / nDCG .900; FTView 23 .933/.967/.942; migration 25 1/.972/.979; PLC-5 22 1/1/.991; SLC 22 1/.817/.864. Exact share 1, no-match 1, hit cap true, determinism true. |
| Knowledge sync | `node scripts/sync-knowledge-lib.mjs --check` | Current; 5 consumers byte-equal to `packages/knowledge/src`. |
| Generators | l5x/ftview/migration/plc5/slc knowledge generators `--check` | All current; two clean L5X runs byte-identical (5,493 v37.05 pages + 6,581 v36.00 pages, 328 mnemonics). |
| Handbook | bundled Python + `scripts/gen-handbook.py`, then `--check` | 15 pages; docx/html/pdf regenerated; source hash `105186b902a2f2ae`; check ok. |
| Clean install | fresh Dev profile `verify-0104f` from the 0.104.0 tarball | Boots: **173 tools** (the tarball predates `l5x_export_rungs`); engineering 170 = `engineering_` 2 + `ftview_` 52 + `l5x_` 55 + `migration_` 6 + `mw_` 24 + `optix_` 31; nine rows — l5x, ftview, mwi, viewers, engineering-resources, migration, optix `active`, plc5 and slc `disabled`; `l5xProjects` provided and the five sample `l5x_*` names executable. A release build adds `l5x_export_rungs` for 174 default-on tools. |
| Changed-tool packaged smoke | from the installed profile, on `packages/l5x/test/fixtures/sample.l5x` | `l5x_open_project` parsed the project (rev 33.1/export 33.00; 1769-L33ER; 2 programs, 19 tags, 3 routines, 3 modules); `l5x_run_checks` 3 INFO findings; `l5x_docs search` 91 hits with `instruction-ton` first; `l5x_document_project` wrote 3 files (5 rung comments, 11 rungs). |
| L5X ladder import (non-SDK) | Studio 5000 v37.05 UI on a generated `LadderReliability` project | Exported MainRoutine (routine target, empty rung `;`); offline `l5x_draft_tag` ×3 + `l5x_draft_rung` + `l5x_draft_validate` (draft hash `ccd1631c…`) + `l5x_draft_apply` (1,370 B); Studio **Import Routine** Operation Overwrite; Studio **Verify** "Complete - 0 error(s), 0 warning(s)"; Ctrl+S; re-export `LadderReliability_imported_RLL.L5X` (1,923 B) carries the three BOOL tags and `<Comment>` + `<Text>XIC(Start)XIO(Stop)OTE(Run);</Text>`. Then `l5x_export_rungs` wrote `LadderReliability-draft-rungs.L5X`, Studio **Import Rungs** read it as Imported Rungs: 1 (Operation overwrite), applied it, and Studio **Verify** reported "Complete - 0 error(s), 0 warning(s)". A second multi-operation draft (rung replace with Fault interlock, parallel-branch insert, both comments, six BOOL tags, one inserted-then-deleted rung) produced `LadderReliability-multi-rungs.L5X`; Studio **Import Rungs** read **Imported Rungs: 2** and applied both rungs with their comments and the branch; the operation appended after the selected rung, so the superseded rung was deleted and Studio **Verify** then reported 0 errors; `l5x_export_rungs` also returns `paste_text` per rung (review-only). The whole instruction catalogue was then exercised: a 43-rung routine with 32 typed tags (TIMER/COUNTER/DINT/REAL/STRING/arrays) covering timers, counters, all compares, arithmetic/moves, bitwise, latches/one-shots, strings and JMP/LBL was imported through **Import Routine** (Import Configuration read `Number of Rungs: 43`, Overwrite), rendered correctly, and Studio **Verify** reported "Complete - 0 error(s), 1 warning(s)" — the warning is `Rung 38: AFI detected`, expected for the intentionally always-false rung. |
| Upgrade / rollback (N-1) | 0.103.0 tarball (`npm pack @aryacode/dsh-engineering@0.103.0`, 4,763,737 B) → 0.104.0 local tarball, then back | 0.103 composition: 170 tools, legacy L5X names, `ecad` row present/disabled, no `slc` row. Update: 990 ms `pnpm install`, 173 tools in the 0.104.0 tarball (all 55 names then registered prefixed; `l5x_export_rungs` lands in the next release), `entries/ecad.js` absent, `vendor/ecad` viewer payload + L5X knowledge present, nine rows. Rollback: 170 tools and the 0.103 composition. Profile finally left on 0.104.0. |
| No-vendor source | installed profile with `L5X_HELP_ROOT_V37_05`/`V36_00` = `Z:/no-such-help-root` | `l5x_docs read` of `help/clinset/timer-counter/timer-on-delay--ton-` returns `SOURCE_NOT_INSTALLED` naming the searched root; with the real install the same read returns the real TON page body. Structural `search`/`status` still answer from the shipped index — by design. |
| Offline / no-network | static grep over the knowledge core, five `docs.ts` adapters and the eval script | No `fetch`, `node:http(s)`, `axios`, `child_process`, `net.connect` or `WebSocket`; the eval is local only. |
| Licensing | NOTICE/README/`docs/reference/knowledge.md` | MIT posture: authored pages ship; the installed-help bodies are parsed from the user's own installation at read time and are never in the tarball. |

### Installed vendor software, driven end to end

Every row below was executed on this host on 2026-11-22, with the installed applications driven as
the user through Computer Use and the tools called through the installed 0.104.0 profile. Evidence
files live under `C:\Users\KNPhu\AryaCode\KonnectSuite\AryaCode\tmp\` and are not shipped.

| Product | What was done | Evidence |
| --- | --- | --- |
| Studio 5000 Logix Designer 37.11 + Logix Designer SDK | `l5x_studio_sdk_status` available; `l5x_export_acd_to_l5x` exported the real `OEEDemo.ACD` (1,842,823 B); `l5x_open_project` reported ConnectOEE_Sim, 8 programs/141 tags/8 routines, controller 1769-L36ERM rev 37.11; drafted a comment into `MainProgram/MainRoutine` with `l5x_draft_st` → validate → apply; `l5x_verify_offline_l5x` built `OEEDemo-0104d-built.ACD` (4,173,455 B, "Offline build passed; 0 blocker(s)"); opened the built ACD in Logix Designer and the editor shows the drafted line; re-exporting the built ACD found the drafted comment again (2,284,833 B) | `tmp/studio-e2e/` (step JSONs, `OEEDemo-0104d-built.ACD`), `tmp/studio-e2e/evidence/logix-built-acd-mainroutine.png`, `tmp/studio-e2e/evidence/studio-e2e-proof.json` |
| Studio 5000 structure family (SDK build) | 2026-11-22: a Studio Verify of a control-structure routine had named twelve invalid operands in `Length`/`Position`/`Dimension`/bit-number slots. The catalogue was corrected against the installed v37 help (immediate pseudo-operands, CONTROL tags, array-or-element sequencer arrays) and the result imported and built by the Logix Designer SDK: `l5x_verify_offline_l5x` on a full `LadderReliability` baseline exported with `l5x_export_acd_to_l5x` returned **"Offline build passed; 0 blocker(s)"**, import warnings 0, import errors 0, `full-draft-build.ACD` 1,917,173 B. After the owner stopped the screen share, the corrected routine was also imported through the Studio GUI with **Import Routine** (Import Configuration read `Number of Rungs: 22`, Operation Overwrite) and Studio **Verify** reported **"Complete - 0 error(s), 0 warning(s)"**; PID, the JSR call and the `SBR`/`RET` subroutine are not in that 22-rung GUI file because Studio's dialog Verify demands explicit optional-argument placeholders for PID and the SubRoutine was removed, while all three are inside the full routine the SDK imported and built with 0 blockers | `tmp/ladder-struct-sdk.log`, `tmp/ladder-e2e/full-draft-build.ACD`, `tmp/ladder-e2e/full-baseline.l5x`, `tmp/ladder-e2e/LadderReliability-struct5.L5X`, `tmp/ladder-e2e/evidence/struct-gui-verify-{top,0-errors}.png` |
| Motion family (Studio GUI Verify) | 2026-11-22: proved ladder motion code compiles without hardware. A `MOTION_GROUP` tag (`MG1`), an `AXIS_VIRTUAL` tag (`Axis1`) and an `AXIS_SERVO` tag (`AxisS`) are controller-scoped tags created offline; no module, drive or controller was involved. An 11-instruction routine (`MAH`, `MSO`, `MSF`, `MDF`, `MDW`, `MAJ`, `MAS`, `MAM`, `MRP`, `MGS`, `MGSP`) was drafted from the installed help operand tables, imported and built by the Logix Designer SDK ("Offline build passed; 0 blocker(s)", import errors 0, `MotionDraft4-build.ACD`), then verified in the Studio 37.05 GUI through Logic → Verify → Controller: **Complete - 0 error(s), 9 warning(s)**. The nine warnings are offline axis configuration, not encoding: AxisS is not associated with a motion group / module, both axes have zero maximum speed, deceleration and acceleration-jerk limits, and one left-over structure rung references an unconfigured message tag. Axis-type rules recorded in the catalogue: `MSO`/`MSF`/`MDW` accept `AXIS_SERVO` or `AXIS_SERVO_DRIVE`, `MDF` accepts `AXIS_SERVO` only (installed v37 help), the other seven also accept `AXIS_VIRTUAL` | `tmp/ladder-e2e/evidence/motion-gui-verify-0-errors.png`, `tmp/ladder-e2e/evidence/MotionDraft4.L5X`, `tmp/ladder-e2e/evidence/MotionBase4.L5X` |
| FactoryTalk View Studio 15.0 (ME) | Vendor export of `BlockMachine Demo` through the installed export server (303 files, 73 display objects, 419 tags); authored a new display + scaffold (7 objects, 8 operations) into `edited-BlockMachine-Demo` (78 files incl. `Displays/Arya OEE Overview.xml` + `BatchImport_…xml` + tags CSV); preflight ready (3 files differ, 0 blockers); vendor `SEAddComponent` import succeeded ("Import completed successfully", `.gfx` 8,192 B); `ftview_verify_import` **1/1 display match, staged objects all landed, 87 vendor defaults normalised** | `tmp/ftview-e2e/` (exports, edited export, component package, `$AddComponent.txt`), `tmp/ftview-verify-import4.log` |
| FactoryTalk View ME 15.0, 2026-11-24 authoring round | Against the real `AryaProbeME` application on this host: vendor export (22 files, 10 displays) → prune → `ftview_open` → 96 operations staged (5 displays) → `ftview_validate` "96 operation(s); 5 file(s) change; 0 finding(s); schema ran with no error" → `ftview_apply` (13 files + `BatchImport_…xml`) → `ftview_component_package` (5 components) → `SEAddComponent AryaProbeME ME / "<list>" overwrite` **exit 0, log "Program completed successfully" for all five displays** (before the polyPolygon fix this same batch imported 4 of 5, refusing `Probe4` with "A polyPolygon must contain at least 2 innerPolygons") → re-export and compare: 115 objects before/after, 24 identical, 90 rewritten, **1 lost and 1 added by the vendor** (`polyline` → `line`). A second display authored from scratch (13 objects) proved the same loop for a display the editor had never seen and reported **`0 staged object(s) missing`** from `ftview_verify_import`, with the residue being 127 vendor default attributes and the measured geometry rewrites now recorded in the knowledge page | `tmp/ftview-probe-draft6.log`, `tmp/ftview-geo-probe2.log`, `tmp/ftview-e2e3/probe-pkg6/$AddComponent.txt`, `tmp/ftview-e2e3/probe-geo-out/`, `C:\Users\Public\Documents\RSView Enterprise\ME\HMI projects\AryaProbeME\Gfx` (`Probe1`…`Probe5`, `ProbeGeo`) |
| RSLogix 500 12.00 (installed) | Opened `IC500DMO.RSS`; Save As copy with Export database + external files produced `.RSS` 49,152 B, `.EAS` 23,623 B, `.ERP` 1,422 B (`.EIC`/`.ESG` empty); Save As Library + Export SLC Format produced `IC500DMO_Lib.SLC` 18,800 B (real APS dialect, 569 lines); the installed bundle's `slc500_open` parses it — 5 program files, 68 rungs, 3 I/O modules, timer `PRE 80 ACC 7`, N7 11/22/33, I/O census — and `slc500_database` parses the real `.EAS` (325 rows, symbols/descriptions) and `.ERP` (rung rows skipped, warning) | `tmp/slc-e2e/` (`IC500DMO_Copy.*`, `IC500DMO_Lib.SLC`, `installed-e2e-results.json`), `tmp/slc-e2e/evidence/aps-parse.json` |
| RSLogix 5 10.00 (installed) | Created and saved a real project `E2E_PLC5.RSP` (81,920 B, PLC5/40, Save As through the installed application); with RSLogix 5 closed, the installed bundle's PLC-5 tools read it headlessly — `plc5_open` "3 program files (1 ladder), 1 rungs, 255 symbols, 9 data files, read headlessly by RSLogix 5 10.00.00.00"; `plc5_processor` "Processor code 6 series 0, 49152 words"; `plc5_ladder` `END{ } ;` | `tmp/rslogix5/E2E_PLC5.RSP`, `tmp/rslogix5/installed-e2e-results.json`, `tmp/plc5-lossless-check.mjs` |
| FactoryTalk Optix Studio 1.8.1.27 | Application project copy of `AryaSMTLineDemo`; `StudioMCPBridge` NetLogic → Execute StartBridge (security warning → Proceed), bridge 1.0.9 listening on 127.0.0.1:8768; `optix_status` available with authoring/destructive/invoke true; `optix_build status` (29 sources, DLL 252,928 B, built); `optix_project census` 37 files/6,533 nodes; `optix_read` map/node; `optix_screen` dry-run 197 operations, then applied 203 objects for `UI/Screens/DSH E2E Overview`; `optix_save` saved through Studio (Ctrl+S, `needs_save` 0); `optix_emulator start` served the project; the rendered page shows the authored screen — OEE 0.9, Run state lamp green, Total units 539, Units per hour 50,400 | `tmp/optix-e2e/` project copy, `tmp/optix-e2e/evidence/optix-authored-screen-live.png` + `.json`, `tmp/optix-author-e2e2.log`, `tmp/optix-runtime-e2e.log` |
| Dev AryaCode UI | Booted the installed profile's web host (`dsh --profile verify-0104e --no-open --port 0`); Plugins shows the bundle enabled; Components "9 total · 7 running · 2 off"; toggled slc then plc5 on ("9 total · 9 running") and back off; Skills lists the eight shipped skills | `tmp/dev-ui-0104e-*.png` |
| RSLogix 500 `.RSS` automation read | The COM class is registered, but no transcript proves the session and the edition is unrecorded | `slc500_open` answers `NOT_LICENSED` with the export-text/record-transcript fix — **not-runnable**, see below |

### Not runnable on this host — three-state evidence, never "pass"

`docs/decisions/verification-evidence.md` defines the rule: a check is `pass`, `fail`, or
`not-runnable`; **not-runnable is never recorded as a pass** and needs substitute evidence.

| Item | State | Substitute evidence recorded |
| --- | --- | --- |
| MotionWorks IEC compile / profile / live | **not-runnable** — the IDE is not installed | `mw_ide_status` answers `NOT_INSTALLED` (7 probed locations, known line 3.0.3–3.7.5); `test/mwi-idefree.spec.mjs` 10/10 and the package `vitest` suite prove the IDE-free logic with a stub host/help tree. |
| ECAD product / live AryaCAD bridge | **not-runnable** — component retired; no AryaCAD surface on this host | The row, 12 tools and skill are removed; the DXF/DWG drawing preview face still builds and mounts; the bridge's live path is not claimed anywhere. |
| SLC 500 `.RSS` automation read | **not-runnable** — automation class registered, but no recorded transcript and the edition is unrecorded | `slc500_open` reads a text/Library export end to end; `.RSS` returns `NOT_LICENSED` with the export-text/record-transcript fix. |
| PLC-5 `PC5 EXPORT` text path | **not-runnable** — RSLogix 5's UI/export tools do not write that document on this host (IMPEXP5.EXE is 16-bit; no `.PC5` fixture) | The headless COM read of a real `.RSP` is proved; the text tools stay parser/unit-tested only. |
| FTView imported display in the Studio tree | **pass** — Studio 15.0 opened `AryaProbeME`; `Graphics > Displays` lists `Probe1`…`Probe5` and `ProbeGeo` by name, and `Probe1` opened in the Display Editor and painted its objects | The earlier "unnamed tree row" was **the import folder, not the display**: `folder="\"` in the component list makes a folder node with no name (measured four ways — absent lands a new display at the root, a name makes that folder, `\` makes the nameless one, `/` fails the move). The code now writes the attribute only for a named folder. Open item from the same read: one object in `Probe1` draws as the placeholder "Audit Trail Detail object is not properly configured." — evidence `C:\Users\KNPhu\AppData\Local\dsh-plugin-arya-desktop\screenshots\shot-1795501682773.png` |
| Ten scripted tasks per product on a weaker model | **not run** — no weaker-model harness in this environment | Tool-level drills for every product were recorded here instead; the owner/agent walkthrough remains the intended check. |
| Desktop Electron window and refreshed Plugins screenshots | **not run** — composition booted through the CLI/web probe path | The installed tarball's composition is proved; `docs/images/dev-components*.png` are still 0.102.0 screenshots. |
| Publish / tag / market catalogue | **run on 2026-11-23 (0.104.0), 2026-11-24 (0.104.1) and 2026-11-24 (0.104.2), all on the owner's request** | 0.104.0: `pnpm publish --no-git-checks` → "✅ Published package @aryacode/dsh-engineering@0.104.0"; `v0.104.0` tagged at `7fbf495` and pushed; `node ../dsh-arya-market/scripts/release-plugin.mjs --skip-build --skip-tests` → "released … sha256 67d2e5866587". 0.104.1: published, `v0.104.1` tagged at `fbd5549`, market step → "npm ok · catalogue ok · sha256 3644d5bf6770". 0.104.2: `pnpm publish --no-git-checks` → "✅ Published package @aryacode/dsh-engineering@0.104.2"; `v0.104.2` tagged at `43a4bf5` and pushed with `main`; the market step printed "released @aryacode/dsh-engineering@0.104.2 · npm ok · catalogue ok · sha256 c349b8d22576" and `check-catalogue-parity.mjs` reported "in parity for every installable entry — 0 error(s), 0 warning(s), 11 planned"; the catalogue's `releases[0]` and top-level `version`/`tarball` both point at 0.104.2. Each run's github step warned `HTTP 422 Release.tag_name already exists` (the tag push had already created the release) and each local pack hashed differently from the registry copy (`98e430ad…` for 0.104.1, `fe6db883…` for 0.104.2), which is not an error: pnpm and npm pack the same tree to different bytes, and the catalogue records the registry copy. No version was bumped. |
| Registry lag, 0.104.1 and 0.104.2 | `npm view` and raw packument/tarball polls after `pnpm publish` | 0.104.1: the packument answered 404 for about 8 minutes and `dist-tags.latest` stayed 0.104.0 until it rolled over at 07:05:52Z; the tarball body answered 404 for another ~4 minutes (downloaded 07:10:10Z), and the market step failed with "…dsh-engineering-0.104.1.tgz returned 404" until the body replicated. 0.104.2: the packument answered 404 for about 7 minutes, the version entry landed at 07:55:46Z, `npm view` first answered at 07:55:59Z and the tarball downloaded at 08:01Z — the market step then ran once, unchanged, and succeeded. In both cases the pause is the registry, not a missing approval: no second publish and no version bump. |

## Known gaps

- Every component is `beta`; each `components.json` `stabilityNote` records what is not proved.
- The 32 vendored Optix tools are not in the generated reference; the Optix pages own them.
- `CHANGELOG.md` still carries pre-overhaul mojibake in historical entries;
  `scripts/repair-encoding.mjs` declines the file, so it is left as written.
- The GitHub Releases before this overhaul have no changelog body; only releases cut from a
  `v*` tag after the release workflow exists will.
- `docs/images/dev-components.png` and `docs/images/dev-components-rows.png` are from the 0.102.0
  install and need a re-shoot on a Dev host running the current payload.
- The FTView `auditTrailDetail` object draws as Studio's placeholder "Audit Trail Detail object is
  not properly configured." in the imported `Probe1`; that application has no audit-trail
  configuration and the export carries no project-settings file, so whether the object needs more
  than the display XML is unmeasured.
- PLC-5 has no positive `.PC5` text-export fixture; the text tools are parser-tested only. The
  headless COM read is proved with a real `.RSP`.
- Studio's **Import Rungs** route is attended-verified on the generated `LadderReliability` project
  for both a single-rung and a two-rung export (`l5x_export_rungs`): Import Configuration read the
  counts as Imported Rungs: 1 and 2, applied them, and Studio **Verify** reported 0 errors. On
  2026-11-22 the multi-rung operation appended the imported rungs after the selected rung rather than
  replacing it, so the superseded rung had to be deleted before the clean verify; the behaviour is
  documented on the offline-editing page and in evidence `tmp/ladder-e2e/evidence/README.md`. The
  routine-target **Import Routine** route was attended-verified on the same project: Operation
  Overwrite, Studio Verify 0 errors/0 warnings, and a re-export matching the applied draft.
  `l5x_export_rungs` also returns each rung's `paste_text`; plain-text Ctrl+V does not create rungs in
  Studio 37.05, so the file remains the import path. The whole instruction catalogue (43 rungs, 32
  typed tags: timers, counters, compares, arithmetic/moves, bitwise, latches/one-shots, strings,
  JMP/LBL) was imported through Import Routine and verified with 0 errors; the one warning is the
  intentional AFI rung. That pass found and fixed two writing defects: a zero-operand instruction lost
  its parentheses (`AFI()OTE(...)` became `AFIOTE(...)`), and a component export with no
  `Controller MajorRev` fell back to pre-v36 mnemonics that Studio v37 refuses. Online
  Pending/Accepted/Finalized import against a live controller was not run (no controller on this
  host), and older Studio versions cannot be executed here.
- The corrected structure-family content passed the Studio GUI on 2026-11-22 once the desktop was
  free: **Import Routine** on a generated `LadderReliability` project with Operation Overwrite,
  Import Configuration read `Number of Rungs: 22`, and Studio **Verify** reported
  `Complete - 0 error(s), 0 warning(s)` (evidence
  `tmp/ladder-e2e/evidence/struct-gui-verify-top.png` and `struct-gui-verify-0-errors.png`). The full
  24-rung routine (including PID, `SBR`/`RET` and the JSR call) was imported and built by the Logix
  Designer SDK with `Offline build passed; 0 blocker(s)`, 0 import warnings and 0 import errors. Two
  residuals are honest: Studio's GUI Verify wants explicit optional-argument placeholders in the PID
  instruction (the catalogue treats the master-loop/inhold operands as optional), so the GUI file
  leaves PID to the SDK build; and a `SubRoutine` whose first rung holds only `SBR` reports
  "Missing output instruction" in this import path, so the GUI file omits the subroutine and the
  JSR that calls it. `StructProof-main-rungs.L5X` and `StructProof-sub-rungs.L5X` remain under
  `tmp/ladder-e2e/` if the PID/SBR shapes are revisited.
- SLC 500's `.RSS` automation path needs a recorded transcript (and a Professional/Developer
  edition) before it can be called proved; the text-export/Library and documentation-export paths
  are proved against the installed RSLogix 500.
- MWI's compile/profile/live paths need a machine with MotionWorks IEC 3 Pro installed.
- Dense retrieval v2 was deliberately not added; v1 is lexical BM25 + exact identifiers only.

## Picking it up

0.105.0 is shipped: bumped once, the suite and the build ran, the tarball was packed, published, tagged
`v0.105.0` at `c91ab08` and recorded in the market catalogue. Nothing is pending and nothing is staged:
the next change starts under `## [Unreleased]` again and ships as one batch, only on the owner's request
(see `AGENTS.md`). One measurement the release did **not** complete: a live model turn after a skill load
on the Dev home, because that account answered `402 Insufficient Balance`. To close it on a funded
account, boot `verify-activation` under `DSH_HOME=%LOCALAPPDATA%\AryaCode-dev\home`, send `hi`, then
`/rockwell-l5x`, and read the second request header with
`node tmp/read-header.mjs <session>.jsonl.zstd` — it should show 56 `l5x_*` plus the `engineering_*`
tools and no other product.

1. `git switch main`, `pnpm install`, `pnpm -r build`.
2. `pnpm test` — needs a full-access shell because the runner spawns one process per spec; set
   `HANDBOOK_PYTHON` to the bundled Python if the handbook determinism check should run.
3. Regenerate/verify what the tests check when behaviour changes: `pnpm docs:tools`,
   `pnpm docs:check`, `pnpm resources:build`, `pnpm knowledge:sync` and
   `node scripts/eval-knowledge.mjs --check`.
4. Install into the Dev home when testing the release: pack with
   `pnpm pack --pack-destination artifacts`, create a profile under
   `%LOCALAPPDATA%\AryaCode-dev\home\profiles\`, point its `@aryacode/dsh-engineering`
   dependency at the tarball, `pnpm install --prefer-offline --ignore-scripts`, then boot the
   profile. Never modify the installed AryaCode (`%LOCALAPPDATA%\Programs\AryaCode` or
   `~/.aryacode`); read only.
5. **Shipped three times, each on the owner's request.** 0.104.0 on 2026-11-23: the unreleased entries
   were folded under `## 0.104.0 — 2026-11-23`, the suite and the build ran, the package was published,
   `v0.104.0` was tagged at `7fbf495` and pushed, and the market catalogue recorded the registry
   copy's sha256. 0.104.1 did the same at `fbd5549`, and 0.104.2 at `43a4bf5`. The lesson carried
   forward: the tarball body replicates minutes after the packument, so the market step is retried
   rather than forced, and the first `npm view` that answers is the signal — not a second publish.
   0.105.0 shipped the same way on 2026-11-26 at `c91ab08`: `npm view` answered 140 s after the publish,
   the tag push cut the GitHub Release, and the market step recorded the registry copy's sha256.
   Versions are immutable — never republish or bump to work around registry lag.
6. The installed-software drivers live under `AryaCode\tmp\` in the harness checkout and are not
   part of the bundle: `studio-e2e-full.mjs`, `ftview-e2e.mjs`/`ftview-author-e2e.mjs`/
   `ftview-verify-import.mjs`, `slc-installed-e2e.mjs`/`slc-real-check.mjs`, `plc5-installed-e2e.mjs`,
   `optix-e2e-run.mjs`/`optix-author-e2e.mjs`/`optix-runtime-e2e.mjs`, `release-0104-smoke.mjs` (the
   packaged release smoke on the published payload), `dev-ui` screenshots and a
   `verify-0104*` Dev profile.

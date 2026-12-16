# Handoff

Current state of this tree on 2026-12-16. History belongs to [CHANGELOG.md](CHANGELOG.md), not here.

## Right now

| | |
| --- | --- |
| Branch | `main`, on top of the v0.112.1 release commit `073276a`; the dependency-board + MotionWorks batch and the ECAD retirement are committed on top (unreleased, not pushed). Tag `v0.112.1` points at the release commit. |
| Version | **0.112.1 released** (2026-12-16, on origin/main; nothing published to npm). An unreleased batch — the dependency board, the MotionWorks IEC fixes and the ECAD retirement — is staged under `## [Unreleased]`. |
| Release state | **GitHub tag, no npm publish.** `pnpm release <x.y.z>` is the release path; the central market card is frozen at 0.109.0 and is not updated for a git tag. |
| Unreleased work | The dependency board + MotionWorks IEC fixes batch and the ECAD retirement (below), staged under `## [Unreleased]`; not released, no tag. |
| Surface | **208 declared tools** (l5x 60, ftview 53, mwi 24, optix 35, migration 8, plc5 15, slc 10, engineering-resources 3), **183 default-on** — `engineering_dependencies` added, the Electrical Designer (electrical 22) retired. 9 rows. |
| Generated reference | `docs/reference/tools.md` + `tools.json`: **173 tools** in 22 groups (the 32 vendored Optix tools are not generated). |
| Context budget | `defaultOnTools` **183** (the ECAD retirement removed 22 default-on tools); `defaultOnSchemaCharacters` ceiling **173,544** (a valid upper bound after the removal; dated measurements in `components.json`). |
| Skill budget | `packages/l5x/SKILL.md` **15,933 / 16,000**; `packages/ftview/SKILL.md` **10,357 / 10,400** (raised 2026-12-16; measured count noted in `components.json`). |
| Starters | `optix_template` offers **two** starters, `arya-optix-ipc` and `arya-optix-panel`, both blank. The branded `arya-optix-app` starter was retired in 0.106.0. |
| Optix toolchain on this host | ftx-mcp **1.0.9** installed at `C:\Users\KNPhu\ftx-mcp` (venv + two scheduled tasks with no triggers), service on `:8765`/`:8766`, CDP Chrome on `:9222`, bridge on `:8768`. The AryaAI-managed 1.0.7 install was removed. The plugin starts the service on the first bridge call. |

## Staged batch (unreleased): dependency board + MotionWorks IEC fixes

Prepared 2026-12-16 from the Carpenter Co EPS session (7b708db6, 2026-12): a plant network with pycomm3
and PyMuPDF absent and pip blocked, the live L5X tools never loaded so the model hand-rolled CIP reads,
and a MotionWorks workspace that resolved to the server's profile directory. The batch is three things,
all implemented and green on this host:

- **The dependency board** — `engineering_dependencies` (tool + token-gated route + the
  `#engineering-resources` settings panel) reports every product the bundle can drive and installs the
  pieces the bundle can.
- **MotionWorks IEC fixes** — an unresolvable workspace now refuses with the instruction instead of
  scanning the profile directory; the probe reads the found executable's file version so
  `installed_versions` is not empty on a host that has MotionWorks; `mw_search`/`mw_references` sanitise
  match text so a lone surrogate or control byte cannot break the result; `mw_help` lists the installed
  help catalog instead of dead-ending.
- **Skills** — the `rockwell-l5x` frontmatter names the live EtherNet/IP reads (the discovery gap); the
  `motionworks-iec` body carries the workspace refusal and the help catalog. The `engineering-standards`
  skill was left alone on purpose: the board is a setup tool, and that skill's rule is to work from the
  brief rather than inventory the machine.

**Deviation from the plan, recorded.** The plan said the board would ride a new `dependencies` row.
During wiring that proved wrong: `plugins.row.config` is keyed `<package>#<row id>` and the owner
dispatches only for declared patch rows, and `entries/activation.js` COMPONENTS prefixes are exclusive
(`engineering_` is owned by engineering-resources; `test/components.spec.mjs` fails an ambiguous
prefix). So the board and the tool live on the **existing** `engineering-resources` row and component.
Benefits: no new row, namespace, COMPONENTS entry or patch change; the row's activation gate already
spans the product skills; the face key is `@aryacode/dsh-engineering#engineering-resources`. The
manifest also dropped pycomm3 and PyMuPDF — they are not bundle dependencies, and pycomm3 was a
workaround for the L5X discovery gap the live-read tools and the frontmatter now answer.

**Also in this unreleased batch: the ECAD retirement.** The Electrical Designer component (the `ecad` row, `packages/electrical`, its 22 tools and 5 skills) is retired — row, entry, package, tests, docs and the generated tool reference removed together per the retirement checklist — while the read-only DXF/DWG drawing preview (`packages/ecad`, on the `viewers` surface) is kept. Detail in the CHANGELOG `[Unreleased]` → Removed.

**Host question for the owner (record beside the ftview `exec.cwd` item).** `exec.cwd` reaches the pwsh
and ftview tool calls but not the mwi ones — the MotionWorks tools got `undefined` and fell back to
`process.cwd()` (the profile directory). The mwi side now refuses honestly; whether the host *should*
pass `exec.cwd` to mwi is an AryaCode-side question, not this repository's.

**Candidates carried forward, not built.** Connection-image reads (MPiec drives refuse direct Logix CIP;
status reads through the master's connection images such as `TopCutter_MP2600iec:I.Data{64}`); pycomm3 /
PyMuPDF as a core dependency (a plant-network install story the board does not solve); a DriveWizard row.

**Release-evidence pickup.** Released as `v0.113.0` on 2026-12-16 (the batch was prepared under
`## [Unreleased]`). Not run before release: the Dev AryaCode end-to-end smoke (no Dev instance exists on
this host — an AryaCode-side action) and the board exercised against a full vendor stack.
`l5x_draft_tag_update`: 0.112.0's changelog, the `rockwell-l5x` skill and the `structure-tag-dialect`
page had recorded symbol/tag replacement as shipping in 0.113.0; the tool is not in this release, and
those notes are corrected here. It stays recorded for a later release.

## 0.112.0 — released 2026-12-16 from the eight-session review

Prepared 2026-12-16 from a deep review of 8 real engineering sessions on the Kim Slitter 10 workspace
(Solstice/Honeywell 624 — SLC 500 → Compact 5380 migration + HMI rework, run 2026-12-11 → 12-15 on the
installed 0.111.0). The persisted review — per-session evidence quotes, the cross-cutting clusters and
their dispositions — is
[evidence/slitter-2026-12-session-review.md](evidence/slitter-2026-12-session-review.md); the session
digests it was distilled from lived in ephemeral temp storage. Released on the owner's go as
`v0.112.0` (release commit `3673514`, tarball sha256 `ff8b3daec5ec60379909a86d4ff4e3e4372176df0c0b92cf9e8a5f3f094517c9`).
The release script itself was fixed in `c634473`: the version bump and the pack now run through pnpm —
npm is not installed on this host and never was part of this toolchain.

The batch, all implemented on `main` except the release-gated verification:

- **L5X fidelity**: uncatalogued rungs warn instead of hide (`c372bc8`); TIMER/COUNTER tags always carry
  the structure and the idioms teach buildable preset forms (`b883e0c`); live reads resolve built-in
  structure members and array elements (`4c17b1a`); the dead trend tool and its client face are retired
  (`9f58ff3`); `l5x_draft_bulk_replace` stages instruction migrations as one verified batch (`c4743b8`);
  the `structure-tag-dialect` knowledge page carries the proven preset/member dialect (`55749e9`;
  `l5x_draft_tag_update` is recorded for 0.113.0).
- **Bounded results** (`cf6c321`): poll summaries, validate diff summaries, smaller default pages — the
  47–50 KB defaults that drove ~65 compressions across the sessions.
- **Identity + IO text** (`a8eeb63`): write results name the exact file to import; `l5x_edit_io_descriptions`
  leads with its task shape.
- **FactoryTalk View**: the alarm decoder reads the narrow message-section header of near-empty databases
  (`90e6f25`); three stale ftview specs realigned (`0afeb3c`); `ftview_apps` carries database recency
  (`d3157cc`); the cross-reference resolves the SLC data-table dialect — the Slitter HMI went from
  "0 of 254" to 11 name-linked + 9 root-linked, 0 unsupported (`41d7a74`); displays that add objects route
  through delete-then-create with the steps in IMPORT.md (`e43fc5b`); writers resolve relative paths against
  the call's working directory and refuse an unresolvable one (`1ef15d7`).
- **Skills** (`c5e2940`): both bodies carry the session lessons (bounded refresh, deliverable surfacing,
  staged-edit and ftview_find rules, import hygiene, never-regex-the-L5X); compose detail the knowledge
  pages carry left the L5X body; the ftview budget rose 9500 → 10400, measured count noted.
- **Mojibake** (`174870d`): 43 single-layer misreads repaired; the CHANGELOG's historical runs stay with
  the reason recorded (item 7 below).

Verified on this host: l5x suite 50 files (4 load-sensitive probes time out under full parallelism and
pass in isolation), ftview 40 files / 354 tests + 3 skipped, root gate 93 files, components/tool-reference
21, `docs:check` and `check:package` conforming. **Not verified**: the Dev AryaCode end-to-end smoke —
no Dev AryaCode instance exists on this host (`%LOCALAPPDATA%\AryaCode-dev` is absent, and installing one
is an AryaCode-side action this repository does not own); the owner was told and explicitly accepted the
release without it — and the live-read proof, deferred while 192.168.1.10 is unreachable. Both are
recorded under "Not proved" and pick up on any host with Dev AryaCode.

## Distribution migration (2026-12-04)

The bundle installs from `github:KonnectSuite/dsh-engineering` on `main`, not from npm:

- `vendor/` and the root `lib/` are committed (24.4 MiB unpacked in 1,284 files), so the host mounts
  the payload with no build step. `packages/*/lib/` stays ignored build output.
- CI runs `pnpm assemble` and then requires `git ls-files --error-unmatch vendor` and a clean
  `git diff --exit-code -- vendor lib`, so source cannot ship an unassembled payload.
- `pnpm release <x.y.z>` (`scripts/release-git.mjs`) builds, gates, commits the payload, tags
  `vX.Y.Z`, pushes `main` and the tag, and attaches the tarball and sha256 to the GitHub Release.
  There is no npm publish and no catalogue step.
- The market card stays at 0.109.0; installs and updates use the bare GitHub spec, and an update is
  remove plus install again (the generic **Update** reads npm and refuses a git install).

Verified before this commit: `pnpm -r build`, `pnpm build:client`, `pnpm assemble`, and
`pnpm check:package` (24.4 MiB / 1,284 files, conforming).

Install proof on Dev AryaCode (2026-12-04): a fresh `ghmain-eng` profile, created from the shipped
`web` template, ran `dsh plugin --profile ghmain-eng add github:KonnectSuite/dsh-engineering`. The
profile dependency stayed the bare `github:` spec, the lockfile resolved
`https://codeload.github.com/KonnectSuite/dsh-engineering/tar.gz/dd79fbee3c1314b8d5a5705ae95c4122fd32ac78`
(`dd79fbe`, `main` at install time), and `dsh --profile ghmain-eng --dump-config` composed the nine
engineering rows. The update check was the same remove/add pair after the next
commit: it resolved
`https://codeload.github.com/KonnectSuite/dsh-engineering/tar.gz/542f0a7635ee44b10894fcc4faefe3c3b7908eab`
(`542f0a7`), so the lockfile moved `dd79fbe` → `542f0a7` with the dependency
unchanged.

## 0.109.0 - the demo applications ship as reference

`packages/optix/reference/` is generated by `scripts/gen-optix-reference.mjs` from
`FactoryTalk-Optix/SMT_Demo` and `FactoryTalk-Optix/FeaturesDemo2` (both MIT, pinned by
archive sha256 in `SOURCE.json` and re-checked by `--check`): every NetLogic class
verbatim, every subsystem YAML with `Id: g=...` stripped, and a generated census of
every screen. 229 generated pages plus the 53-page cheat sheet the package already
carried and nothing could read - **282 pages, 1,116,435 bytes**, offline.

`optix_reference` is the reader: `list` (sections and pins), `search` (symbol beats
title beats topic, and a word no page holds does not blank the answer) and `read`
(parts for long sources, `next_slug` to continue). The Optix row is **35 tools**,
the bundle **206 declared / 181 default-on**, the payload **24.4 MiB in 1,284 files**
against the 64 MiB cap.

Five corpus pages carry the judgement: `optix-demo-reference-map`,
`optix-equipment-types-and-behaviors`, `optix-recipe-controller-shape`,
`optix-alarm-banner-and-grid`, `optix-mqtt-and-simulators` (corpus now **75 pages**).

Proved on this host: `test/optix-reference.spec.mjs` (10 specs - every index row has a
page, generated pages are ASCII, no node ids, `recipe controller` ranks
`netlogic/features-recipe-controller` first, a whole page answers `next_slug`, an
unknown slug names the closest), `node scripts/gen-optix-reference.mjs --check`
(229 pages, pins match), `pnpm test` **90 files, 0 failures**, `pnpm assemble` and
`check:package` conforming.

Not proved: the tool has not been exercised through a live harness step (only through
the module API and the registration specs), and the demo pages have not been diffed
against Studio 1.8.1's own reading of the same files.
## 0.108.1 — the two defects the owner found in 0.108.0

Both came from a real session on a second machine (user `kphung`) minutes after 0.108.0 was published:

| Report | `Current` | Target |
| --- | --- | --- |
| "'i get this message attempting to install the .net sdk" — the row said **Missing** with an Install button, and the installer answered `OK: SDK 8 is already installed at C:\Users\kphung\AppData\Local\Microsoft\dotnet\dotnet.exe` | `/fail` | `/pass` |
| "the companion service is installed. the install button still shows. when i press it, it starts the service" | `/fail` | `/pass` |

- **Per-user SDK:** `dotnetSdk()` asked only the `dotnet` on `PATH`; the installer writes
  `%LOCALAPPDATA%\Microsoft\dotnet`, and a PATH change reaches only new processes. It now walks
  `dotnetCandidates()` — `DOTNET_ROOT`, `%LOCALAPPDATA%\Microsoft\dotnet`, `%ProgramFiles%\dotnet`, then
  `PATH` — returns the `executable` it found, and `checkBuild` compiles with that one.
- **Stale verdict:** the service row was served from a 60 s verdict cache, so a successful install could still
  render `not_installed` with an Install button, and pressing it started the service instead. Every action now
  re-probes (`service.state(signal, { refresh: true })`), and the panel re-renders the fresh verdict.
- **Copy:** a failed install no longer reads as an invitation to try again ("The installer finished, but this
  process still reports the need as missing. A PATH change reaches only new processes: restart AryaCode and
  press Recheck"), `install-dotnet.ps1` prints nothing about a download it will not make, and
  `install-ftx-mcp.ps1` reuses a venv already at the pinned version instead of downloading again.

Verified: `test/optix-build.spec.mjs` ("the SDK probe looks where a per-user install lands, not only on
PATH"), `test/optix-service.spec.mjs` ("a fresh report ignores the cached verdict, so an install stops
showing as missing"), `test/optix-toolchain.spec.mjs` ("a post-install recheck asks the service for a fresh
verdict, not the cached one"), and live on the Dev AryaCode host: the service row was `Stopped`, pressing
**Start** flipped it to `Ready / 1.0.9` without a manual Recheck, and the summary line became "Every
dependency is present. Nothing to install."

## 0.108.0 — every missing dependency has a button

**The three installers (`packages/optix/toolchain/`)** — 0.107.0 could only install a dependency when the machine
had `winget`, and it could never install the companion service at all. A box without App Installer (this one) got
text instructions and a row that said "no installer here can fix that" even when the service was merely stopped.
This batch ships four PowerShell scripts in the payload and routes every install through them when `winget` is
absent:

| Need | Script | What it does |
| --- | --- | --- |
| .NET 8 SDK | `install-dotnet.ps1` | Microsoft's `dotnet-install.ps1`, SDK 8 into `%LOCALAPPDATA%\Microsoft\dotnet`, user PATH appended once. |
| Tesseract OCR | `install-tesseract.ps1` | Pinned UB Mannheim `5.4.0.20240606`, SHA-256 and signer checked, silent install under `%LOCALAPPDATA%\Programs\Tesseract-OCR`. |
| Companion service | `install-ftx-mcp.ps1` | `ftx-mcp[visual]==1.0.9` from PyPI into `%LOCALAPPDATA%\ftx-mcp\.venv`, one scheduled task with no trigger, started and health-checked. |
| Companion service (removal) | `uninstall-ftx-mcp.ps1` | Refuses unless the tree carries `.arya-install.json`, then stops and unregisters the tasks and removes the tree (`-KeepState` keeps the state). |

`packages/optix/lib/toolchain.js` grew `scriptPath`/`runScript`, an `installPlan` that returns
`method: "winget" | "script" | "none"` with the caveat that belongs to that method, `uninstallable` on the service
row, an `uninstall` action on `optix_toolchain`, and a `next` line that separates **absent** from **stopped** — a
service that is installed and idle now says "press Start", never "no installer can fix that". The row's page
renders the primary button plus an Uninstall ghost button where one is offered; the tool and the page share the
same gate (`toolchainInstall`), the same single-use token and the same same-origin check.

**Proved on this host on 2026-11-30** (`winget` absent, so every path ran the scripts): `install dotnet` and
`install tesseract` both answered `ok:true` with the honest "already on this machine, nothing to do"; `uninstall
service` refused correctly because `%LOCALAPPDATA%\ftx-mcp\.arya-install.json` is missing (that tree came from
`setup.ps1`, so the plugin will not delete it); the panel rendered the new intro and the stopped-service sentence
in a running host.

**Not proved:** a first-time install that actually downloads (both needed dependencies were already present), and
the service install end to end on a machine without Python. The service uninstall was not exercised — it rightly
refused on this tree.

## 0.107.0 — what shipped

**`optix_service` and start-on-use (`packages/optix/lib/service.js`)** — the 33rd Optix tool plus a hook in
`OptixBridgeGateway.select`: every bridge call first asks whether the `ftx-mcp` task is serving, and when it is
registered and silent the plugin runs `Start-ScheduledTask` and waits for `/health` (45 s ceiling, 60 s verdict
cache, 5 min backoff after a failed start). Nothing starts at boot; `optix_status`, `optix_template` and every
file-only tool never start it; a failed start never fails the call it rode in on. `optix_status` reports
`service`, the preview chain carries a `service` link and the setup checklist a `service` step, so a silent
bridge names the service as a suspect instead of leaving it invisible. New configuration: `serviceOnUse`
(default on), `allowServiceStop` (default off), `serviceUrl`, `serviceTask`, `serviceRoot`,
`serviceStartTimeoutMs`. The task is started, never rewritten: no trigger edits, no autostart, no install.

Proved live on this host on 2026-11-30: with both tasks stopped, `optix_service status` and `optix_status`
reported `up: false, installed: true` and left `/health` down; the next bridge call (`optix_read` map)
started `ftx-mcp` and `ftx-mcp-chrome-cdp`, `/health` answered `1.0.9`, CDP answered `Chrome/158.0.8127.37`,
and the call then failed only for its real reason (`No loaded bridge for project AryaShowcase`).
`test/optix-service.spec.mjs` (12 specs) pins the contract with a fake scheduler.

**The dependency surface (`packages/optix/lib/toolchain.js`)** — "does installing the plugin install Python
and Tesseract?" now has an answer in the product, three ways: `optix_toolchain` (the 34th Optix tool) reports
Studio (required), the .NET 8 SDK, Tesseract and the companion service with state, version, what each enables
and the one fixed command that installs it; the Optix row's settings page shows the same report as a
**Toolchain** panel with Install / Start / Stop / Recheck; and `package.spec.mjs` fails if `package.json` ever
grows a lifecycle install script, so the payload cannot start installing things behind the engineer. Install
runs only `winget install --id Microsoft.DotNet.SDK.8` or `--id UB-Mannheim.TesseractOCR`, only when `winget`
exists (it does not on this bench, so the panel shows the manual step), and only when the new
`toolchainInstall` switch is on. Studio and the companion service are never installed here and say so. The
page talks to the host over `GET/POST /engineering/optix/toolchain` with a single-use token per page load, a
same-origin check and a 405 guard, so a browser cannot start an install by itself.
`test/optix-toolchain.spec.mjs` (11 specs) pins the report, the allowed commands, the refusals and the token
gate. The suite is **89 files** green, `defaultOnTools` is 180 and the declared surface 205.

Proved on this host on 2026-11-30 against the real probes and in a running host: the report answered
`ready: true` with Studio `1.8.1.27`, .NET `11.0.100`, Tesseract present and the service row `ready` at
`1.0.9` (CDP `Chrome/158.0.8127.37`), and `winget` correctly reported absent — so both install buttons show
the manual step here rather than a button that fails. The panel was then read in a live GUI (the packed
0.107.0 payload installed into a copy of the dev profile, served on `127.0.0.1:53417`): four rows, all
`Ready`, the correct `1.8.1.27` / `11.0.100` / `1.0.9` versions and the `·` separators intact — the live
installed profile was not touched. **Not proved: an install was never run**, because nothing was missing on
this bench.
## 0.106.0 — what shipped

**Studio 5000 session review (`l5x`)** — `l5x_controller_identity` (CIP identity, no project, no ACD, no
Studio), `l5x_capture_controller_snapshot` with an explicit `linx_route`, `l5x_draft_udt` and
`l5x_draft_program` behind three new change-set operations (`add_udt`, `add_program`, `schedule_program`),
proved through a real SDK import round-trip on a 5069-L320ER (`import_errors: 0`, `import_warnings: 0`), plus
the registration/abort story, the preview-document guard, LRU eviction reporting and the corrected Studio
skill. Draft family 18 → 20 tools; skill body 12,799 → 15,938.

**FactoryTalk Optix design loop (`optix`)** — six defects fixed in the shipped tools (`optix_ui theme`
`Default` styles and Button paddings, `optix_nav` `Open(NodeId)` on a NetLogic under the loader,
`EventArguments` on every written handler, `optix_save` quiesce with `settled_s`, `optix_template` retargeting
`.references` to the installed Studio, `optix_screenshot` schema). The design-loop gaps are written down with
their evidence in `docs/products/optix/README.md` and turned into a contract in
`docs/products/optix/design-loop-contract.md`; `test/optix-surface.spec.mjs` fails when a documented tool or
action leaves the tree.

**starter retirement** — the branded `arya-optix-app` starter is gone (both the packaged and vendored copies),
`optix_template` offers the two blank starters, the two remaining manifests are regenerated, and README,
`project.md`, the design contract, `SKILL.md`, `skills/screens-and-layout.md` and
`test/optix-template.spec.mjs` say so. Reason: a starter is the first thing an agent reads before it draws,
and that one was below the bar, so sessions reproduced it.

**FactoryTalk View ME mastery (`ftview`)** — full wizard-row tag upsert, `ftview_draft_object_recipe`
(14 house recipes), four authored knowledge pages, and the `GLOBAL_LINK_ORPHAN` / `SECURITY_GATE_UNREACHABLE`
checks. Edit surface 52 → 53 tools.

## Verified, and how

| What | How | Result |
| --- | --- | --- |
| Whole suite | `pnpm test` on this host | **89 files, 0 failures**, 50.9 s (0.106.0: 87 files, 54.8 s) |
| Packaging contract | `node scripts/check-package.mjs` | conforming, 23.1 MiB in 1041 files (0.106.0: 1039) |
| Payload assembly | `pnpm -r build` then `pnpm assemble` | 8 components + 1 viewer payload into `vendor/` |
| Publish | `npm publish` | `0.107.0` accepted (5.3 MB, 1044 files, shasum `3d4fcce…`); the registry answered 404 for about nine minutes, then served it |
| L5X suite | `packages/l5x/node_modules/.bin/vitest run --pool=threads` | 48 files, 605 tests pass |
| Declaration tools against the real SDK | `prepareChangeSet` + `verifyOfflineL5x` on the session's `OeeController-upload.L5X` (5069-L320ER, 37.05) | offline build passed, `import_errors: 0`, `import_warnings: 0`; re-export read back the UDT, program, schedule and rung |
| Optix surface | `node --import tsx test/optix-*.spec.mjs` (all 30) + `test/skill-engagement.spec.mjs` | all pass |
| Optix demo application | six-screen showcase built end to end through the tools on Studio 1.8.1.27, bridge ftx-mcp 1.0.9, emulator on `:8091` | nav, KPIs, station states, alarms raise/ack, recipe apply, live strip chart and diagnostics all proved on the native runtime window — see below |

## The showcase application (not shipped — evidence)

`C:\Users\KNPhu\Documents\Rockwell Automation\FactoryTalk Optix\Projects\AryaShowcase` (10 MB) is a
self-contained Optix project authored this pass: blank `arya-optix-ipc` starter, six screens (Overview,
Line, Recipe, Alarms, Trends, Diagnostics), a vendor `NavigationPanel`, one shared stylesheet, and one C#
`LineLogic` NetLogic (500 ms task) driving every value — counts, speed, temperature, OEE, uptime, scans,
alarm states with raise timestamps, and a 32-bar rolling strip chart. It is the fixture for every Optix claim
above. Its authoring scripts live outside the checkout, in
`C:\Users\KNPhu\AryaCode\KonnectSuite\optix-scratch\.tmp-ftx-review\` (scratch, uncommitted): `build.mjs`, `trend.mjs`,
`wire.mjs`, `navbind.mjs`, `polish*.mjs`, `tour3.mjs`.

## What the demo proved the tools still cannot do

1. **A `Trend` widget cannot be given a data source.** A `TrendPen` exposes only `Color`, `Enabled`,
   `Thickness` and `Title`; `Variable`, `Source`, `LinkedVariable` and `VariablePath` are all
   `unknown_property`, and binding the pen's `Value` is refused. Creating pens works through the bridge
   (`variable_type: "TrendPen"` plus `created_optional_child` for `Color`) — binding them does not. Our fork's
   `/bridge/node/set-link` would close this; upstream has no equivalent. The line is therefore drawn with 32
   runtime-driven bars.
2. **`create_object {object_type: "Screen"}` makes an instance the runtime will not render.** A screen must
   be an ObjectType whose proxy is `ScreenType`, reachable only through
   `POST /bridge/ui/widget?screen=<parent>&name=<X>&type=Screen`. Nothing in the tool surface says so, and a
   session that follows the docs builds six screens that render blank with no error.
3. **Re-creating a screen silently orphans its navigation item** — the runtime logs `Panel of Navigation
   Panel Item with index 1 not found` and the panel renders white.
4. **`bind` with `raw_path` is silently dead.** It applies 100 % with zero errors and the label keeps its
   placeholder; only `source_path` produces a live link.
5. **`wire_event` needs `event_type` + `method_path`**, while the tool text has said `event` / `method`.
6. **`optix_bridge_edit` stops at ~40 ops** and reports `state: "chunked"`; a mid-batch failure returns
   `state: "partial"` with an empty `report.errors` — the cause is only in `failed_op`.
7. **The bridge reads the design model, not the running one.** Live values must be read from the runtime
   (native capture + OCR or the served page).

## Not proved — do not read these as working

- **Optix sign-in.** The overlay opens, both fields take text, `Session.ChangeUser` is implemented, but a
  `Button` inside an overlay `Rectangle` never fires its click in this bridge build and `wire_event` cannot
  re-wire it (`readback_mismatch`). No user has signed in through the UI.
- **Optix `DataGrid`.** Columns and item templates only come from Studio's drag-a-table flow; the bridge
  cannot bind one.
- **Optix `optix_save` foreground.** It answers `foreground_refused` when another window holds focus; this
  pass worked around it by giving Studio the foreground (`AttachThreadInput` + `SetForegroundWindow`) and
  calling save again, and by saving after every batch.
- **Optix screen scaling.** No responsive mode: a screen is authored at one size and the runtime window must
  match it. `docs/products/optix/design-loop-contract.md` carries this as an open item.
- **PLC download / RUN on the 5069-L320ER at 192.168.1.3** — the SDK offline build does not converge on this
  host and a download needs approvals a session cannot grant.
- **0.112.0 Dev AryaCode smoke and live-read proof.** The batch shipped unit-verified and gate-green
  with the cross-reference and alarm fixes exercised against the real Slitter files, but no changed tool
  has been exercised end to end through a Dev AryaCode mount — no Dev instance exists on this host — and
  the live-read proof is deferred while 192.168.1.10 is unreachable (2026-12-16). The owner accepted the
  release without the smoke; both pick up on a host with Dev AryaCode.

## Picking it up

1. **Market catalogue — done for 0.107.0.** `release-plugin.mjs --skip-build --skip-tests` recorded the
   registry copy's sha256 and updated the catalogue branch. For the next batch, run it once
   `npm view @aryacode/dsh-engineering@<version> version` answers. Never hand-edit
   `data/arya-plugins.json`.
2. **Fix the five bridge/tool defects above** in the bundle before the next Optix pass: the `bind` `raw_path`
   path should refuse instead of silently no-op'ing, `wire_event` should accept the documented field names (or
   the docs should change), `optix_bridge_edit` should surface `failed_op` in `report.errors`, and a screen
   should be creatable as an ObjectType without the undocumented widget route.
3. **Merge the bridge fork with upstream.** `C:\Users\KNPhu\ftx-mcp\studio-bridge\StudioMCPBridge.cs`
   (601,114 B, 1.0.9) has root-session crash guards, `created_optional_child`, design-time NetLogic and event
   guards that our fork (`packages/optix/bridge/StudioMCPBridge.cs`, 438,383 B) lacks, while our fork has
   `set-structured`, `set-link` and library import that upstream lacks. The ordered cherry-pick list is in
   `C:\Users\KNPhu\AryaCode\KonnectSuite\optix-scratch\.tmp-ftx-review\GAP-ANALYSIS.md` §0–§7.
4. **Consider shipping the showcase app** as a packaged example (`packages/optix/examples/` plus a manifest)
   — it is a better advert than any starter, and it is already proved end to end.
5. `C:\Users\KNPhu\AryaCode\KonnectSuite\optix-scratch\.tmp-ftx-review\` is scratch (probe scripts, MCP helpers, screenshots, the gap analysis). Promote what is
   worth keeping into `scripts/` or `docs/port/`, then delete the folder.
6. **The next batch is empty.** 0.112.0 shipped the eight-session review batch; stage new work under
   `## [Unreleased]` and release in one batch when the owner says ship. The first pickup item for any
   host with Dev AryaCode: the 0.112.0 end-to-end smoke (changed tools against scratch copies of the
   real Slitter files) and the live-read proof, then record both here. Versions are immutable; the
   registry lags minutes.
7. **Mojibake: the single-layer damage is repaired; the CHANGELOG's historical runs stay.** The
   2026-12-16 cleanup repaired 43 single-layer cp1252 misreads across nine files (the Optix and
   electrical skills, `AGENTS.md`, the migration engine comments, an ftview knowledge page, two test
   files) and the four damaged `components.json` strings (the mwi version range now reads
   "3.0.3 through 3.7.5"; three prose notes use the ASCII " - " default). `CHANGELOG.md` keeps its
   historical runs: the repo's own analysis (`packages/optix/skills/gaps-and-refusals.md`) shows they
   are compounded beyond the cp1252 model (the forward model matches 0 of 445 runs),
   `scripts/repair-encoding.mjs` refuses them, and rewriting them would be guesswork. The literals
   inside `repair-encoding.mjs` and the older notes above quote the damage to describe it and stay.
8. **The tag diff reads the wrong address column.** `packages/ftview/src/tag-diff.ts` compares
   `tag.raw.DevAddress`, but the wizard's tag CSV names the column `Address` — the same bug family the
   cross-reference fix (`41d7a74`) repaired on the read side; the diff silently misses address-only
   changes. One-line fix plus a spec; 0.113.0 candidate.
9. **The package suites are not part of the root gate.** `pnpm test` at the root runs 93 files but not
   the l5x/ftview package vitest suites — that gap let the ftview spec drift go unseen for months
   (fixed in `0afeb3c`) and nearly shipped a skill-surface mismatch (`data_type`, caught only by running
   the l5x suite by hand). Wire the package suites into the root gate, or run them explicitly before
   every release.
10. **Load-sensitive probes.** Two l5x Studio SDK probes, two l5x preview renders and one ftview vendor
    probe time out under full-suite parallelism (5 s caps) and pass in isolation; on a loaded machine
    run the package suites with reduced workers before believing a red.
11. **The `engineering-standards` coupling is measured, not changed** (plan item 18): loading it admits
    139 tool schemas — 133,640 characters (L5X 61,831 + FTView 51,847 + MWI 18,488 + resources 1,474).
    Narrowing it needs prose changes (the skill body names `l5x_run_checks`/`ftview_check`/`mw_compile`)
    and an `activation.spec` update — an owner decision with numbers, not a silent change.
12. **Yaskawa drive parameterization** (DriveWizard/U1000/GA800 over EtherNet/IP, `.YDWIProj` project
    files) arrived in the reviewed sessions with no reader and no row — a 0.113.0 product candidate, not
    MotionWorks IEC (`mw_*` was not involved).
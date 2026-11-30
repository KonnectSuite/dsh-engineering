# Handoff

Current state of this tree on 2026-11-30, at the **0.108.0** release. History belongs to
[CHANGELOG.md](CHANGELOG.md), not here.

## Right now

| | |
| --- | --- |
| Branch | `main`, HEAD `95a71e8` ("Release 0.108.0: installers for every Optix dependency"), tagged `v0.108.0`. |
| Version | **0.108.0**, published 2026-11-30 to npm (`@aryacode/dsh-engineering@0.108.0`, 5.3 MB / 24.3 MB unpacked / 1048 files, shasum `a6fc434ec29344a922ae54512647c77a5f4e984b`). |
| Release state | **Released, both steps.** npm serves 0.108.0 (shasum `a6fc434e`; the registry took **29 minutes** to answer after `npm publish` printed the version, against nine for 0.107.0), the `v0.108.0` tag workflow created the GitHub release, and `release-plugin.mjs --skip-build --skip-tests` recorded the catalogue entry with the registry copy's sha256 `d9ad96aa180d`. |
| Unreleased work | **The two defects the owner found in 0.108.0**, fixed and tested under `## [Unreleased]`: a per-user .NET SDK the installer wrote was invisible to a running host, and a service row could keep offering Install after its install landed. Not committed, not published. |
| Surface | **205 declared tools** (l5x 59, ftview 53, mwi 24, optix 34, migration 8, plc5 15, slc 10, engineering-resources 2), **180 default-on**. 9 rows. |
| Generated reference | `docs/reference/tools.md` + `tools.json`: **171 tools** in 23 groups (the 34 vendored Optix tools are not generated). |
| Context budget | `defaultOnTools` **180** (raised 2026-11-30 with `optix_service` and `optix_toolchain`); `defaultOnSchemaCharacters` ceiling **146,870**. |
| Skill budget | `packages/l5x/SKILL.md` body **15,938 / 16,000** characters. |
| Starters | `optix_template` offers **two** starters, `arya-optix-ipc` and `arya-optix-panel`, both blank. The branded `arya-optix-app` starter was retired in 0.106.0. |
| Optix toolchain on this host | ftx-mcp **1.0.9** installed at `C:\Users\KNPhu\ftx-mcp` (venv + two scheduled tasks with no triggers), service on `:8765`/`:8766`, CDP Chrome on `:9222`, bridge on `:8768`. The AryaAI-managed 1.0.7 install was removed. The plugin starts the service on the first bridge call. |

## Unreleased — the two defects the owner found in 0.108.0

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
6. **The next batch is empty.** 0.107.0 shipped the start-on-use service and the dependency surface; stage new
   work under `## [Unreleased]`, and release in one batch when the owner says ship: bump once, `pnpm test`,
   `pnpm -r build`, `pnpm assemble`, `pnpm publish`, tag `vX.Y.Z`, then the market step. Versions are
   immutable; the registry lags minutes.
7. **The board still carries repo-wide mojibake** — `CHANGELOG.md` has 1,242 `â€` sequences against 572 real
   em dashes, and `packages/optix/SKILL.md` has 132 affected lines including its front matter. It predates
   this work and wants its own cleanup commit.
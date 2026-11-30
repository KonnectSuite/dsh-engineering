# The design-loop contract

The Optix tree is vendored prebuilt (`packages/optix`, 0.2.1-rc.3, 32 tools), but its JavaScript and its
bridge are tracked source here: `packages/optix/lib/*.js` is what the tools run and
`packages/optix/bridge/StudioMCPBridge.cs` is compiled into every project's NetSolution. So a tool or
skill change is a change in this repository, not a vendor bump — and this page is the contract those
changes are measured against.

**Status: partly shipped (2026-11-29).** The fixes listed under *What this pass changed* are in
`packages/optix` today; the rows still marked open in *What the next release must ship* are not. Every
other page in this section describes tools that exist today; this page is the only one allowed to name
a tool that does not.

**Update 2026-11-30: the branded `arya-optix-app` starter is retired.** The engineer's verdict on it was
"bare minimum, shouldn't be used yet", and a starter an agent reads first teaches the bar it sets, so the
projects the loop measured behaved like the sample they started from. The folder and every reference to it
are gone (`CHANGELOG.md`, `### Removed`); `optix_template` now offers only `arya-optix-ipc` and
`arya-optix-panel`. Items 1-6 below stand unchanged, and item 7 ("a starter that is a product") is now open
with nothing shipped that satisfies it.

## What the 2026-11-29 session measured

One engineer, one project (`OeeAccelerator`, 1920×1080), 21 turns, 9,636 events, 00:43 → 19:48 local.
The GUI work is turns 9–18 (10:03 → 16:32) plus a 24-minute turn 21.

| Symptom | Evidence |
| --- | --- |
| The loop never started at a design | Turn 1 ran 70 minutes and produced nine documents and a 131-test C# engine, **zero screens** |
| The design tools were available and unused | `optix_ui { action: "screen" }` **0** calls, `optix_screen` **0**, `optix_nav` **0**, `optix_design_check` **0**, `optix_production_check` **0**, `optix_model` **0**; `optix_ui` 4 calls, all `languages`/`theme` |
| Screens were hand-written YAML with pixels | raw file `edit` 212, `optix_edit` 67; **zero** `ScaleLayout` in the project; KPI cards fixed at 496×96 |
| Diagnosis happened in the browser, not in the tools | `agent_browser_eval` **196** against `optix_screenshot` 2 and `optix_render_check` 3 |
| Verification was blind | `optix_render_check` answered "7 findings" with the list truncated, forcing 20+ DOM evals, CSS dumps and a token bisect to find `padding: 272px 136px` collapsing nav labels to 0×0 |
| The IDE died and nobody said so | `convert_to_type` returned "unavailable or returned invalid JSON" at 12:45; Studio's pid vanished; **229 unsaved changes lost**; the cached counter then blocked file writes (`bridge_state_unflushed`); the agent continued headless for ~4 h |
| The dirty-model gate stalls on a human | `41/42/96 bridge changes exist ... are not saved to disk` refused writes **12 times**, each cleared only by a human Ctrl+S plus `optix_status { saved: true }` |
| Login was a research project | `dialogs-and-login` says `TextBox.Text` is "a plain string" (measured false: `UserBoxPtr has no child Text`), and a two-field form cannot be typed into in preview ("typing into one box clears the other"), so what shipped is hardcoded credentials plus a blank-form engineer bypass |
| Navigation failed where a tool would have caught it | "Panel of Navigation Panel Item with index 3 not found"; `optix_nav` was considered and not called |
| The starter is below the bar | `arya-optix-app` gave three fixed-geometry screens and starter fiction; the engineer's verdict: "bare minimum, shouldn't be used yet". **Retired 2026-11-30** |

## What the next release must ship

1. **A responsive screen mode.** `optix_ui { action: "screen" }` gains
   `layout: { mode: "scale" | "grid" | "anchors", breakpoints: [1280, 1920, 2560] }`. `scale` emits a
   `ScaleLayout` root; `grid` emits percent-based slots; `anchors` emits edge-relative geometry. The
   default stays the pixel kit, so existing screens keep their measurements.
2. **A viewport proof.** `optix_render_check` takes `viewports: [1280, 1920, 2560]` and answers
   `{ viewports: [{ width, findings: [{ path, kind, box, fix }] }], diff }`, where `kind` covers
   clipped, overlapped, zero-width text, sub-11 px text and controls under the touch minimum. Findings
   are never reduced to a count: past `max_findings` the remainder is written to `report_path`.
3. **A navigation bar that refuses a dead item.** `optix_nav { action: "apply" | "reconcile" }` must
   resolve each `NavigationPanel` item's `Panel` pointer and refuse — naming the item and the path —
   when it does not, instead of leaving the runtime to answer "Panel ... index N not found";
   `verify` clicks each button and asserts the screen changed.
4. **`optix_auth`: one batch, one proof.** Provision `Security/Users` and groups
   (`InformationModel.MakeObject<FTOptix.Core.User>` plus `Session.ChangePassword`), generate the
   overlay card and the gate NetLogic from the measured pointer recipe, bind the header chip to
   `{Session}/User@BrowseName`, and `prove` it by filling both fields and asserting the signed-in state.
   The two-field form must be fillable from the preview path (see 5); the recipe loses its
   "blank form signs in" fallback.
5. **A form fill that does not clear the sibling field.** Whatever the web engine does today, the
   preview path needs one call that types into a named field and leaves the other field alone —
   otherwise login, setpoints and tag entry can never be proven, only faked.
6. **A bridge lifecycle that is legible.** `optix_status` classifies `STUDIO_DOWN` (pid gone),
   `BRIDGE_DOWN` (port closed) and `BRIDGE_STALE` (cached `needs_save` from before a crash), each with
   one recovery line; the file-channel gate probes live state rather than the cache and offers
   `optix_project { action: "recover-stale" }`; every destructive operation (`convert_to_type`, deletes,
   bulk edits) writes `<project>/.dsh-checkpoints/<timestamp>/` first; an indeterminate result answers
   `STUDIO_CRASHED` with the checkpoint path and a next step that says *tell the engineer*.
7. **A starter that is a product, not a sample.** `arya-optix-app` v2: responsive shell (ScaleLayout
   root, header band, native rail, content host, status strip), five screens (Overview, Alarms,
   Diagnostics, Shift Story, Settings), working PanelLoader navigation, sign-in with real users, a
   tokens file, no starter fiction, and `manifest.checks` the agent must run before calling it built.

## Skill rules the release must carry

The tools existed and were skipped. Prose does not survive a long session, so the release states the
order as a gate, in the main skill, before any topic page:

| Before | The call | Refuses when |
| --- | --- | --- |
| drawing a screen | `optix_ui { action: "components" }`, then `{ action: "screen" }` | the screen was built by editing `Nodes/UI/Screens.yaml` while the bridge answers |
| calling a tab reachable | `optix_nav { action: "verify" }` (and `reconcile` for a rail the starter drew) | an item's `Panel` pointer does not resolve |
| saying a screen is right | `optix_design_check`, then `optix_render_check` at more than one width | the proof covers one viewport only |
| claiming a release | `optix_ui { action: "review" }`, `optix_production_check` | the auth or responsive row of [Production](./production.md) is unproven |

Two further rules, because both failures happened: **a lost bridge stops the turn** — the agent reports
it and asks, and does not keep authoring through the file channel as if the model were known; and **a
claim needs the call that produced it** — "production ready" was claimed at 11:28 and rejected at 11:30.

The skill is 93,496 characters and has no budget in `components.json`. The release cuts it to at most
40,000 by moving per-topic depth into the playbooks it already ships, which is also when a real budget
gets recorded here.

## Acceptance, measured the same way

- First designed screen from an empty session: **≤ 15 min** (measured on this run: never during turn 1).
- Shell + five screens + working sign-in + working navigation: **≤ 90 min** (measured: ~6.5 h, sign-in
  still broken).
- `agent_browser_eval` uses for layout or colour diagnosis: **0** (measured: 196).
- Manual Studio saves between tool calls: **0** (measured: 12 write refusals).
- Silent headless continuation after a bridge loss: **0** (measured: ~4 h).
- Every "done" claim carries a check call at 1280, 1920 and 2560 px.

## Why this page is in this repository

The Optix plugin is a separate artefact and has no source checkout on the build machine used for the
session above; this bundle receives it prebuilt. That makes a vendor bump the only delivery path, and a
vendor bump needs a written contract to test against — this page, plus
`test/optix-surface.spec.mjs`, which fails if a documented tool disappears from the tree or the gate
sequence stops being documented. When the release lands, this page becomes the description of shipped
behaviour and the status line above is deleted.

## What this pass changed (2026-11-29)

Measured against a real build: a blank IPC starter (`arya-optix-ipc`, 1920×1080) turned into a six-screen
application — native alarms, a SQLite-backed data logger, a native trend, a window shell and a working
rail — driven entirely through the tools, with Studio driven by computer use for the two steps only a
human hand used to do (open the project, `StartBridge` + `Proceed`).

| Change | Where | Why it matters |
| --- | --- | --- |
| A `Default` style is created in **every** style collection, and `ButtonStyle` sets `HorizontalPaddingPercent`/`VerticalPaddingPercent` 8 | `lib/theme.js` | Without the first, one missing style blanks the whole web page (`reading 'borderThickness'`); without the second every button label paints ~128 px below its box |
| `optix_nav apply` wires to a NetLogic under the loader (`netlogic`, default `NavLogic`), writes `ObjectPointer` to `<loader>/NavLogic` and calls `Open(NodeId screenId)` with `NewPanel=<screen>` (the handler's argument is a NodeId, so the method takes one), and reports whether the node exists | `lib/nav.js`, `lib/index.js` | Aiming at the loader is the measured "button clicks into nothing" defect; a NetLogic method is the only receiver that resolves per session, and a `string` parameter dies with `UAManagedNodeId cannot be converted to System.String` |
| Every handler the bridge writes carries an `EventArguments` object of the event's args type | `bridge/StudioMCPBridge.cs` | Studio's own handlers always carry it; without it a click can be accepted and never reach the method |
| `optix_save` waits for the node tree to quiesce and reports `settled_s` | `lib/save.js` | The old report said `ok` ~8 s before Studio finished; a runtime started in that window loaded a half-written project |
| The skill states the measured traps (style defaults, padding, NodeId-as-value, DynamicLink spellings, alarm `InputValue`, logger typing, `TrendPen` being a VariableType, build order, blank-page diagnostics) | `SKILL.md`, `skills/gaps-and-refusals.md` | Each one cost an hour of wrong diagnosis; none is inferable from the API reference |
| `optix_screenshot`'s payload matches its own output schema (`window_box` declares `x`/`y`/`width`/`height`) | `lib/index.js` | Every successful capture used to fail validation, so the one tool that could show a render was unusable |
| A scaffolded project compiles on the installed Studio, not the one the starter was packaged on (`.references` retargeted, reported as `pinned`/`installed`/`rewritten`) | `lib/scaffold.js` | The IPC starter pinned 1.7.4.32 on a 1.8.1.27 machine and the first build failed with 103 `CS0246` errors before any bridge work could start |
| Studio's two hands-only steps may be done with computer use when the session has it | `SKILL.md` | The session that prompted this page spent hours waiting for a human on "open the project, right-click StartBridge" |
| The branded `arya-optix-app` starter is retired, not merely labelled | `SKILL.md`, `optix_template` | Superseded 2026-11-30: labelling it a demo still shipped it, and sessions copied it |

Still open, and unchanged by this pass: signed-in sessions proven end to end (the button that opens the form
works; the buttons inside a bridge-authored card do not fire, and the field renders 272 px tall), a form that
can be typed in preview, a design-time SQLite table, and `TrendPen` creation through the bridge (`TrendPen` is
a VariableType and `ResolveModuleTypeId` in `bridge/StudioMCPBridge.cs` skips the `FTOptix.UI` catalog outright).

**Measured 2026-11-29/30, authoring a six-screen demo from the bridge alone** (Studio 1.8.1.27, bridge 1.0.9): a `DataGrid` cannot be bound - its cells come from `DataGridItemTemplate` nodes that only Studio's drag-a-table flow creates, so `Model`+`Query`+`OrderBy` render chrome and nothing else (`FTOptix-UI/DataGrid`, help `creating-projects/database/Display-database-table-data`); the `OpenDialog` UI command points at `/Objects/Commands/UICommands`, which a scaffolded project does not contain, so the handler is wired to nothing; the shipped `LoginForm` `PanelLoaderType` renders as unlaid-out blocks when instantiated through the bridge, even with its `Users` and `Panel` set; `optix_script add` does not create the `Class: Method` child node each `[ExportMethod]` needs (`RuntimeNetLogic1/LoadPanel` in Rockwell's own sample), so a method call answers "Method 'Open' not found"; and a `ButtonStyle` written by `optix_ui theme` leaves `HorizontalPaddingPercent`/`VerticalPaddingPercent` at 50 %, which paints every button label 128 px below its box.

**Log audit of a clean six-screen run (2026-11-30, Studio 1.8.1.27, bridge 1.0.9).** After the style fixes above, one runtime start plus a visit to each of the six screens produced **0 errors and 1 warning**: `WARNING (urn:FTOptix:SQLiteStore) [code=1c] … No record limit is set on 'OeeHistory'`. That is the honest baseline for a healthy build: the licence line (demo mode) and, when the project logs to a store, the record-limit line. A `Failed to resolve the style …` warning is always a defect — it is the same class of bug that renders the page blank — and `Accent` was one that only degraded to a fallback, so no visual check would have caught it. The record limit itself is a policy choice the bridge cannot express: the runtime creates the table and its `RecordLimit` (`SQLiteStoreTable.RecordLimit`) defaults to none, so it is set in Studio on the table the logger creates.

**Measured 2026-11-30, the sign-in pass** (Studio 1.8.1.27, bridge 1.0.9, the same demo project). Every line
below cost a debugging round, and none of them is a style choice:

- A `TextBox` renders its inner `<input>` at **50 % padding** (a 540×44 box yields an input 272 px tall with
  136 px padding), whatever `Width`/`Height` say, and `InputBoxStyle` exposes no padding property to correct
  it (`valid_properties` lists only colours, fonts and radius). A compact login form therefore cannot be laid
  out through the bridge; the field eats three times its height.
- A `Button` **inside a `Rectangle`** that is itself a child of the window receives **no `MouseClickEvent`**:
  the click lands on the DOM node, the runtime log stays silent. The same button as a direct child of the
  window fires normally. So a bridge-authored dialog must put its buttons at window level, not inside the card.
- An event handler's `ObjectPointer` must be expressed with enough `../` to reach `UIRoot` and then the **full**
  path (`MainWindow/LoginOverlay/LoginCard/AuthLogic@NodeId`). One `../` too few or too many produces exactly
  one line — `Exception caught: Unable to invoke method 'OpenLogin' … unresolved target object` — and nothing
  else, which reads as "the click did nothing".
- `optix_invoke` and event dispatch reach a NetLogic method only when the method also exists as a child node
  with `Class: Method`; until then the answer is `No behaviour or observer found that handles the method`.
- `wire_event` answers `readback_mismatch` ("ObjectPointer value did not read back as written") when it tries to
  verify a NodePointer it just wrote, so re-wiring an existing handler fails even though the first wiring worked.
  Repair it by writing `ObjectPointer/DynamicLink`'s `Value` with `set_property`.
- `optix_edit` writes **Studio's** model. A running runtime keeps its own copy, so a value written through the
  bridge is invisible in the served page until the project is saved and the runtime restarted; a click handler
  that sets a variable is the only live path. This is the same "preview is not live" trap the session showed.
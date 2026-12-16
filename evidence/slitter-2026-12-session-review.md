# Eight real sessions reviewed — Solstice/Honeywell 624, Kim Slitter 10 (December 2026)

Persisted 2026-12-16 from the deep review that produced the 0.112.0 batch plan. The session digests
that grounded the review lived in ephemeral temp storage
(`%TEMP%\dsh-9WEP6I\dsh-session-review\session-*\{digest.md,signal.md,session.v4.jsonl,media\}`);
this document keeps the findings and their evidence quotes so the review outlives them.

## Scope

- **8 real engineering sessions**, all on the **Kim Slitter 10 – WORKING** workspace
  (Solstice/Honeywell 624 — SLC 500 → Compact 5380 migration + HMI rework), run
  **2026-12-11 → 12-15** on the **installed 0.111.0**, mostly on small local models
  (`unsloth-ud-iq2_xs`, `qwen4-35b-a3b-gsq-rco-iq3_xxs`, `qwen4-35b-a3b-ud-q4_k_xl`).
- Transcripts (~88 MB decoded) were normalized to digests and read end to end; every finding below
  is grounded in a session event and cross-checked against the 0.111.0 source.

## Per-session outcomes

| # | Session | Task | Outcome | Key evidence |
|---|---|---|---|---|
| S1 | `e560a414` | Handover read → SDN tag descriptions → RSNetWorx review → Yaskawa docs | Mixed | User had to say *"load the skills and tools related for this job"*; `l5x_draft_tag_description` rejected `Local:13:I` with `NAME_INVALID_CHARACTERS` (9 ops); model claimed tags didn't exist — *"they def exist"* + screenshot; one turn ended `max-tokens`; one unresponsive turn — *"hello?"* |
| S2 | `e0fbc0ba` | Implement `Safety_OK` logic (30 turns) | Partial — user rewrote it herself | 3 failed Studio imports (tag `Data type mismatch` ×3; `TON/TOF Operand 1: Invalid kind of operand`; empty rung); *"just do a move to the timer.pre"*; *"were on v37 its MOVE"*; *"done by a grade schooler"*; set-on-satisfy instead of reset; *"you missed so much"* (removed `Local:7:I.Pt12.Data` instead of branching over it); HMI cross-reference reported **"0 of 254 linked"** (tool artifact); drive-parameter turns had no tool support; *"im at a fucking lost"*; final turn aborted |
| S3 | `fb1f9853` | Yaskawa guide → per-drive Excel; OSR→ONS attempt 1 | Mixed | *"Stop giving me incorrect information. its wasting time."*; *"i dont want a MD doc. i want a ecel with a sheet per drive. none if this same of the other drive bullshit"*; OSR→ONS via ad-hoc script; user imported and saw no change: *"its still using the OSR nothing changed"* → abort; provider timeout forced a model switch; one message sent 3× (unresponsive turns) |
| S4 | `e760947c` | Fix unwinder tension PID | Partial — live diagnosis worked, code never Studio-verified | `BCLR` (SLC instruction) passed `l5x_draft_validate` → Studio import error; hand-edited tag preset wrote a float into a DINT slot → `Radix not supported`; `l5x_poll_live_tags` refused `Unwind_Tension_PID.SP/.CTL` although its own error message promises "one scalar member"; `l5x_start_plc_trend` failed (`TREND_JOBS_UNAVAILABLE`) 3×; *"Without SP … every recommendation I make is guesswork"*; live poll did prove the 5–40 % clamp window and a 1.5 s dancer runaway |
| S5 | `f49bfc2f` | OSR→ONS attempt 2; HMI mm→IN units; message flicker | Good | OSR→ONS via script + compare/run_checks — *"Good that worked. Imported fine."*; `ftview_export` with relative `output_root` landed in the **profile dir**, not the workspace; unit edits done as raw XML surgery; one turn *"that was malformed"*; flicker fix: clean draft path ~5 min; trust proof answered with SHA256 + `ftview_compare` |
| S6 | `db871c70` | Export HMI (attempt 1) | Failed | ~20 calls/90 s of disk archaeology before loading `factorytalk-view`; after the 55 ftview tools registered it still never called one and ran a **113 s** recursive search; user aborted twice |
| S7 | `90014acd` | Export HMI (attempt 2) | Succeeded | Skill → `ftview_apps` → `ftview_studio_status` → export → check → present, 0 errors; still compared `.med` timestamps by hand to pick the current app; **alarms silently absent** (`.mal` stream undecodable); *"Wheres the tags export?"* — deliverable not surfaced until asked |
| S8 | `49891058` | Commissioning marathon (51 turns, 805 calls, 36 compressions) | Mostly successful — *"Thats beautiful"*, *"Awesome beautful"* | **`l5x_edit_io_descriptions` never called**: the 26 Local I/O description edits were regex-scripted twice (`edit_l5x.py`, `reapply_edits.py`), cluttering the workspace (*"i dont like the clutter python scripts"*); 101-tag SLOT Placeholder replacement scripted (`replace_placeholders.py`) and Studio-build-verified; **Studio import refused 40 new objects** on updated displays (`'G2' element does not exist in the Display and cannot be updated`) → hand-built delete-and-recreate retry; display scans done with `pwsh`×255/`grep`×60 while `ftview_find`×0; `l5x_run_checks` returned 47 KB; *"Your over thinking this"* / *"no needed for a 10 thinkning session"* after a routine L5X re-upload; *"theres to many import folders idk which one to use"*; DriveWizard `.YDWIProj` files arrived with no reader (*"i didnt think you can read the YDWIProj files"*); live HMI runtime navigated by computer-use for the user manual (worked); final turn killed by a 503 provider circuit-open |

## Cross-cutting clusters (what 0.112.0 fixes)

- **A. Draft → Studio fidelity (highest value).** Three sessions hit import/verify errors the draft
  system should have caught: uncatalogued `BCLR` accepted by `l5x_draft_validate` (the
  `UNCATALOGUED_INSTRUCTION` check exists in `review.ts` but fires at **info** severity, so the
  model's `severity:"warning"` filter hid it); `l5x_draft_tag`-created TIMER tags rejected
  (`Data type mismatch`); TON preset operand form rejected at verify. Hand-editing L5K to work
  around gaps then caused the `Radix not supported` error (S4).
- **B. Tool discovery and routing.** The single most repeated pattern: **the right tool exists and
  the model doesn't reach it.** `l5x_edit_io_descriptions` (0.111.0's flagship, named in the skill
  only as a one-line bullet) was bypassed by regex scripts twice in S8; `ftview_find` was never used
  while `pwsh` ran 255 times for display scans (S8); S6 ignored 55 registered ftview tools and swept
  the disk; S1/S8 users had to tell the model to load skills; the model tried a nonexistent skill
  name (`rslogix-5000`).
- **C. Live-read limits.** Structure members of built-in types (PID) refused despite the documented
  promise; array elements (`F8[39]`) refused; `l5x_start_plc_trend` dead — `ctx.get('jobs')` is
  undefined in the mounted row even though the host **has** a `jobs` service.
- **D. HMI export/import gaps.** Alarm `.mal` decoder supports only stream version 16 — real apps
  fail and alarms never export (S7/S5/S2); relative `output_root` resolved to the profile dir (S5);
  `ftview_apps` carries no recency (manual `.med` archaeology in S7); `ftview_cross_reference` marks
  every `::[slc1]F9:014` address `unsupported` → "0 of 254" against a project that re-declares
  `N7`/`F9`/`B3` as real array tags (S2); **`ftview_apply`/`ftview_studio_import_prepare` emit
  `importType="update"` for every existing display, so displays whose staged edits add objects are
  refused by Studio** (S8, 40 refusals); the skill overclaims the alarm decoder matches the wizard
  "byte-for-byte".
- **E. Bulk edits and batch migrations.** OSR→ONS run twice with ad-hoc scripts (S3, S5); the
  101-tag SLOT Placeholder replacement was scripted in S8 (and worked — *"Thats beautiful"* — but
  only because the model hand-built verify). No first-class batch path exists.
- **F. Efficiency/context.** ~65 `compress` events across 8 sessions; single results of 49–50 KB
  (poll, compare, validate, `l5x_run_checks` 47 KB, pwsh/grep at the 50 KB cap); input tokens peaked
  at 173 k/message; loading `engineering-standards` admits **139 tool schemas** by design; S8's
  routine L5X re-uploads triggered full re-reviews (*"10 thinkning session"*) instead of a bounded
  refresh+delta.
- **G. Artifact sprawl & deliverable surfacing.** Throwaway Python scripts in the workspace root
  (S8 T11), import folders multiplying (*"idk which one to use"*, S8 T44), verification ACDs/backups
  accumulating until told to clean (S1); key files not presented unprompted (*"Wheres the tags
  export?"*, S7); import-file identity unclear after in-place edits (S3).
- **H. Not this plugin (record, don't fix here).** Unresponsive turns / messages sent 3× /
  `max-tokens` / malformed tool-syntax leak / provider timeouts and 503 circuit-open (harness +
  local LLM stack); the safety spec arrived **truncated** mid-sentence identically in S1 and S2
  (verify whether the harness truncates long pasted messages); model hallucinated drive facts and
  missed multi-constraint instructions; **Yaskawa drive parameterization** (DriveWizard/U1000/GA800
  over EIP, `.YDWIProj` project files) has no tool support and no row — per the owner this is *not*
  MotionWorks IEC (`mw_*`, unused in all 8 sessions); a future product candidate, not 0.112.0.

## What already worked (protect it)

The draft → apply → reopen → `l5x_run_checks` → `l5x_compare_projects` evidence loop (S5 flicker
fix, S5 OSR verification); the ftview verify chain (`ftview_check`/`compare`/`render`/
`studio_import_prepare`/`verify_import`) including re-export-and-compare after the user's own Studio
edits (S8 T21/T45); live polling as a diagnostic (clamp window, runaway, S4); renders verified by
eye (S8); `present` cards when used; plan-mode discipline and the saved plan file (S8 T42); the
user-manual flow (office skills + `ftview_render` snapshots + computer-use runtime navigation — out
of plugin scope, worked); S8's overall outcomes ("Thats beautiful", "Awesome beautful", "which is
good btw", "Alright. Project is downloaded. Thank you very much").

## Disposition — where each cluster landed

| Cluster | Items | Commits (since v0.111.0) | Status |
|---|---|---|---|
| A. Draft → Studio fidelity | 1–5 | `c372bc8` uncatalogued warning + TIMER/COUNTER presets; `b883e0c` TIMER/COUNTER structure + idioms; `55749e9` `structure-tag-dialect` knowledge page | implemented; `l5x_draft_tag_update` recorded for 0.113.0 |
| B. Discovery and routing | 12, 19–21 | `a8eeb63` `l5x_edit_io_descriptions` task shape; `c5e2940` both skills carry the session lessons | implemented |
| C. Live-read limits | 6–8 | `4c17b1a` structure members + array elements; `9f58ff3` dead trend tool retired | implemented |
| D. HMI export/import gaps | 10–16 | `90e6f25` alarm narrow header; `d3157cc` database recency; `41d7a74` SLC dialect cross-reference; `e43fc5b` delete-then-create routing; `1ef15d7` writer path resolution | implemented; Dev AryaCode reproduction pending (§5) |
| E. Bulk edits / migrations | 9 | `c4743b8` `l5x_draft_bulk_replace` (instruction mode) | implemented; symbol mode → 0.113.0, scratch-copy pattern in the skill until then |
| F. Efficiency / context | 17–18 | `cf6c321` bounded default results; coupling measured (139 tools, 133,640 schema characters) in HANDOFF | implemented; 0.113.0 decision recorded |
| G. Sprawl / surfacing | 10, 16 | `a8eeb63` identity contract; `c5e2940` present-the-deliverable rules | implemented |
| H. Not this plugin | — | recorded above | DriveWizard row proposed as a 0.113.0 candidate |
| Stale ftview specs | — | `0afeb3c` recipe tool list, composeSheet shape, sheet rasters | implemented; suite green (40 files, 355 tests) |
| Mojibake | 23 | `174870d` single-layer damage repaired; CHANGELOG historical runs kept with the reason | implemented |

Everything above is unit-verified and gate-green on `main`; the release evidence rule (changed tools
exercised end to end on **Dev AryaCode** against scratch copies of the real Slitter files, then
`pnpm release 0.112.0`) waits for the owner's go.

## Where the raw material is

- Session digests: `%TEMP%\dsh-9WEP6I\dsh-session-review\session-{e560a414,e0fbc0ba,fb1f9853,e760947c,f49bfc2f,db871c70,90014acd,49891058}\` — ephemeral; re-export from the `OneDrive - Fromm Connect\myWorkspace\Engineering Sessions` folder if the full transcripts are needed again.
- Plan of record: `PLAN-0.112.0.md` (repo root, uncommitted); this document is its persisted review half.
- Implementation record: `CHANGELOG.md` `[Unreleased]` and the commits tabulated above.
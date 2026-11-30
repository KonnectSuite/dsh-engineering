# AryaFillLine PLC — authoring state and reproducible build findings

Controller: 5069-L320ER/A rev 37.11, route AB_ETHIP-1\192.168.1.3 slot 0 (FactoryTalk
Linx). The controller is reachable (`ping` replies) and its identity matches the project
(`l5x_poll_live_tags`: product_name "5069-L320ER/A", serial 3500621377, rev 37.11), but
every declared tag reads quality `bad` / `Tag read failed` — AryaFillLine has never been
downloaded; the controller runs a different program.

## Project (evidence/AryaFillLine-final.L5X, sha256 0a53afb8…, rev 37.11 / export 37.05)
- 56 controller-scope tags, 1 program MainProgram (mainRoutine MainRoutine), 1 MainTask
  CONTINUOUS, routines: MainRoutine (RLL heartbeat + fault latches), StateMachine (ST,
  104 stmts), Simulate (ST, 54 stmts), OEE (ST, 18 stmts).
- Tags verified present and correctly typed via the Controller Tags editor and
  `l5x_get_component`: `ACK_Start` = BOOL controller-scope Read/Write; all CMD_*/ACK_*/
  Fault_*/SIM_*/Count_*/MachineState/FirstFault/Tick etc. present, Value 0.

## Reproducible Studio 5000 v37 build errors (NOT a serialization artifact)
Two error classes, reproduced independently by GUI Verify and the offline SDK build
(`RxSTX_E_TAG_NOT_FOUND` at build stage):

1. **Bare boolean literals rejected as undefined tags.** `ACK_Start := TRUE;` →
   "Error: Line N, 'TRUE': Referenced tag is undefined." Confirmed by a GUI re-typed
   statement (`Tick := TRUE;` in a fresh routine), so it is not how the L5X was serialized.
   A byte-identical vendor-format export (`vendorProbe`/`vendorShape`) showed Studio's own
   save matches the plugin's ST serialization exactly, ruling serialization out again.
2. **`MIN(...)` / `MAX(...)` call lines rejected.** "Error: Line N: Invalid expression." +
   "'+'/'-'/'*': Unexpected." — every such line is inside a `MIN`/`MAX` call
   (`MIN(SP_LineSpeed, PV_LineSpeed + RampRate)`, `MAX(0, PV_LineSpeed - RampRate)`,
   `MIN(100, 100 * FillVolume / SP_FillVolume)`). Plain arithmetic on the same tags
   (`60 * PV_LineSpeed / Pitch`) does NOT error, so the fault is localized to those calls.

Warnings (not errors): "Routine cannot be reached by the main routine" for each ST routine
that MainRoutine does not JSR, and a "Duplicate Destructive Bit Reference" when two routines
write `Tick`.

## Hypothesis (unconfirmed)
In this controller revision the ST parser appears to resolve bare `TRUE`/`FALSE` as tag
identifiers and to reject `MIN`/`MAX` as function calls. A rewrite that assigns booleans via
comparison expressions and replaces `MIN`/`MAX` with `IF` bounds should compile; not yet
built clean because the offline build path needs provenance established by exporting an ACD
to L5X in-chat (`l5x_export_acd_to_l5x` → open → draft → `l5x_verify_offline_l5x`), and the
build feedback is coarse (single build-stage exception, not a per-line list).

## Known gaps
- **Download + RUN on 192.168.1.3 is blocked this session.** Approvals are disabled, so
  `l5x_download_project`, `l5x_write_live_tag` and `l5x_change_controller_mode` (each needs
  per-call approval) are auto-rejected. Offline build/verify still works; live proof does not.
- **Compile-clean artifact not yet produced** for the reasons above.

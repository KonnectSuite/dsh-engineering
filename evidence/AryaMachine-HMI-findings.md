# AryaMachine ME HMI — Phase 4 findings

## Deliverable
`evidence/AryaMachine-Build3/` — a complete FactoryTalk View ME export authored through the
bundle's published tools only (no Studio import, no hand-edited XML).

- **6 displays**: MAIN, CONTROL, ALARMS, OEE, TREND, LOGIN (800×600 each).
- **Tag CSV**: `Tags/AryaMachine-Tags.CSV`, 18 rows, bound to the AryaFillLine PLC tag names
  (`Running`, `MachineState`, `StateName`, `Fault`, `FirstFault`, `PV_LineSpeed`, `PV_Throughput`,
  `PV_FillLevel`, `OEE_Overall`, `Count_Total`, `Count_Good`, `Count_Reject`, `Count_Bad`, etc.).
- **Login path**: LOGIN screen carries a `loginButton` + `logoutButton` (the Phase-1 XML ground truth).

## Build lineage
- Build1 (draft c7513c8a) → Build2 (draft 1978aebb, view 77cffa3c) → **Build3** (view ce4e04f0),
  71 staged operations: deleted the 11 partial ALARMS scaffold objects left by the batch-1 cap-cut,
  re-screened ALARMS/TREND/LOGIN fresh, added login/logout buttons.

## Verification (offline, what the tools prove and don't)
- `ftview_validate` / `ftview_check`: schema `Gfx-ME16.xsd` ran with **no error**; tag binding checked
  all 18 rows with **no `TAG_NOT_BOUND`**; **no `GOTO_TARGET_MISSING`** (every nav button resolves).
- The only findings are **7 `DUPLICATE_OBJECT_NAME` warnings** — the screen tool names each
  numericDisplay/indicator's connection child `Value`/`Indicator`. Warnings only, inherent to the
  published screen tool; `apply_blocked:false`.
- `ftview_render` of all 6 screens: **no object leaves the canvas or overflows its box**
  (MAIN 35, CONTROL 31, ALARMS 23, OEE 23, TREND 23, LOGIN 14 objects drawn).

## Rendering note (not a screen defect)
`renders/sheet.png` shows broken-image glyphs per panel — a **sheet-mode rasterization artifact**:
headless Chrome cannot rasterize `<image href="*.svg">` SVG-in-image references. The per-display
PNGs (`MAIN.png` etc.) render the real screens correctly; confirmed by reading `MAIN.png`.

## Studio import round-trip (proved, Computer Use against the real IDE)
The Build3 batch-import file was run through the real **FactoryTalk View Studio ME** Graphics
Import/Export Wizard (not `ftview_render`'s SVG):
- A fresh application `AryaMachine` was created (Resolution `PVPlus 1250 (800×600)`, English (United States)).
- Right-click `Graphics → Displays` → Import and Export → *Import graphic information into displays* →
  *Multiple displays batch import file* → `BatchImport.xml` (the 6 `Use=Create` displays) → Finish.
- **No error dialog fired.** The Explorer `Graphics → Displays` node now lists all 6 imported screens
  — **ALARMS, CONTROL, LOGIN, MAIN, OEE, TREND** — alongside Studio's built-in `[ALARM] [DIAGNOSTICS] [INFORMATION]`.
- **MAIN opens in the graphics editor** rendering exactly what was authored: the blue header band, the
  Running and Fault lamps, the State/First fault/Line speed/Throughput/Total/Good numeric displays, the
  four nav buttons CONTROL/OEE/ALARMS/LOGIN, and the "AryaCode · FactoryTalk View ME" footer. The numeric
  displays read `NNNNN` because no controller is online to feed them — expected in the editor, not a defect.

## Known gaps (honest)
- **Live runtime values** are not shown — neither the offline render nor the editor draws live numbers.
  Proving live values needs a runtime transfer to a PanelView or ME Simulator with the PLC in RUN, which
  requires approvals disabled in this session.
- Header title contrast was flagged ~3.92 (dark-on-blue) by the design check; acceptable on-screen,
  noted rather than silently "fixed".

## How to pick it up
Open Build3 with `ftview_open` (view ce4e04f0), re-render for review, or transfer the already-imported
Studio `AryaMachine` application to runtime (PanelView / ME Simulator) to confirm live values.

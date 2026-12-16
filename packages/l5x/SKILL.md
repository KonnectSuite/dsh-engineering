---
name: rockwell-l5x
description: Read and review Studio 5000 L5X exports: open a project, list and read components, find references, trace dependencies, resolve addresses, map bit usage, run checks, and compare exports. Also reads live tag values and controller identity over EtherNet/IP with no Studio, Linx or SDK.
whenToUse: Use when the user asks about a Studio 5000 L5X export, Logix tags, routines, UDTs, AOIs, I/O modules, references, dependency tracing, checks, comparison between exports, or reading live tags and controller identity over EtherNet/IP.
---

# Rockwell L5X engineering

A new build starts from the brief, our packaged templates and `engineering_reference` — not from what is
installed, open or on disk; the host is read only when the operator points at it, or when the work is
inside an existing project (`CRAFT-ORD-01`).

## Boundary

This surface reads and drafts. A draft writes only a new L5X file: it never overwrites the source, imports
into Studio, or touches a controller — the engineer imports it there, the normal workflow, not a fallback.
Reads, drafts and `l5x_draft_apply` need Node only: no Studio, no Logix Designer SDK, no Linx. Live reads
are read-only; controller writes need per-call human approval.

## Compose in chat without a project

- When the person asks for ladder logic — a start/stop circuit, a seal-in, a timer, an interlock,
  a scale, a totalizer, an hour meter — **compose it in the answer**: no L5X/ACD request, no
  `l5x_open_project`, no file as the deliverable.
- Use `l5x_compose_logic`: a named pattern with `arguments_json`, or NeutralText `rungs` directly. No
  project, writes nothing; it returns `paste_text` and the tag declarations the rung expects.
- **Put `paste_text` in a fenced code block** in the answer: it is Studio's own copy format. It is a
  review form: a plain Ctrl+V on the v37.05 ladder canvas edits the selected instruction or does
  nothing, so apply the change through the import routes below. List the tags to declare.
- NeutralText grammar: one rung per line ending in `;`; instructions are `MNEMONIC(operands)`;
  **parallel branches are `[path1,path2]`**, for example
  `[XIC(Start),XIC(Run)]XIO(Stop)OTE(Run);`. `l5x_compose_logic` validates syntax and catalogued
  instruction names; it cannot check tag existence/types without a project.
- **Both formats parse.** Text copied out of a Studio routine is accepted by the compose and draft
  tools, so a rung the engineer pasted can be staged as-is. `paste_text` always returns the Studio
  format; `neutral_text` beside it is the bracket form.
- A pasted rung is a complete answer on its own; open the project and use the
  `draft_*`/`l5x_compose_rung` path only when the change must land in an export.

## Backups

`<workspace>/backups/<product>/<subject>/<UTC stamp>/` holds the copy and `backup-manifest.json`
(relative path + SHA-256 per file). Studio is the `l5x` product: the copy is the `.ACD`, or the `.L5X`
when that is the source of truth. Never write to `<workspace>/_backups`.

## Start

1. `l5x_open_project` with the export path; keep `project_id`. Later calls may omit it when one project is open.
2. A read refuses a changed export with `STALE_EXPORT`; reopen before continuing.
3. `l5x_project_overview` states the export's limits first: protected routines, vendor types, safety tasks.
4. **"I updated the file."** Reopen it, `l5x_compare_projects` against the backup of the previous
   version, report the delta in a few lines, and stop; a deep review only on request.

## Find the thing

- `l5x_list_components` (program, task, tag, udt, routine, aoi, module, alarm), `l5x_get_component`, `l5x_search_logic`.
- `l5x_find_references` (read/write, scope), `l5x_trace_dependencies` (static, not runtime), `l5x_resolve_tag` (alias chain,
  member, bit, subscript), `l5x_usage_map` (bits and elements used, and free).

## Scope rules

- Program-scoped tags and routines need `scope`.
- AOI members are written `AOI_Name::Member`; `l5x_find_references` accepts that spelling.
- Vendor and product data types are readable: `l5x_get_component kind="udt"` returns them with `vendorOwned`;
  `l5x_list_components` lists them only with `include_vendor: true`.
- An unresolved symbol is refused with `UNRESOLVED_SYMBOL` plus candidate scopes. Fix the scope, do not guess.
- A controller-scope tag resolves from every program rung, including an I/O alias such as
  `DI_Gate_Fault` → `Local:1:I.Pt12.Data`; the alias target lives in the module. A `TAG_NOT_FOUND` on
  such a name means the spelling is wrong, not a missing scope.

## Checks and comparison

- `l5x_run_checks`: findings with rule, severity, site and a fix when known; filter by either. Covers unused tags, unresolved references,
  unscheduled programs, undocumented logic, latch and duplicate output, mnemonic mismatch, FBD graph, rung shape,
  and instructions the controller family cannot build. Safety rules also cover a safety instruction called from
  standard logic, a safety program in a standard task, a safety module with no network number, and a standard write to a safety tag.
- `l5x_compare_projects`: semantic diff by component; export timestamps and formatting are ignored. A controller-level
  change (processor, saved route, project serial) is reported too.

## Live reads

- `l5x_poll_live_tags`, `l5x_read_live_tags` (IPv4; scalars, members, elements) read over
  EtherNet/IP: no Studio, Linx or SDK.
- Reads are safe. Writes (`l5x_write_live_tag`, `l5x_write_controller_clock`) need allowWrites and human approval; never
  force tags or edit online. A read proves a moment, not that the controller runs this export.

## Reporting

- Every result carries `summary`, `data`, `coverage`, `next`. Read `coverage` before claiming completeness.
- State what an export cannot prove: FBD and SFC execution, dynamic indices, runtime behavior, external HMI.
- Never call a tag unused, or an output permanently zero, from missing references alone.
- Quote the program, routine and rung or line for each finding.

## Revisions

- Reading accepts revision 19+; outside the observed matrix reports `verification: unverified`.
- Reading never needs Studio. The Studio lane (`l5x_studio_sdk_status`, `l5x_verify_offline_l5x`,
  `l5x_capture_controller_snapshot`, the controller reads) is a **licensed extra**: when it reports
  unavailable, say so once and continue offline; never install a runtime to satisfy it.
- **Probe, do not guess.** Before you state whether Studio, the SDK or a controller is available, and
  before the first controller, mode, upload, download or class-3 call, call `l5x_studio_sdk_status`
  once and quote its answer. A missing `Program Files\Rockwell Automation` folder proves nothing:
  Logix Designer installs under `Program Files (x86)\Rockwell Software\Studio 5000`, and the SDK is a
  Windows service, not a folder. Never scan the disk to decide what is installed.

## Studio (licensed extra — probe it, do not assume)

- `l5x_studio_sdk_status` first: the service, the installed Studio releases, live comms, and which
  actions this session may request. `l5x_studio_capabilities` lists the bridge commands.
- `l5x_export_acd_to_l5x` writes a new full L5X from an ACD; no controller contact, 17–29 s. It is the
  provenance the build gate wants and it is importable — but the SDK keeps a controller name it has
  already opened, so a **second** import of the same name aborts with
  `XMLSrv_E_IMPORT_ABORTED_NO_CHANGES` whatever the file contains.
- `l5x_verify_offline_l5x` imports and builds; it needs revision 37+ and the matching Studio release.
  Its baseline must be an L5X this chat exported from the ACD, opened with `l5x_open_project`; a file
  from a previous session is refused before any build is spent. One build takes about 20 s. When it
  aborts, read the advice: restart the SDK service to clear a stale controller name, or hand the L5X
  to Studio. Do not retry the same file, and do not rename the controller to dodge the collision —
  the download review compares that name with the baseline's.
- A module Name with punctuation (a colon: the observed case) aborts the import as
  `XMLSrv_E_IMPORT_ABORTED_NO_CHANGES`; names carry letters, digits and underscores, and the label
  belongs in the Description. `l5x_run_checks` reports `MODULE_NAME_ILLEGAL` before the build.
- The other documented abort cause is a controller name the SDK already registered: import the same
  bytes under a new name, or restart the SDK service when a killed run left the registration behind.
  Rename a draft's controller by editing its `ProjectProperties` route, not by hand-editing the XML
  declaration.
- `l5x_build_acd_from_draft` imports one changed routine into a new ACD, builds it and exports.
- Module description and channel text: `l5x_edit_io_descriptions` — pass the ACD and this chat's
  baseline export; never hand-edit module XML.
- `l5x_studio_review_evidence` checks names and verbatim quotes before you report.
- `l5x_controller_approval_status` says whether this session can ask. If it says controller actions
  cannot be requested, **stop and ask the engineer to switch the session to a preset that asks for
  approval**: a mode change, upload or download fails under full access, and drafting offline is not
  an equivalent answer to a request to touch the controller. `l5x_go_online`,
  `l5x_read_controller_mode` and `l5x_read_live_tag` are read-only; `l5x_read_controller_mode` still
  needs an open project.

## Controller: identity, upload, download

- Read `l5x_controller_approval_status` before promising a controller action, then
  `l5x_studio_sdk_status` for the installed releases.
- **Identity before authoring.** `l5x_controller_identity` reads product name, revision, serial and
  status over EtherNet/IP with no project, ACD or approval; `l5x_discover_controllers` is a broadcast,
  so a routed or filtered PLC answers nothing there. Never author logic for a controller you have not
  read, and never take its identity from a preview or template file.
- **Routes are typed, not fabricated.** A FactoryTalk Linx route is `WORKSTATION!DRIVER\IP`. Pass the
  route the engineer named as `linx_route`, or an ACD/L5X whose saved path already names the PLC as the
  route carrier — exactly one of the two. Never copy an unrelated project and edit its CommPath to
  manufacture a route; the mismatch error now names both the saved route and the requested IP.
- **Uploads take minutes.** `l5x_capture_controller_snapshot` writes a new local ACD and needs one
  approval per call; a 5069-L320ER upload took 150 s on 2026-11-29. Say so before you start, and
  export that ACD with `l5x_export_acd_to_l5x` (17–29 s) only when you need the logic.
- `l5x_download_project` previews a download; its review refuses a baseline whose controller name or
  processor type differs, so settle identity before authoring, not after.

## Editing

- `draft_*`, one operation per call: rung, rung comment, ST, routine, tag, tag description, UDT member, UDT
  description, FBD, SFC.
- `l5x_draft_validate` prepares the draft against the project; `l5x_draft_apply` writes ONE new L5X and never overwrites.
- **Two shapes, two menus.** `l5x_draft_apply` writes a *routine export* — in Studio, right-click the
  program, Import Routine. `l5x_export_rungs` writes a *rung export* — in the Ladder Editor, Import
  Rungs. Not interchangeable: Import Rungs on a routine export answers 5078-0. `l5x_docs` carries
  the offline and online workflow pages. Drafts belong to this chat.
- **Prove the edit offline, then hand it over.** Reopen the written file, run `l5x_run_checks`
  **without a severity filter** — treat `UNCATALOGUED_INSTRUCTION` as blocking — and
  `l5x_compare_projects` the source against it: the diff must be exactly the draft's operations. That
  is the evidence, and it needs no Studio.
- Timer presets or structure member values (`.PRE`, `.MAXI`): read the `l5x_docs` page
  `structure-tag-dialect` for Studio's two representations and the proven MOVE-into-`.PRE` pattern.
- `l5x_draft_bulk_replace` migrates one instruction across a routine or program in one validated
  pass (the OSR→ONS class); symbol/member replacement has no draft tool yet — use the scratch-copy
  pattern below.
- **When the composer cannot express the change** (`FAL`/`FSC`, or a shape it refuses), edit the
  export at text level: copy the source into the backup folder, edit the **copy** with the harness
  file tools, then `l5x_open_project` + `l5x_run_checks` + `l5x_compare_projects` on it. Never edit the engineer's
  source in place; name the file to import. Never regex the L5X for a change: stage it, or edit the
  copy with targeted edits you can diff.

## Compose

- `l5x_list_instructions` lists slots and kinds; read it first. Its flags are enforced: array_tag,
  array_element, array_or_element, no_array, immediate, minimum/maximum, types (MESSAGE, alarms, PID,
  CONTROL).
- `l5x_compose_rung` builds a rung from `spec_json` or one of these patterns, whose arguments are exact:
  `start_stop_latch` start/stop/run; `fault_latch` fault/reset/latched (two rungs);
  `ton_delay` enable/timer/preset_ms; `interlock` conditions (array) and output;
  `analog_scale` source/destination/in_min/in_max/out_min/out_max;
  `totalizer` enable/rate/total; `run_hour_meter` run/timer/hours (plus preset_ms, default one hour; two rungs).
  Stage with `program`, `routine`, `mode` and `rung`.
- `l5x_compose_rung` and `l5x_compose_batch` write their rungs to `.l5x-preview/<program>-<routine>.L5X`; `present`
  that file so the reader sees the ladder and copies the whole block. `l5x_rung_preview` draws other
  rungs; `l5x_routine_diagram` draws existing logic.
- Legacy names (`XPY`, `ASN`, `ACS`, `ATN`) are `EXPT`, `ASIN`, `ACOS`, `ATAN` in v36+. `l5x_compose_rung` writes the project's spelling.
- `l5x_draft_routine` takes RLL, ST, FBD or SFC. **FBD and SFC take no body**: create the routine, then `l5x_draft_fbd`/`l5x_draft_sfc`.
- FBD: a block **is an instance** - its first operand names a tag of the block's structure (`FBD_MATH` for `ADD`).
  Wires use `ToParam` in and `FromParam` out, and **blocks may wire to each other**. A sheet that both writes and
  reads one tag makes Studio abort the import.
- SFC: exactly one initial step, and a condition **must reference a tag or member** - `TRUE` fails as an undefined
  tag while `Step_1.DN` builds. `l5x_draft_sfc` creates the `SFC_STEP`, `SFC_ACTION` and BOOL tags itself.
- `l5x_draft_tag` accepts any **AOI name** as `data_type`, plus the built-in structures the parameter lists.
- AOI call: instance tag first, then only the parameters whose `Required` is true.
- Serial ASCII (`ABL`, `ARD`, ...) is **catalogued but unmodelled**: `l5x_compose_rung` refuses with
  `INSTRUCTION_NOT_MODELLED`; raw rung text only where the controller and Studio revision are known
  to support it.
- String positioning operands are **1-based** (`MID(s,5,1,d)` builds; a zero start fails); `STOD` and
  `DTOS` convert between STRING and a number.
- Bit instructions (`AND`, `OR`, `XOR`, `NOT`, `BTD`, `MEQ`) are **input-type**: end the rung with an output, or
  Studio answers `AUDIT_OUTPUTS`.
- These rung rules rest on 1756-PM008J (output placement, nesting, rung-condition semantics); instruction
  semantics and fault tables on 1756-RM018A and 1756-PM014O.
- `MSG(tag)` takes one `MESSAGE` tag and ends the rung; real code gates it with `ONS`. `COP`/`FLL`
  operand shapes: `l5x_list_instructions`.
- A build failing with `Server execution failed` is transient: retry once.
- `FAL` and `FSC` are **not modelled**: the composer answers `INSTRUCTION_NOT_MODELLED` rather than
  guessing; writing them is a hand job until a real export shows the accepted form.
- A rung whose only instruction is `SBR()` is refused (`LgxSrv_E_FATAL_ERROR`; `AUDIT_OUTPUTS` beside `RET`). Write
  the body without a header rung, or declare parameters.
- Repair: `l5x_run_checks` names it, `l5x_compose_rung` `mode: "replace"` rewrites the rung,
  `l5x_draft_apply` writes a new export. Verify in Studio.

## Documentation

`l5x_document_project` writes a NEW folder: `PROJECT.md`, `io.md`/`io.csv`, `tags.csv` and `tags-studio.csv` (the
`Tag Name,Description` shape Studio imports), and `rungs/<program>.md`. Structure and citations, not prose.
`PROJECT.md` also carries Safety, Add-On Instructions and Alarms tables; `rungs/AOI-<name>.md` documents an AOI's own
routines; the summary counts program and AOI routines apart.

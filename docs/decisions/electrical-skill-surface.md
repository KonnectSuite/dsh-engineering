# Decision: one Electrical row, two tool families, five skills

Date: 2026-12-08
Status: accepted for the Electrical Designer row (`ecad`), beta.

## Context

AryaCode's engineering bundle already gives an agent one row per toolchain. The
ECAD work is unusual: the product is not a file the agent parses, it is a running
editor plus a plugin that changes daily, and it answers through an MCP server the
editor ships.

Two questions had to be decided before code:

1. One `ecad` row, or separate electrical and drafting rows?
2. One large skill, or a small set with an explicit order?

## Decision

**One row, two namespaces under one prefix.** The row's switch is `ecad`; its
tools are `ecad_*`. `cad` and `electrical` are independent sub-switches, because
a user may want the drafting surface without the plugin (or the records without
geometry). A single row keeps the pair on one Plugins-page line and one
`components.json` entry, which is how the bundle already models "one toolchain".

**Five skills, not one.** The primary skill (`ecad-electrical-designer`) is the
loop and the authority order. The other four are selected by the work in front of
the model: sheet setup, symbol authoring, project books and the CAD layer. The
primary skill names when to load each. Splitting keeps each body inside the
budget and lets a CAD-only session avoid the electrical method.

**The plugin contract is vendored and fingerprinted.** `contract.json` records the
commands, tools and host version observed at a commit; the generator's `--check`
reports drift. The knowledge corpus carries the commit it was written against.
This is the answer to a daily-moving plugin: pin what was tested, report what
moved, and never let memory substitute for `ecad_status`.

**Managed mode on by default.** The bridge sets the studio's managed map so
writes land in the tool's work folder; a request outside it is refused. The
editor is launched only from `ecad_status` and only when `allowLaunch` is on.

## Consequences

- A plugin rename or API bump is a `contract.json` diff and a docs edit, not a
  silent behavior change.
- The row can ship off in a profile that has no OpenCAD Studio; the tools then
  answer `EDITOR_NOT_FOUND`, or `FEATURE_UNAVAILABLE` when the editor is running
  without the plugin, with the install page.
- The bundle's default-on tool count grows by 22 and its catalog by five skill
  lines; both ceilings were re-measured for this row.
- `ecad_docs` duplicates a small amount of upstream prose. That is deliberate:
  the corpus is the reading path that does not need the editor running, and its
  `source` line makes the duplication auditable.
- If the plugin later exposes a stable schema or a window, the decision to keep
  the bridge narrow is revisited in a new decision record, not silently widened.
## Plugin-side asks (separate repository, P1–P8)

The plugin is a different repo, licence and cadence, so these are requests to
`KonnectSuite/OpenCadElectrical` — not changes made here. They exist because the
row can only be as exact as the plugin's answer.

| # | Ask | Why the row needs it |
|---|---|---|
| P1 | Machine-readable results (`ECAD-RESULT`/`ECAD-ERROR` JSON) beside the prose | Parsing prose is the row's largest silent-failure surface. |
| P2 | Schema-described plugin tools for place, wire, circuit, rating, association, project, report, symbols, harvest and status | `plugin_call` would then discover the surface instead of the row wrapping commands. |
| P3 | A declared command manifest (name, arg shape, one-token form, version added) | `ocs_commands` does not list plugin commands today. |
| P4 | Managed-mode conformance for every file argument (CSV, harvest, circuit, project manifest, plot) | The writeup makes confinement the plugin's responsibility; otherwise the row is the hole. |
| P5 | Retry semantics: a placement id plus the handles it produced | Placement is not idempotent; only the plugin knows what landed. |
| P6 | An MCP acceptance channel that replays `acceptance-steps.csv` over stdio and saves with `save_verified` | Proves the same surface AryaCode uses, not a separate test harness. |
| P7 | `ECAD_JSON:ABOUT` with version, API, counts and a command digest | A stable fingerprint instead of prose parsing. |
| P8 | Keep the host gaps visible (connectivity G1, typed-line G5, style validation G6, no dimension creation) | The row's refusals mirror them; hiding them would make the row promise more than the host can do. |

---
name: factorytalk-view
description: Design and support FactoryTalk View ME and PanelView Plus applications from documented text exports: displays, HMI tags, structural checks and export comparison.
whenToUse: Use when the user asks about FactoryTalk View ME, PanelView Plus, ME display exports, HMI tags, or comparing ME exports. Route FactoryTalk View SE and Optix to their own surfaces.
---

# FactoryTalk View ME engineering

A new build starts from the brief, our packaged templates and `engineering_reference` — not from what is
installed, open or on disk; the host is read only when the operator points at it, or when the work is
inside an existing project (`CRAFT-ORD-01`).

## Boundary

This surface reads and stages changes to documented text exports: display XML and the HMI tag CSV.
A staged edit is written to a NEW export folder; the source is never modified. The Studio entry plans
a manual import; it does not drive Studio, contact a terminal, or decode MER/MED databases.

Both export shapes are read: the Studio ME export (`<gfx>` displays and `Tags/*.csv`) and the older
`<display>`-root files.

## Backups

Backups go into one shared tree:

```
<workspace>/backups/<product>/<subject>/<UTC stamp>/
    backup-manifest.json      every copied file: relative path + SHA-256
    <the copy>
```

FactoryTalk View is the `ftview` product: copy the whole export folder plus `backup-manifest.json`, one
stamp per backup, when a backup is requested. `ftview_apply` already writes a new folder, and nothing
is ever written to `<workspace>/_backups`.

## Start

1. Call `ftview_open` with the export folder. Keep the returned `view_id`.
2. Later calls may omit `view_id` when exactly one export is open.
3. Ask only for the exports the task needs: display XML, tag CSV, or L5X for binding.
4. **"I updated the project."** Re-export, `ftview_compare` against the previous export, report the
   delta in a few lines, and stop; a deep review only on request.

## Inspect

- `ftview_list` enumerates displays or tags, with a name filter and paging.
- `ftview_get` reads one display (its named objects) or one tag row.
- `ftview_find` searches displays, object names, object attribute values and tags. Scan display
  content with it — never `pwsh`/`grep` over the export: the search understands the display XML and
  its tag bindings, a shell scan reads every file to answer one question.

## Check and compare

- `ftview_check` reports structural findings: tag CSV integrity, duplicate display/object/tag names,
  and files that did not parse. It is not vendor schema validation and says nothing about PLC
  binding.
- `ftview_design_check` runs the design rules over the opened export: touch targets under 44 px,
  captionless controls, text contrast, a display nothing navigates to, a display an operator cannot
  leave, and a display whose canvas differs from the rest. `ftview_theme_audit` measures how much of
  the house palette each display already uses. These checks cover the computable part of
  the product-neutral baseline: read `hmi-isa101-baseline` and `hmi-screen-architecture` before
  authoring, `hmi-rockwell-process-style-guide` for the vendor layer a FactoryTalk/PlantPAx plant starts
  from, and `hmi-standards-precedence` when the plant's own theme or an operator instruction overrides
  them — follow the project, record the waiver.
- `ftview_compare` compares two opened exports by display name, tag name and file hash.
- `ftview_cross_reference` joins the export's tags to an L5X: device address, display use, logic use.
  SLC data-table addresses (`F9:014`, `F9[14]`, `B13[0].10`) join to their file root, with the
  element reported as structural context.

## Editing

The `ftview-edit` entry stages changes; it may be disabled in this profile. If a draft tool is
unavailable, say editing is not enabled here rather than trying another tool.

- `ftview_draft_display_set` stages one attribute change.
- `ftview_draft_display_add` copies an existing display to a new name.
- `ftview_draft_tag_upsert` stages one HMI tag change; ftview_draft_tags stages a batch of them in one call.
- One operation per call. Each returns the draft id and the operation count; nothing is written yet.
- Caption and format edits go through `ftview_draft_object_set` or `ftview_bulk_set` — never
  hand-edit the export XML: a raw edit is an edit you cannot diff, validate or roll back.
- `ftview_validate` re-parses the edited copy, checks the changed displays against the installed
  `Gfx-ME*.xsd` and lists findings (including `DRAFT_OVERLAP`); `ftview_apply` refuses a document the vendor schema rejects.
- `ftview_apply` writes a NEW export folder plus `Displays/BatchImport_<app>.xml` and `IMPORT.md`, the
  display list Studio's Batch Import expects. It never modifies the source.
- `ftview_render` draws one display or up to eight (`displays_json`) to SVG and PNG: look before importing. `problems` flags clipped objects.
  Pass `source: "draft"` to see staged edits first.
- `ftview_studio_import_prepare` packages chosen displays for Studio's Graphics Import Export Wizard;
  put **every** display the task changes in one package so the human imports once, not once per screen.

## Authoring

Start from the installed application:

1. `ftview_apps` lists the installed ME applications, each with its database's last-write date —
   pick by recency, not by disk inventory (`CRAFT-ORD-01`).
2. `ftview_export` writes one to a NEW folder through the vendor export server — pass an absolute
   `output_root`. Studio need not be open; the application is not modified. **Present the tag CSV
   and the alarm status in the answer unprompted**, not only in `data`.
3. `ftview_open` that folder, then author against it:
   - `ftview_draft_display_scaffold` for a new screen: chrome plus `slots` rectangles to place into;
   - `ftview_draft_screen` for a whole screen in one call: the scaffold plus up to four cards of
     label/value or label/lamp rows and up to four navigation buttons, positioned on those slots;
    - `ftview_draft_popup` for a modal popup: title, message (`\n` breaks a line), 1-3 buttons;
   - `ftview_draft_display_create` for a new display;
   - `ftview_draft_object_add` for one object (`text`, `panel`, `momentaryButton`, `numericDisplay`,
     `gotoButton`, …) with `states_json` faces, `animations_json` and connections;
   - `ftview_draft_object_set`, `ftview_draft_object_delete`, `ftview_draft_object_order` for existing
     objects; `ftview_draft_restyle` repaints a whole display in the house palette. `ftview_bulk_set`
     stages one change across matching objects; dry run first.
4. `ftview_validate` must show `schema.ran: true` with no schema errors before you apply. `schema.ran:
   false` means the host has no Studio schema and validation did not run; say so instead of claiming
   validity.

## The object contract

Read the contract instead of guessing: `ftview_object_types all="true"` lists the element names the
installed schema declares and what this export uses; `type="momentaryButton"` returns that element's
attributes with the values allowed, its child elements, and how many this export has.

Rules the guide encodes:

- A stateful control's face is `<states><state>`, and what a face holds is per control: a `symbol` takes
  `<imageSettings>` and no caption, a `listIndicator` caption no font. `text` carries its words in the
  `caption` attribute instead, and `type=X` lists the children and values.
- A part the schema requires — `polyPolygon`'s `<innerPolygon>` — goes in `children_json`, named by
  `required_children`.
- Values come from `<connections><connection name="Value" expression="Tag"/>`; a `gotoButton` needs
  `display`, and an `image` takes the file stem with no extension (`Equilateral triangle`, not `.bmp`).

## Preview and fidelity

`ftview_live_map` separates controller-backed tags from memory; the preview's **Live** button reads
them over EtherNet/IP, read-only, and loads `Global Objects` and `Images`. The preview is static:
alarm banners, colour/fill and gradients are approximate, so say so when citing a capture.

## Tags and alarms

`ftview_export` also writes what the store holds: tags come from `TAG/<application>.MDF` through
`ftview_tag_snapshot { application, output? }` (a copy attached to local SQL Express, `dbo.AllTagsView`,
same rows and quoting as the wizard), alarms are decoded from `M_Alarms/MachineAlarms.mal` by
`ftview_alarm_snapshot { application, output? }`. Neither touches the application database and
neither needs Studio; the decoder matches wizard XML byte-for-byte.
`ftview_studio_export_accept` validates or copies either file. If a database is missing, fall back to
`ftview_studio_export_prepare` (tags: standalone DatabaseConverter; alarms: Studio wizard + `export_root`).
A refused or partial alarm decode is reported, not hidden: the decoder covers the database shapes it
has seen, and a version it has not seen goes to the Studio wizard rather than a guessed decode.
## Import and verify

`ftview_apply` writes the folder, the manifest and `IMPORT.md`. Then:

1. Draw every display in the package with `ftview_render` and read the PNGs first; `ftview_studio_import_prepare` names any display this chat never drew.
2. One managed package folder per application; delete a superseded package instead of leaving it
   beside the live one. A display whose staged content adds objects comes back as **create** with
   delete-first steps in `IMPORT.md` — honor them, or the import is refused.
3. A human imports the manifest in FactoryTalk View Studio; pass `current_export` so each display is typed create or update.
4. `ftview_verify_import` exports again and compares object by object: `matched: true` for every display is the only proof the import landed.
5. Creating the `.mer` and downloading it stay Studio and ME Transfer Utility steps.

## Studio

The `ftview-studio` entry plans a manual import; it may be disabled.

- `ftview_studio_status` and `ftview_studio_preflight` discover ME tooling and check the files that
  differ between two exports for import problems; `ftview_studio_handoff` returns the manual import
  plan and writes nothing.

## Reporting

- Every result carries `summary`, `data`, `next` and `coverage`; read `coverage` before claiming completeness.
- State what the export cannot prove: XSD validity, PLC binding, runtime behavior, and anything absent
  from the supplied export.
- Quote the display file and object name.
- Do not call a tag unused because displays never reference it; other consumers are invisible here.

## Out of scope

FactoryTalk View SE and FactoryTalk Optix are not analyzed here; MER/MED databases are not decoded and no
tool contacts a PanelView or changes runtime data.

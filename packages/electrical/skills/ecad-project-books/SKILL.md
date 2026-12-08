---
name: ecad-project-books
description: Make drawings sheets of one job and produce the books: project manifest, sheet numbering, job-wide uniqueness, TOC/BOM/XREF, drift, and what a book proves.
whenToUse: The user asks for a project, a sheet set index, a BOM, a cross-reference list, a renamed sheet, a tag that collides across sheets, or a book that must reconcile after drawings changed.
---

# Project Books

A new build starts from the brief, our packaged templates and `engineering_reference` — not from what is installed, open or on disk; the host is read only when the operator points at it, or when the work is inside an existing project (`CRAFT-ORD-01`).

A project manifest is the job's memory: which drawing is which sheet, which tag belongs where, and what changed since the last commit. The drawing is still the record; the manifest is the index that makes the set reviewable.

## Bind the drawing

1. `ecad_project` action new with a name creates the manifest. Action add binds the open drawing as a sheet: index, title, optional section. The sheet is keyed on the drawing's file identity, not its path, so moving a file keeps its row.
2. Action sync after a change; action toc to read the set; action snap and commit to record what the set looked like at a point.
3. A reference-only sheet is marked with action refonly true: its devices are references to another sheet's devices, not new ones, and the BOM must not count them twice.
4. Drift: action drift names rows whose drawing changed since the manifest was written. Run it before a book, not after. A clean drift is evidence; a drift line is a question for the person.

## Uniqueness

Tags and item numbers are unique job-wide. The plugin refuses a second device carrying a tag and names the sheet that owns it. That refusal is the feature: do not work around it with a suffix the person did not choose. A module (0.11.0+) is one device record over a whole run, so its single tag is job-wide too: a bump allocates one new tag for every position, and the old/new pair belongs in the book, not hidden. The same rule applies to a stored circuit placed twice: the plugin re-tags the whole device record from the allocator and prints the old and new tags; keep the new one and report the change.

## The books

- `ecad_project` action bom: the job's bill of materials, one row per item, quantities summed across sheets. Reference-only sheets do not add quantity.
- Action sheetbom: the same for one sheet, useful when a panel is built per sheet.
- Action xref: the cross-reference list, device to sheet and back. The two exception classes are a device with no cross-reference (a standalone or a feed) and a reference that points at a sheet that no longer carries the device; both are named, not silently dropped.
- `ecad_report` kind DEVICE, TERMINAL or WIRE for the drawing-level detail behind a book row; `ecad_verify` to compare the book's counts against the drawing's records.

A book that disagrees with the drawings is a finding, not a formatting problem. Reconcile the drawing or the manifest, then rebuild the book.

## What a book proves

It proves the manifest and the drawings agree on the rows it lists, at the moment it was built. It does not prove the electrical design is correct, that every wire is numbered, or that a person reviewed it. Say that, and name the drift check as the evidence for "the set has not changed since".

## After a change

1. `ecad_project` action sync, then drift.
2. `ecad_verify` on each drawing whose records changed.
3. Rebuild the affected book; keep the previous revision until the new one is checked.
4. `ecad_plot` the set only after the books reconcile: a plotted set with a stale BOM is a review failure waiting to happen.

## Boundaries

Do not rewrite a manifest row to make a book look clean. Do not merge two sheets into one to avoid a tag collision. Do not mark a sheet reference-only to remove it from the BOM without saying so: the person owns that decision. Stop when the sheet index, the revision or the reference-only status is unknown.

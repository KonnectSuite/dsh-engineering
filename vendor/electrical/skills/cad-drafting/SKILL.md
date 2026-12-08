---
name: cad-drafting
description: Draft the CAD layer of an electrical sheet: units, layers, geometry, blocks, annotation and dimensions, with the audit loop that proves the drawing.
whenToUse: The user asks to draw or edit geometry, set up layers or styles, define or insert blocks, annotate a sheet, or fix a drawing that does not plot or measure as intended.
---

# CAD Drafting

A new build starts from the brief, our packaged templates and `engineering_reference` — not from what is installed, open or on disk; the host is read only when the operator points at it, or when the work is inside an existing project (`CRAFT-ORD-01`).

The kernel does the geometry; this skill supplies the method and the house conventions. One tool call is one undo step, so a wrong batch is one undo away â€” but read the handles and verify before moving on.

## Before drawing

1. `ecad_status` â€” the editor must be reachable even when the Electrical plugin is absent; the CAD group does not need the plugin.
2. `ecad_profile` on an existing sheet of the same set when there is one. Layers, tag shapes and title-block labels come from the set, not from a default. If confidence is low or the sample is tiny, say so and confirm with the person.
3. `ecad_layers` action ensure chooses the eight ECAD layers: wires, devices, tags, wire numbers, notes, dimensions, border and cross-reference. Read the table back; a host that already had a layer keeps its colour.
4. Units and scale. Read the drawing's units before typing a coordinate; a 2.5 mm text at a 1:2 sheet is 5 drawing units. `ecad_measure` action query is the cheapest way to see what is already there.

## Geometry

`ecad_draw` takes a declarative list; each primitive becomes one host entity:

- line for a conductor segment or a leader tail;
- polyline for a bus, a wire run with corners, or a terminal block outline; closed for a panel face;
- rectangle and polygon are closed polylines (the host has no rectangle entity), so do not expect a RECTANG object;
- circle and arc for motors, contacts and terminal dots;
- hatch for a panel face or a grounding plate; the boundary must be a closed ring of at least three points;
- solid for arrow tips and filled marks;
- point for a junction or a wire-number anchor;
- spline only for a cable sweep, never for a conductor that should be straight.

Name the layer on every primitive or pass one default. The result reports the handles and any layer the host auto-created; keep the handles for the next call.

## Blocks and attributes

A symbol is a block with attributes and records, never loose geometry. `ecad_blocks` action define turns selected entities into a definition; action insert places it with attribute values; action xdata reads or writes the records. Never explode a placed symbol: the records ride on the insert, and exploding severs them from the device. For an electrical symbol, prefer `ecad_place` and `ecad_harvest`, which build the block and the records together.

## Annotation

`ecad_annotate` keeps text legible on paper: 2.5 mm minimum at the sheet scale, so a 1:2 sheet gets 5-unit text. Use text for a tag or a short note, mtext for a paragraph, a leader for a callout with a tail. Dimensions run the editor's DIM* commands (linear, aligned, baseline, continue); radius and diameter need an entity pick and are refused here â€” say so instead of faking a dimension with lines. Find and replace text through `ecad_measure` action text, and re-read the matches before replacing.

## Editing

`ecad_edit` moves, copies, rotates, scales, mirrors, arrays, deletes, sets common properties, selects by window or filter, and undoes or redoes. Prefer a property change over delete-and-redraw: a redraw loses handles and, for an electrical symbol, its records. After a batch, read the selection or query the layer to confirm what changed.

## Prove it

- `ecad_measure` action measure for lengths, areas and bounds; action query for a census by type or layer; action audit before saving to a target format.
- Closed hatches, no duplicate overlapping lines, no zero-length segments, and text that is inside the border.
- `ecad_drawings` save through the verified path, then `ecad_capture` for a visual check. A capture proves what was visible; the query and the audit prove the entities.

## Boundaries

Do not draw over a sheet someone else owns without saying so. Do not change a customer drawing's geometry to make a symbol fit â€” that is the symbol-authoring loop. Stop when the units, the layer scheme or the tag shape is unknown and the person is not available to confirm.

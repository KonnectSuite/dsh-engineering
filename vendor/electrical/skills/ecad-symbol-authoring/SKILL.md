---
name: ecad-symbol-authoring
description: Author or harvest an Electrical symbol, or store a circuit, with the manifest schema, the 2.5 mm template, the four firewalls and the renumber-on-place rule.
whenToUse: The user asks for a new symbol, a custom family, a harvested symbol from a drawing, a stored circuit, or a manifest that the palette refuses to load.
---

# Symbol Authoring

A new build starts from the brief, our packaged templates and `engineering_reference` — not from what is installed, open or on disk; the host is read only when the operator points at it, or when the work is inside an existing project (`CRAFT-ORD-01`).

A symbol is data: one JSON manifest the loader scans, or a block the harvest writes. Authoring is cheap; publishing a wrong symbol is not, because every placement copies its geometry and its declared ratings.

## Choose the path

- **Harvest** when the drawing already contains the geometry you want: `ecad_harvest` captures a region into a manifest and refuses the four firewalls. This is the shortest path and the one that keeps an existing drawing's look.
- **Author** when the symbol does not exist yet: write the manifest fields directly and validate with `ecad_symbols` after the loader picks it up. Author by hand only for simple geometry; a contact with eight attribute slots is easier to harvest.
- **Store a circuit** when the unit is several devices and wires, not one symbol: capture the region as a stored circuit and place it with `ecad_place` circuit. A circuit is data too, independent of its source drawing.

## The manifest

Required: family and name. Then:

- geometry â€” `lines` as coordinate pairs and an optional `circle`; or `block` naming an existing definition instead of generated geometry. Do not supply both.
- terminals â€” the pin points, in the order the report and the terminal plan name them. A terminal must sit on the geometry; a terminal off the symbol body is a phantom the wire cannot reach.
- ratings â€” key, type (number, enum, text), range or options, default. `ecad_device` action rate validates against this schema; an undeclared key or an out-of-range value is refused, which is the point.
- tagPrefix and offsets â€” the family prefix and where the tag and description sit relative to the insertion point.

Text on a symbol is 2.5 mm at 1:1 (the plugin's floor), scaled with the sheet. A symbol drawn at 2.5 mm on a 1:2 sheet is half-size on paper.

## Harvest

`ecad_harvest` takes name, family, kind, region, mode, ratings, terminals and destination. Modes: template (the plugin's own template), private (a project copy), geometry (the region's geometry only). The firewalls refuse a locked layer, a non-planar wire, a symbol nested inside a symbol, and text owned by another device. Read the refusal: each names the object and the reason, and nothing is written.

After a harvest, `ecad_symbols` with the manifest folder shows whether the loader accepted it and what it counts. A manifest that fails to load is a JSON or geometry defect, not a palette defect.

## Circuits

Capture with `ecad_harvest` action circuit (name, region): the plugin stores the devices, wires and inert graphics as data, and refuses a reference-only sheet or an empty region. Place one with `ecad_place` circuit; when a placed circuit finds a tag already in use, the plugin re-tags the whole device record from the job-wide allocator and prints old and new; read that line and keep the new tag.

Renumbering on place: wire numbers carrying `%S`/`%N` expand to the sheet and the next free number. A circuit copied to sheet 4 does not keep sheet 3's numbers; that is correct, not a defect.

## Validate before publish

1. Place the symbol once on a scratch sheet with `ecad_place`.
2. `ecad_device` action read: the tag, description, terminals and ratings are the manifest's.
3. `ecad_wire` to one terminal: the wire reaches the terminal point, not the symbol origin.
4. `ecad_report` kind TERMINAL: the terminal ids are the ones you declared.
5. `ecad_verify` with the expected tags and counts. Only then publish the manifest to the shared folder.

## Modules are not symbols

A classed module (plugin 0.11.0+) is not a symbol manifest. It is a JSON row in `content/modules/<id>.json`: a class id, a shape (terminal block, motor starter, VFD, …), a position count and the per-position terminal slots. Validate it the same way — place one with `ecad_module` action place, read the placement line and the counts, then `ecad_verify` — but never put module data in a symbol family folder, and never promise per-position XDATA back: the host cannot print it.

## Boundaries

Never edit a customer drawing to make a symbol fit; fix the symbol or the manifest. Never copy a GPL plugin's symbol library into a project without checking its licence. A harvested symbol from a customer drawing is that customer's data: keep it private unless they say otherwise.

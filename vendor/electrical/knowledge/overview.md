<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

# Overview and the plugin's model

<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

OpenCAD Studio is the editor; the Electrical plugin is an AutoCAD-Electrical-style symbol, wire and project manager that registers commands under `ECAD_`. This bundle drives the pair through the editor's MCP server, so every write is an editor request with a request id and an undo step, and every read is the editor's own state.

## What is on the drawing

The plugin keeps its model on the entities themselves, in extended entity data (XDATA), rather than in a side database:

| XDATA application | Lives on | Carries |
|---|---|---|
| `ECAD_DEVICE` | the inserted block | class, family, template path, stamp, a record pointer for multi-unit insertion |
| `ECAD_BLOCK` | the block | block name and insertion stamp |
| `ECAD_TAG` | the tag text | device handle, tag, terminal ids |
| `ECAD_N_TAG` | the tag text | the next allocated tag for a multi-unit serial |
| `ECAD_N_DESC` | the description text | the next description |
| `ECAD_AT` | the tag/description text | anchor and offsets of the moved text |
| `ECAD_RATING` | a text/attribute | rating key and value on a device |
| `ECAD_WIRE` | the wire | wire tag and the two terminal records |
| `ECAD_AT` (wire) | the wire | endpoints |
| `ECAD_WIRETAG` | the wire | the user-typed wire tag |
| `ECAD_WIRELABEL` | a label | the label that names a wire |
| `ECAD_ASSOC` | a device | terminal associations |

Consequences that shape every recipe:

- A device is a block plus text plus records. Exploding it, or drawing loose lines over it, severs the model: the wire will not find a terminal, the report will not see a device.
- A tag and a description are separate text entities with their own owners. Moving a device can reset the text offsets; the plugin's own regen restores them after a selection change.
- The first two characters of an entity handle choose the XDATA application. The plugin derives the job id from the drawing path, so moving or renaming a drawing changes the job it belongs to.

## Insertion and allocation

`ECAD_AT` inserts a symbol: family, symbol name, tag, description and an insertion point. Tags are allocated from the project's job-wide allocator, so a tag that already belongs to another device is refused by name; a foreign tag is not silently reused. The plugin's own diagnostic for a placement that left a stray tag is a placement repro test, not a report line — a stray tag shows up as an allocation without a device.

Undo is the editor's, not the plugin's: undoing a placement does not necessarily release the allocated tag. Treat a placement as a commit: read the tag back, and if a placement failed, read the plugin's line before retrying.

## Coordinates and units

The plugin works in drawing units and millimetres. A symbol template is authored at 1:1 with 2.5 mm text (the plugin's floor); the paper scale is applied by the sheet, not by the symbol. Device stacking steps are millimetres (the classic 12.7 mm module step), and wire runs are straight segments between terminal points, so a terminal that is off the symbol body becomes a wire that cannot connect.

## Job and sheet

A project is a JSON manifest that binds drawings as sheets. The sheet is keyed on the drawing file identity, not its path; the manifest is the job's index of sheets, items and cross-references. The drawing remains the record. See `project-and-books` for the verbs.

## What this bundle adds

- `ecad_status` probes the pair and says which features the live plugin supports, including module builders and the template pack.
- `ecad_docs` reads this corpus, pinned to the plugin tag it was written against.
- `ecad_module` lists and places module classes; `ecad_profile` reports the template pack and its managed-mode limit.
- The rest of the `ecad_` surface wraps commands, the two AI tools the plugin exposes (`insert_symbol`, `wire_tag`) and the editor's CAD intents.

When the plugin moves, `ecad_status` reports drift by comparing the pinned command list and tool names with the live pair, and `ecad_docs` says which tag the corpus was pinned to. A drifted command is a recipe to re-check, never a silent fallback.
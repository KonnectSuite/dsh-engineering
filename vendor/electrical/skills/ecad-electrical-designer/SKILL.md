---
name: ecad-electrical-designer
description: Design an electrical control drawing in OpenCAD Studio with the Electrical plugin and the CAD drafting surface, from the first probe to the verified plot.
whenToUse: The user asks for an electrical schematic, a panel or control drawing, a device/wire/terminal list, a BOM or cross-reference set, or a change to an existing drawing in OpenCAD Studio with the Electrical plugin.
---

# Electrical Designer

A new build starts from the brief, our packaged templates and `engineering_reference` — not from what is installed, open or on disk; the host is read only when the operator points at it, or when the work is inside an existing project (`CRAFT-ORD-01`).

The editor is the authority. Read the live probe before promising anything, follow the drawing set's own conventions, and prove every write by reading the records back.

## Authority order

1. `ecad_status` â€” the editor build, the plugin version, the loaded symbols and circuits, and which features the live pair supports. If it reports the plugin missing, do not plan an electrical edit; the CAD tools still work, and the fix is the install page the tool names.
2. `ecad_docs` â€” the authored method and record model, pinned to the plugin commit. Confirm any changed command with `ecad_status`, not with memory.
3. The drawing's own conventions â€” `ecad_profile` on an existing sheet of the same set. A default layer or tag shape is a hypothesis; a sampled one with examples is evidence.

Never branch on a version string. A feature is available when the probe says so.

## The loop

1. **Probe and read.** `ecad_status`; then `ecad_docs` for the workflow page; then `ecad_profile` on a representative DXF of the same set. State which conventions you are following and which you had to assume.
2. **Project and sheet.** `ecad_project` with action toc to see the job; action add to bind this drawing as a sheet (index, title, section). `ecad_drawings` to open or activate the right drawing. A tag or item number is unique job-wide; the plugin refuses a duplicate and names the owning sheet, so read the refusal rather than inventing a suffix.
3. **Sheet skeleton.** Hand the border, title block and layer scheme to the CAD loop: `ecad_layers` ensure, `ecad_layout` setup, `ecad_blocks` insert for the title block, `ecad_draw` for the border. When the plugin bundles templates (0.10.0+), open the matching one from `%APPDATA%\OpenCADStudio\templates` instead of rebuilding it, and state which template you used. Do this before placing devices so the geometry and the text heights are right.
4. **Library.** `ecad_symbols` with the manifest folder to see families, terminals and declared ratings. Choose a symbol that actually declares the rating you need; `ecad_device` action rate validates against the manifest and refuses an undeclared key.
5. **Place.** Plan the tags first, then `ecad_place` with the batch form. One tag is one device across the drawing. The plugin's guard refuses a tag that already belongs to another device and writes nothing; only a deliberate overwrite sets force. Undo does not release an allocated tag, so never replay a placement blindly â€” re-read with `ecad_verify` instead. A classed module (0.11.0+) is the exception where the run belongs together: `ecad_module` action list, then action place with the class id, point, optional tag and direction. It is one device record over every position, one tag for the whole run, and one undo group; quote the plugin's placement line and tag, and re-read the counts rather than assuming the run landed.
6. **Wire.** `ecad_wire` segments, nearest-line numbering, or a wire-number point. A tag carrying `%S` expands to the sheet number and `%N` to the next free number on that sheet; any other `%` token is refused by name. Empty tags auto-number. Number as you draw, not afterwards.
7. **Devices, ratings, associations.** `ecad_device` action read to see a tag's record; action edit to retag or redescribe (send only the fields you mean to change); action rate for a declared rating; action associate to join two declared terminals; action recompute after moving a device.
8. **Report.** `ecad_report` kind DEVICE, TERMINAL or WIRE, format json to reason and markdown to show. The report reads the drawing's records, not the palette.
9. **Verify.** `ecad_verify` with the tags and counts you expect. It fails when a tag is missing or a count differs; a gate that cannot fail proves nothing. Pass savePath only when a human has agreed to write the file.
10. **Deliver.** `ecad_plot` to a PDF inside the work folder; `ecad_capture` for a PNG of the viewport. Quote what each artifact proves: the plot proves pages and paths, the capture proves what was visible, and neither proves the drawing is correct â€” the verify does.

## Safety

- Managed mode confines every file write to the work folder. Name the folder at the start; never widen it mid-task.
- `ecad_drawings` save needs an absolute path and refuses overwrite unless told; it reports the saved file when the write lands. Keep the previous revision until the new one is verified.
- A refused command is information: read the plugin's line, fix the named condition, then retry once. Do not loop on a dialog: `ecad_status` and `ecad_verify` tell you whether a person is at a pick.
- If a tool reports drift (a changed command, an unexpected plugin tool), say so in the answer and adjust the method; do not silently fall back to an older recipe.

## Stop conditions

Stop and ask when the tag convention is unconfirmed, a rating is undeclared, a project row would be rewritten, or a save would overwrite a file the person did not name. Stop when the plugin is missing: the CAD surface may continue, but an electrical drawing cannot be promised.

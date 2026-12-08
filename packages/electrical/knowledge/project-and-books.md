<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

# Projects, sheets and books

<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

The project manifest is a JSON file beside the drawings (`ECAD_PROJ:<path>|<verb> …`). The plugin requires an explicit manifest path: it does not borrow the drawing's folder silently. The verbs:

| Verb | Arguments | Effect |
|---|---|---|
| `NEW` | name | create a manifest; the name is limited to 37 characters |
| `ADD` | index, title, section | bind the open drawing as a sheet; index `1..N`, title up to 14 characters, section up to 2 |
| `SYNC` | — | re-read the bound drawings and refresh rows |
| `TOC` | — | print the sheet table |
| `BOM` | — | job bill of materials |
| `SHEETBOM` | — | bill of materials for one sheet |
| `XREF` | — | cross-reference list |
| `REFONLY` | `1` or `0` | mark the sheet as reference-only |
| `SNAP` | — | record the current state as a comparison point |
| `COMMIT` | — | record the current state as the new baseline |
| `DRIFT` | — | name rows whose drawing changed since the baseline |

## Identity and uniqueness

A sheet is keyed on the drawing's file identity, not its path: moving or renaming a drawing keeps its row. The job id is derived from the drawing path, so a drawing that moved to another job is a different sheet — re-add it.

Tags and item numbers are unique across the job, not per sheet. A duplicate is refused and the message names the sheet that owns the existing device. The fix is a new tag or a reference-only row, never a suffix chosen to dodge the check.

## Reference-only sheets

A reference-only sheet shows devices that belong to another sheet. It is not counted in the BOM and it is not a source of new devices; its cross-references point at the owning sheet. Mark it deliberately: it changes what the books say.

## Drift and commits

`SNAP` records a comparison point; `COMMIT` records the baseline. `DRIFT` compares the drawings with the baseline and names every row whose drawing changed, including the kind of change. Run drift before plotting a book and after any batch of edits. A clean drift is evidence the book matches the set; a drift line is a question, not a warning to dismiss.

The plugin refuses `COMMIT` while a drawing is dirty or unsaved, and it requires the project to be saved before it records a baseline.

## Cross-references and exceptions

`XREF` is built from device records and sheet membership. Two exception classes are reported rather than hidden:

- a device with no cross-reference — a standalone device or a feed;
- a reference that points at a sheet that no longer carries the device.

Both are findings. Do not clear a finding by deleting the row.

## Circuits

A stored circuit is data captured from a region (`ECAD_CIRCUIT_SAVE`), placed by id (`ECAD_CIRCUIT:id|x|y`), and listed (`ECAD_CIRCUIT`). A circuit is independent of the drawing it came from. When a placed circuit finds a tag already in use, the plugin re-tags the whole device record from the job-wide allocator and prints the old and new tags; keep the new one and report the change.

## Books and evidence

A book (TOC, BOM, XREF) is a view of the manifest at the moment it was built. It proves the manifest and the drawings agree on the rows it lists. It does not prove the electrical design, that every wire is numbered, or that a person reviewed the set. The evidence for "the set has not changed since the book" is the drift check, and the evidence for "each sheet carries the devices it claims" is `ecad_verify` on that sheet.
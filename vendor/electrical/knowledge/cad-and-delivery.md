<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

# CAD surface and delivery

<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

## Two channels

The editor exposes one MCP server (`--mcp`) with two channels:

- **Intent tools** — twenty named tools (`ocs_inspect`, `ocs_query`, `ocs_execute`, `ocs_new`, `ocs_open`, `ocs_save`, `ocs_save_verified`, `ocs_plot`, `ocs_capture`, `ocs_read`, `ocs_entities`, `ocs_measure`, `ocs_block`, …). These are the supported surface: they carry schema validation, the undo step and the request envelope.
- **Advanced** — `ocs_execute` with a semantic request (`op`, `request_id`, `document_id`, `revision`, `selection`) and `ocs_read` with an operation and filters.

Every mutation gets a caller-generated `request_id`, reused only for a retry of the same request. The envelope's `document_id` and `revision` are optional guards: supply them when acting on a document someone else may have changed. `response_detail: summary` keeps batch results compact.

## Managed mode

Managed mode confines file writes to one work folder and restricts what the advanced channel may run:

- `plot` and `page_setup_set` paths must be inside the work folder;
- `entities_create` and `set_properties` refuse a field name that looks like a file;
- `run`/`start`/`input` may execute only commands that use no file or a loaded plugin's declared command prefix (the Electrical plugin declares `ECAD_`);
- `script_run`, `plugin_reload`, `click`, `pointer` and `key` are refused.

The environment variables are `OPENAEC_BEHEERD=1` (managed) and `OPENAEC_MAP` (the work folder). This bundle sets them when a work folder is configured, and refuses to widen the folder mid-task.

## Saving

`ocs_save_verified` writes an absolute path, refuses to replace a file unless told (`overwrite: true`), reloads it and compares the roundtrip, and returns `sha256`. A plain `ocs_save` overwrites and proves nothing. Keep the previous revision until the verified save succeeds.

## Plotting

`ocs_plot` takes the layout (or `all`), a paper size from the catalog, orientation, scale, area, plot style and a `.pdf` or `.svg` path. `fit`/`center` are for check prints, not controlled drawings. Per page produces one file per layout. The plugin's 0.8.2 fixes are the floor for a trustworthy plot: earlier builds plotted the identity marker as part of extents, got text heights wrong and shipped silent sheet drift.

## Capture

`ocs_capture` returns a PNG of the viewport (or a whole window). Inline delivery is an image block; resource delivery is a `cad://` URI. It needs a GUI window, so it is refused when the editor is headless (`gui_required`). In this bundle `ecad_capture` normalises both deliveries into a PNG written inside the work folder, and records the path. Since plugin 0.10.0 capture includes plain geometry (lines, arcs, circles), not only inserts and wires, so a drawn border or a detail view is part of the evidence.

Annotated capture tags visible entities with numbered marks; it is a grounding aid, not a measurement.

## Performance and the CAD layer

The advanced channel is the faster path for many small reads: one `ocs_query` with `fields`/`limit` beats N intent calls. For writes, prefer `ocs_entities` (create/set/delete/transform) over a command string: it is one undo step and it returns the handles. The Electrical commands are the exception — they carry the plugin's model and must run as commands.

## What each artifact proves

- A save's `sha256` proves the bytes on disk match the bytes verified.
- A plot proves the pages exist; the layout, not the plot, proves the scale.
- A capture proves what was visible at that moment; it does not prove the drawing is right.
- A verify with expected tags and counts is the only claim that the records contain what you said. Make the gate something that can fail.
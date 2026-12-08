# Electrical tool reference

The Electrical Designer row registers 22 tools under `ecad_`. Fourteen are
electrical (plugin records and reporting), eight are CAD (geometry through the
host's MCP server). Every tool is gated: its schema is admitted only after a
skill that names it has been loaded.

## Electrical

| Tool | Actions / arguments | Writes | Answers |
|---|---|---|---|
| `ecad_status` | — | no | editor build, plugin version and API, commands, host and plugin tools, MCP path, `features`, `warnings` |
| `ecad_profile` | `drawing`, `limit` | no | layers actually used, text heights, tag shapes, title-block fields, confidence per finding |
| `ecad_project` | `action` (`toc`\|`add`), `drawing`, `index`, `title`, `section` | yes | the job's table of contents or the added sheet binding |
| `ecad_drawings` | `action` (`list`\|`open`\|`save`\|`info`), `path`, `path_type`, `overwrite`, `bsave` | yes (save) | drawings, save result, or drawing info |
| `ecad_symbols` | `manifest`, `family`, `symbol` | no | families, symbols per family, and the manifest text |
| `ecad_place` | `items[]` (`family`, `symbol`, `tag`, `x`, `y`, `description`, `overwrite`), `x`,`y` for one | yes | compact read-back: count, tags, `readBack` (true when `ECAD_REPORT DEVICE` confirms) |
| `ecad_module` | `action` (`list`\|`place`), `id`, `point`, `tag`, `direction`, `drawing`, `workFolder`, `managed` | yes (place) | the class library, or the plugin's `MODULE place` sentence, the tag it actually allocated, and history |
| `ecad_wire` | `mode` (`points`\|`nearest`\|`tag`), `points[]`, `tag`, `x`, `y`, `labels` | yes | the wire tag and the plugin's line |
| `ecad_device` | `action` (`read`\|`edit`\|`rate`\|`associate`\|`recompute`), `tag`, `family`/`symbol`/`description`, `key`/`value`, `tagA`/`termA`/`tagB`/`termB` | yes (except read) | the device's `ECAD`/`ECADX` record or the write result |
| `ecad_report` | `kind` (`DEVICE`\|`TERMINAL`\|`WIRE`), `format` (`json`\|`markdown`), `drawing` | no (unless `csv`) | parsed rows from the plugin report; markdown mirrors the rows |
| `ecad_verify` | `tags[]`, `minCounts`, `drawing`, `savePath` | only with `savePath` | failures that name the missing tag or the count mismatch |
| `ecad_capture` | `view`, `bounds`, `maxDimension`, `path` | only with `path` | viewport image, world bounds, camera |
| `ecad_harvest` | `action` (`circuit`\|`region`\|`library`), `x`,`y`, `points`, `bounding_box`, `family`, `kind`, `use`, `ratings`, `terminals`, `dest`, `mode`, `name` | region/library write to the plugin; circuit returns JSON | wires, devices, labels found in the region, or the written artifact |
| `ecad_docs` | `action` (`list`\|`search`\|`read`), `name`, `query`, `limit` | no | the pinned page from `packages/electrical/knowledge/` |

## CAD

| Tool | Actions / arguments | Writes | Answers |
|---|---|---|---|
| `ecad_draw` | `entities[]` (`type` plus the type's fields), `command`, `precision` | yes | created handles, the call's lines, and a bounding box |
| `ecad_edit` | `action` (`move`\|`copy`\|`rotate`\|`scale`\|`mirror`\|`array`\|`delete`\|`text_replace`), `handles[]`, `vector`, `center`, `angle_deg`, `factor`, `axis`, `rows`/`columns`/spacing, `find`/`replace_globally` | yes | changed handles and counts |
| `ecad_annotate` | `action` (`text`\|`mtext`\|`dimension`\|`leader`\|`table`), `point`, `points`, `text`, `height`, `rotation`, `style`, `layer` | yes | the created annotation's handle |
| `ecad_layers` | `action` (`list`\|`create`\|`set`\|`current`\|`rename`\|`delete`), `name`, `new_name`, `color`, `linetype`, `lineweight`, `plot` | yes (except list) | the layer table or the changed layer |
| `ecad_blocks` | `action` (`list`\|`definition`\|`insert`\|`attributes`\|`explode`), `name`, `path`, `point`, `scale`, `rotation`, `attributes` | yes | the block table, the definition listing, or the insert handle |
| `ecad_layout` | `action` (`list`\|`create`\|`rename`\|`delete`\|`activate`\|`setup`\|`page`\|`plot`), `name`, `new_name`, `paper`, `orientation`, `area`, `window`, `scale`, `fit`, `path`, `layout` | yes | the layout listing, the created layout, or the plot result |
| `ecad_plot` | `path`, `layout`, `paper`, `orientation`, `scale`, `fit`, `area`, `window`, `lineweights`, `via` | file | the output path, size, page count, and the command that produced it |
| `ecad_measure` | `handles[]`, `point`, `near` | no | length, area, bounding box, radius, or nearest-entity distance per handle |

## Conventions

- Answers are JSON in a text content block; a refusal names the condition and
  suggests one fix. `ECAD_MISSING`, `EDITOR_NOT_RUNNING`, `MCP_UNAVAILABLE`,
  `CONTRACT_DRIFT`, `BAD_ARGUMENT` and `PLUGIN_REFUSED` are the categories.
- Every tool declares an output schema and a `render` function, so the host can
  show the same data in the transcript and the viewer.
- The `ecad_harvest` circuit action is a pure read; it does not need a write
  switch. Region and library harvests are writes and report what the plugin
  stored.
- `ecad_docs` is served from the vendored copy, not from a live fetch; its pages
  carry the plugin tag and commit they were written against (`v0.11.0` @
  `3f96e34`).
- A classed module is one device record over a run: one tag, one undo group, and
  per-position `MODULE`/`POS`/`TERM`/`PPOS` XDATA the host cannot print back.
  Template names are the eight `FC-*` sheets the plugin installs into
  `%APPDATA%\OpenCADStudio\templates`; managed mode reads them, never writes them.
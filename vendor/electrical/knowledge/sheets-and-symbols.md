<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

# Sheets and symbols

<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

## The symbol library

The plugin loads symbols from manifest folders: one JSON file per symbol, grouped by family folder. It also ships built-ins. A live probe (`ECAD_SYMS`) prints how many symbols loaded, how many were built in, how many came from manifests, and how many manifest errors were silently skipped — a nonzero error count means a manifest is broken, not that the palette is short.

A manifest declares required `family` and `name`, then optional `lines` (coordinate pairs), `circle`, `terminals`, `ratings`, `tagPrefix` and text offsets. Two authoring paths are supported:

- generated geometry from the manifest (`lines`/`circle`);
- a block reference (`block`), where the geometry is a block definition and the manifest carries its terminals and ratings.

Do not declare both geometry and a block. Terminals must sit on the geometry: a terminal off the body makes a wire that cannot connect, and the plugin's terminal rules reject the wire later, not the manifest.

## Ratings schema

`ratings` is a list of keys with a type — number, enum or text — a range or option list, and a default. `ECAD_RATE` validates against it: an undeclared key or an out-of-range value is refused. That is the intended firewall between a free-text label and a real rating.

## Templates and text

Symbols are authored at 1:1 with 2.5 mm text, the plugin's floor. A sheet at 1:2 shows them at 1.25 mm, which is below a readable print; author the symbol at the size you intend to see, then scale the sheet. The plugin's own template uses the `gbcbig` font for the tag and description.

The title block is a block with ten attributes in the plugin's template: `TITLE`, `DRAWN`, `CHECKED`, `DATE`, `SHEET`, `REV`, `PROJECT`, `CLIENT` and the drawing-number fields. The template carries the block; the project manifest carries the values. A blank field is better than an invented one.

## Harvest firewalls

`ECAD_SB_HARVEST` copies a region into a new symbol. It refuses four conditions by name:

1. a locked layer;
2. a non-planar wire (3D or tilted);
3. a symbol nested inside another symbol;
4. text owned by another device.

A refused harvest writes nothing; read the message and fix the region. The plugin's own `check`/`save` steps run in its Symbols panel, so this bundle stops at the harvest the plugin proves and then reads the new manifest back.

Modes: `template` copies the plugin's template, `private` keeps a project-local copy, `geometry` takes the region's geometry only. A destination path is confined in managed mode exactly like every other write.

## Layers

The editor's layer table is the authority. The eight-layer scheme this bundle teaches is wires, devices, tags, wire numbers, notes, dimensions, border and cross-reference; a host that already has a layer keeps its colour and linetype. Use `-LAYER` for creation and the editor's property API for changes, then read the table back.

## Dynamic blocks

The plugin does not support dynamic blocks. A symbol with multiple states is authored as separate symbols (or separate families) and selected by the manifest; do not rely on a visibility parameter to switch a symbol's state.

## Sheets

A sheet is a paper-space layout with a page setup: paper size, orientation, scale, plot area and plot style. The viewport scale is the sheet scale; two different scales on one sheet is a defect unless the sheet says so. A title block sits at the lower right, inside the border. The plot proves the layout, not the design; the verify proves the records.
<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

# Devices, terminals and wires

<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

## Devices

A device is an inserted symbol block with `ECAD_DEVICE` XDATA, a tag text with `ECAD_TAG`, a description text, and optional rating records. The plugin's device family is the symbol family; the tag is allocated job-wide.

- `ECAD_AT family|symbol|tag|description|x|y` inserts one device at a point.
- `ECAD_INSERT` and `ECAD_INSERT_MULTI` are the panel's insertion variants; the multi form lays modules and records the next tag/description in `ECAD_N_TAG` and `ECAD_N_DESC`.
- `ECAD_DEV_TAG` retags the selected device. The plugin renames the tag text and updates every wire and association that names it.
- A tag collision is refused with the owning tag in the message. Do not append a suffix: choose another tag or find the device that already owns it.

`ECAD_REPORT DEVICE` lists what the drawing actually records: tag, description, family, sheet and any rating. `ecad_device` action read filters that report.

## Terminals

Terminals are the block's insertion points, named by the plugin from the terminal positions in the symbol (for example `T1`, `T2`). They are not separate entities, so a terminal cannot be "moved" on its own; move the device and recompute.

The plugin's terminal rules, enforced on wire creation:

1. A wire has exactly two ends.
2. Each end is a declared terminal of a device on the same drawing.
3. A terminal accepts one wire (the plugin's model is a point-to-point net, not a junction).
4. A wire may connect two terminals of the same device; it may not connect a terminal to itself.
5. Association (`ECAD_ASSOC`) joins two declared terminals of two devices without drawing a wire; it is used for pass-through and multi-unit records.

When a rule is broken the command answers with the rule and the terminal it rejected. That answer is the fix: change the endpoint, not the wire count.

## Wires

There are three write forms:

- `ECAD_WIRE_DRAW:x1|y1|x2|y2|tag` draws a straight wire between two points; an empty or `-` tag auto-numbers.
- `ECAD_WIRE` is the interactive form; the plugin listens for picks.
- `ECAD_WIRE_NEAREST tag x,y` attaches a wire number point to the nearest wire; `ECAD_WIRE_TAG tag x,y` edits a wire tag at a point.

The wire is a block insert, not a native line: the plugin stores its own object so it can carry `ECAD_WIRE` and the number. That is why `ecad_draw` line geometry is not a wire and why exploding a wire erases its model.

Wire numbering: a tag containing `%S` expands to the sheet number and `%N` to the next free number on that sheet. Any other `%` token is refused by name. Numbers are allocated per job, so a wire drawn on sheet 4 does not reuse sheet 2's number.

## Ratings and associations

`ECAD_RATE:tag|key|value` writes a rating on a device after validating the key and value against the symbol manifest's ratings schema. An undeclared key or an out-of-range value is refused; that refusal is the schema working.

`ECAD_ASSOC:tagA|termA|tagB|termB` records an association. It does not draw geometry and does not create a net; it records that two terminals are the same electrical point for the terminal report and the multi-unit bookkeeping.

After moving a device, `ECAD_RECOMPUTE` re-derives the wire attachments and prints how many associations moved, stayed and were re-made. Run it when a device moved and the report looks stale; do not hand-edit XDATA.

## Reading back

`ECAD_REPORT TERMINAL` lists terminal co-ordinates and the wires on them; `ECAD_REPORT WIRE` lists wire tags, endpoints and lengths. `ecad_verify` compares the expected tags and counts with those reports. A pass means the drawing's records contain what you said they would; it does not mean the electrical design is correct.
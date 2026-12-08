<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

# Modules: one device over a run of positions

<!-- source: OpenCadElectrical v0.11.0 @ 3f96e34 -->

A module is a device that occupies a run of positions on a sheet: a 16-channel PLC input card, a drive power section, a terminal run. The plugin models it as **one device record with one tag**, plus one element per position that joins that record. It is not a block with copies, and it is not one device per position.

## What the library is

What a module *is* lives in `content/modules/*.json`, never in the plugin source. At this pin the installed library has:

| Class | Positions | Shape |
|---|---|---|
| `PLC_DI16` | 32 | 16-channel input card; 32 terminals |
| `VFD_6P` | 6 | Drive power section; six positions |

Adding a class is a JSON file and a rebuild of the plugin; the placement code does not change. A class file names its `schema`, `id`, `name`, `class`, `family`, its `symbol` or `position_symbols`, the `designator`, `direction`, `pitch`, the `positions {count, base, style}`, the element `role`, `terminals`, `commons`, `ratings` and `desc`.

The pitch has a floor: it must be at least the symbol envelope height plus 0.12 in (3 mm). A class that violates it is refused rather than overlapped.

## Placing one

| Command | Effect |
|---|---|
| `ECAD_MODULE` | list the library: one `MODULE LIBRARY <id> …` line per class, then `MODULE LIBRARY count=<n>` |
| `ECAD_MODULE:<id>` | pick the origin, then place that class |
| `ECAD_MODULE:<id>\|<x>\|<y>[\|<tag>][\|<dir>]` | place in one shot; `dir` is `up`, `down`, `left` or `right` and overrides the class's own direction |

One line per placement, on the status line and the history channel:

    MODULE place id=PLC_DI16 at=50,40 sheet=1 positions=32/32 tag=-K1 elements=32 undo=1

`positions=` is placed over declared; `elements=` counts the element records written, one per position. `undo=1` means the whole module is **one undo group**: a single `UNDO` returns the sheet to its pre-place entity count.

`ecad_module` wraps both actions. It needs a document id, refuses when the live plugin has no `ECAD_MODULE` command, and reads the history sentence back rather than assuming success.

## One tag for the whole module

A tag already in use bumps **once, for the whole module**, to the next free number in the class designator. The history shows one allocation line carrying the position count, never one per position:

    alloc record=r1 old=-K1 new=-K2 elements=32 sheet=-
    ECAD_MODULE: tag -K1 already in use; placed as -K2

Report the tag the plugin actually used; do not echo the requested tag.

## What a position carries

Each position's placement carries `MODULE=`, `POS=` and `TERM=` beside `AT=` in its own record, plus `PPOS=` for the physical position. The values live on the placement, not on the block definition.

**Read-back limit:** no verb prints arbitrary XDATA (the AC1032 writer compresses the data section), so the module's per-position values cannot be dumped through the host. Verify a placement by its history line and by `ecad_verify`'s device/terminal counts, and treat the sheet as the record.

## Refusals and undo

Every refusal lands **before the first write**: a symbol key the library does not have (each missing key is named), a per-position symbol list that does not cover the declared count, or a class the installed build does not ship leave the sheet unchanged.

Undo undoes the entities, not the job-wide tag registry. A module placed, undone and placed again can therefore land on a new tag. Read the tag after the second placement.

## When a module is the wrong tool

A module is for a repeated, ordered run of positions under one designator. Two independent devices that happen to sit next to each other are two `ecad_place` calls with their own tags; forcing them into a module breaks the terminal and report model, which expects each device's tag to own its own elements.
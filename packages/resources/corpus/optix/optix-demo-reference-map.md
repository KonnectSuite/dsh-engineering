---
id: optix-demo-reference-map
title: Read the vendored demo applications before inventing a pattern
domain: optix
level: practitioner
basis: [generated from FactoryTalk-Optix/SMT_Demo@main and FactoryTalk-Optix/FeaturesDemo2@main, 2026-11-30]
tags: [reference, demos, netlogic, screens, style, alarms, recipes, mqtt, users]
applies_to: [optix]
rules: [OPTIX-DEMO-01, OPTIX-DEMO-02, OPTIX-DEMO-03, OPTIX-DEMO-04, OPTIX-DEMO-05]
---

# Read the vendored demo applications before inventing a pattern

Two Rockwell projects ship with this bundle as source, both MIT. `SMT_Demo` is an
Asem line: four screen resolutions, alarm grid, login, MQTT, FFT traces, and a
pick-and-place simulation. `FeaturesDemo2` is the feature catalogue: recipes against
a store, a data logger with CSV export, an alarm banner and grid, user management,
translations, reports, converters, object-oriented equipment types, and an MQTT chat.

`optix_reference` reads them. `action="list"` reports the sections and the archive
pins; `action="search"` ranks pages for words you would use in the task; `action="read"`
returns one page, split when the source is long.

## What the pages are (OPTIX-DEMO-01)

- `manifest` - per archive: repository, commit sha256, file inventory, and the class
  list with each class's exported methods.
- `netlogic` - every C# class verbatim, one page each, split into parts when long.
  This is the API surface as Rockwell uses it: `BaseNetLogic`, `Owner.Get<T>()`,
  `[ExportMethod]`, `Project.Current.GetVariable`, timer resources.
- `model` - each subsystem YAML with the `Id: g=...` lines stripped, so the shape is
  readable: `Model`, `Alarms`, `AlarmTypes`, `Loggers`, `DataStores`, `Recipes`,
  `MQTT`, `Security`, `Translations`, `Retentivity`, `OPC-UA`.
- `screens` - a generated census per screen folder: widget types and counts, the
  layout bands (top edges), the bindings with their source paths, and the templates.

The pages are evidence, not advice. They show what one team shipped in 2026; they do
not promise your Studio version accepts the same property names.

## How to use one (OPTIX-DEMO-02)

1. Name the feature in the words a session would search: `alarm banner`, `recipe
   controller`, `data logger csv`, `object oriented motor`.
2. Search, read the first part, then read the part that carries the method you need.
3. Reproduce the smallest shape into the live project with `optix_edit`, then verify
   it in the runtime - a class that compiles is not a class that runs.
4. Only then write the rest of the screen.

Do not copy a whole file. `RecipeController.cs` is 33 KB because it handles database,
edit-model, MQTT and PLC paths at once; a project that needs "save and apply a recipe"
uses two of its exported methods.

## Where the demos disagree with a fresh project (OPTIX-DEMO-03)

- Both demos carry `ProjectFiles/NetSolution/*.csproj` with a `ProjectReference` set
  that resolves against the Studio install; a fresh project created by the bridge has
  its own solution and `.references`. Copy the class file, never the project file.
- Both set more presentation engines than a starter does, and the SMT demo switches
  layouts per resolution rather than scaling one screen. That is a design choice you
  must make explicitly; `optix_render_check` measures whatever you built.
- The demos were published against Studio 1.7.4 and 1.8.0 and open on 1.8.1 through
  the upgrade dialog. A property the 1.8.1 designer refuses is a 1.8.1 refusal, not
  a mistake in the demo.

## What this does not replace (OPTIX-DEMO-04)

- The installed help through `optix_docs` is the normative description of a widget.
  The demo shows one use of it.
- `engineering_reference` carries the authored judgement: the order to build in, the
  refusals, the traps. The demo cannot tell you what went wrong on your bench.
- The online repository is still the place for an update newer than the pinned
  sha256; `optix_reference` reports the pin it shipped with.

## Provenance (OPTIX-DEMO-05)

`optix_reference action="list"` answers the two archive sha256 values and the page
count per archive. `scripts/gen-optix-reference.mjs --check` fails when a page is
missing, a slug collides, or the pins in `SOURCE.json` drift from the generator. If a
page disagrees with a live project, the live measurement wins and the page is wrong.
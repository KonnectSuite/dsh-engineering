---
id: optix-recipe-controller-shape
title: A recipe controller against a store, in the shape the demo uses
domain: optix
level: specialist
basis: [read from FeaturesDemo2 RecipeController.cs and DataStores, 2026-11-30]
tags: [recipe, store, database, netlogic, datagrid, forms]
applies_to: [optix]
rules: [OPTIX-RCS-01, OPTIX-RCS-02, OPTIX-RCS-03, OPTIX-RCS-04]
---

# A recipe controller against a store, in the shape the demo uses

`FeaturesDemo2` keeps recipes in a store and drives them from one NetLogic class with
several trigger variables. Read `netlogic/features-recipe-controller` (four parts) and
`model/features-data-stores-data-stores`, then the recipe screen census.

## The parts that matter (OPTIX-RCS-01)

- `RecipeController : BaseNetLogic` holds a `RemoteVariableSynchronizer` per scope,
  a `Store` reference, and one trigger variable per command:
  `ApplyFromDBTrigger`, `ApplyFromEditModelTrigger`, `SaveToDBTrigger`,
  `DeleteTrigger`, `ExportTrigger`, `ImportTrigger`.
- Each trigger is a Boolean the screen writes. The controller watches for a rising
  edge in `Start`'s periodic task and resets it when the work finishes.
- The controller writes the applied values into the model tags the screens bind to,
  and writes a status string the screen shows. A recipe apply that reports nothing is
  indistinguishable from one that failed.

## Why triggers instead of exported methods (OPTIX-RCS-02)

Both work. An `[ExportMethod]` is called by a button directly and returns a value the
button cannot show; a trigger variable survives a restart of the screen, can be set by
another NetLogic, and gives one place to report progress. The demo uses triggers
because the same command is reachable from the recipe editor, the operator screen and
MQTT. Pick triggers when a second caller exists; pick an export method when the button
is the only caller.

## The store, not a file (OPTIX-RCS-03)

- `DataStores/<Name>` is a store node (SQLite in the demo), with the table schema
  authored as children. A recipe is one row keyed by product name.
- Read at startup into memory, write on demand. Reading per screen open is slow and
  couples the runtime to the disk.
- Export and import are CSV paths beside the store, not a second store. The demo's
  `DataLoggerExporter` uses the same idea for logs.

## Reproducing the minimum (OPTIX-RCS-04)

1. Model: `Model/Recipe/<Field>` tags with defaults, and `Model/Recipe/<Status>`,
   `<Name>`, `<Dirty>`.
2. Store: one table with the field columns plus `Name` as the key.
3. NetLogic: `Load(name)`, `Apply()`, `Save()`, each setting a status string; a
   periodic task that only reacts to triggers.
4. Screen: a list of names, a form of `TextBox` widgets bound read-write to the tags,
   and three buttons wired to the triggers.
5. Verify: apply a different recipe, confirm the operator values change in the
   runtime, and confirm the status string says so. A form that changes the tags but
   not the status reads as a broken button.

The demo's 33 KB is mostly MQTT and PLC paths. Do not port those unless the task has
an MQTT or PLC consumer; the four states above are the recipe feature.
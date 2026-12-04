---
id: optix-equipment-types-and-behaviors
title: Equipment types, behaviour classes and instances, as the demo builds them
domain: optix
level: specialist
basis: [read from FeaturesDemo2 Types/ObjectTypes and ProjectFiles/NetSolution, 2026-11-30]
tags: [object-oriented, types, behaviours, instances, model, netlogic]
applies_to: [optix]
rules: [OPTIX-EQP-01, OPTIX-EQP-02, OPTIX-EQP-03, OPTIX-EQP-04]
---

# Equipment types, behaviour classes and instances, as the demo builds them

`FeaturesDemo2` ships the object-oriented pattern the Optix docs describe and the
designer hides behind three menus: an object type under `Types/ObjectTypes`, a C#
behaviour class whose name matches the type, and instances placed under the model.

Read `model/features-model-object-oriented-programming-object-oriented-programming`,
then `netlogic/features-my-motor-type-behavior`, then
`model/features-model-object-oriented-programming-instances-instances`.

## The three files that make one equipment type (OPTIX-EQP-01)

- `Nodes/Types/ObjectTypes/<Name>/<Name>.yaml` - the type: `Type: ObjectType`, its
  variables and their defaults, and a `Behaviour` child naming the C# class.
- `ProjectFiles/NetSolution/<Name>.cs` - the behaviour: `public class <Name> :
  BaseNetLogic`, reading its own variables through `Owner`, exporting methods for
  the screen to call.
- `Nodes/Model/.../<Instance>/<Instance>.yaml` - an instance whose `Type:` is the
  object type and whose `Children` override the defaults.

Instances are not copies of the type's YAML; they carry a type reference and only
what they change. A reader that follows only `Children` sees an empty instance.

## Creating one through the bridge (OPTIX-EQP-02)

1. `optix_edit` `create_type` under `Types/ObjectTypes` with the variable set, or
   `convert_to_type` on an object already shaped correctly.
2. Write the behaviour class into `ProjectFiles/NetSolution/`, then `optix_build`.
3. Restart Studio before the methods appear on the type - a class compiled after the
   type node existed does not re-materialise its `[ExportMethod]` children in the
   same session. This is the same rule as a NetLogic node in `runtime-csharp`.
4. Place instances with `create_object` naming the type, then set only the overrides.

A `MotorWithBehavior` type in the demo is the counter-example worth reading: it
carries a behaviour without being a pure data type, and the instances still work.

## What the demos prove, and what they do not (OPTIX-EQP-03)

- 44 object types and 44 UI template pages in `FeaturesDemo2` - the pattern scales
  when the type list is generated from a spreadsheet, which is how the demo keeps
  them consistent.
- The SMT line uses the same idea for stations: five station objects with a shared
  state variable set, driven by one behaviour class.
- Neither demo proves a type survives a version upgrade with a changed behaviour
  signature. Treat an in-place behaviour change as a schema migration: create the new
  type, migrate instances, delete the old one.

## The refusal a session hits first (OPTIX-EQP-04)

`create_object` with `object_type: "Screen"` creates an instance and the runtime
renders nothing; a screen must be an `ObjectType` whose proxy is `ScreenType`
(`POST /bridge/ui/widget?screen=<folder>&name=<Name>&type=Screen`). The same trap
exists for equipment: a type created as an object looks correct in the tree and has
no behaviour. Check `dotnet_type` and the presence of a `Behaviour` child before
placing instances.
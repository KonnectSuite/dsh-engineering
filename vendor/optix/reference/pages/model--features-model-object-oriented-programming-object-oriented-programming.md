# Nodes/Model/ObjectOrientedProgramming/ObjectOrientedProgramming.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/ObjectOrientedProgramming/ObjectOrientedProgramming.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 4
- Most common types: BaseDataVariableType 2, BaseObjectType 1

```yaml
Name: ObjectOrientedProgramming
Type: FolderType
Children:
- Name: CustomMotor
  Supertype: BaseObjectType
  Children:
  - Name: Running
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: Mode
    Type: BaseDataVariableType
    DataType: Boolean
- File: Instances/Instances.yaml
```


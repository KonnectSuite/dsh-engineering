# Nodes/Model/OPCUA/CallMethodsFromOPC/Type/Type.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/OPCUA/CallMethodsFromOPC/Type/Type.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 4
- Most common types: BaseDataVariableType 1, BaseObjectType 1

```yaml
Name: Type
Type: FolderType
Children:
- Name: MotorWithBehavior
  Supertype: BaseObjectType
  Children:
  - Name: Running
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Method
    Name: StartMotor
  - Class: Method
    Name: StopMotor
```


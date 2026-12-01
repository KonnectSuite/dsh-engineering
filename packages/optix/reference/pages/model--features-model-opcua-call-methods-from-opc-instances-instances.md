# Nodes/Model/OPCUA/CallMethodsFromOPC/Instances/Instances.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/OPCUA/CallMethodsFromOPC/Instances/Instances.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 12
- Most common types: BaseDataVariableType 3, MotorWithBehavior 3

```yaml
Name: Instances
Type: FolderType
Children:
- Name: MotorWithBehavior1
  Type: MotorWithBehavior
  Children:
  - Name: Running
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Reference
    Target: g=399dcdca44aad4daeae55a0eb34148d8
    Direction: Forward
  - Class: Reference
    Target: g=d528e977e3aade525bdf35fcb87b836b
    Direction: Forward
- Name: MotorWithBehavior2
  Type: MotorWithBehavior
  Children:
  - Name: Running
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Reference
    Target: g=399dcdca44aad4daeae55a0eb34148d8
    Direction: Forward
  - Class: Reference
    Target: g=d528e977e3aade525bdf35fcb87b836b
    Direction: Forward
- Name: MotorWithBehavior3
  Type: MotorWithBehavior
  Children:
  - Name: Running
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Reference
    Target: g=399dcdca44aad4daeae55a0eb34148d8
    Direction: Forward
  - Class: Reference
    Target: g=d528e977e3aade525bdf35fcb87b836b
    Direction: Forward
```


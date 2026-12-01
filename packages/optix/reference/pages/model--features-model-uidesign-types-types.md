# Nodes/Model/UIDesign/Types/Types.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/UIDesign/Types/Types.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 9
- Most common types: BaseDataVariableType 3, BaseObjectType 2

```yaml
Name: Types
Type: FolderType
Children:
- Name: MyMotorType
  Supertype: BaseObjectType
  DisplayName: {"NamespaceIndex":8,"TextId":"CustomMotor"}
  Children:
  - Name: Speed
    Type: BaseDataVariableType
    DataType: Int32
  - Name: Status
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Method
    Name: StartMotor
  - Class: Method
    Name: StopMotor
- Name: MyValveType
  Supertype: BaseObjectType
  Children:
  - Name: Status
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Method
    Name: CloseValve
  - Class: Method
    Name: OpenValve
```


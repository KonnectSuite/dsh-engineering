# Nodes/Model/UIDesign/Instances/Instances.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/UIDesign/Instances/Instances.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 23
- Most common types: BaseDataVariableType 8, MyMotorType 3, MyValveType 2

```yaml
Name: Instances
Type: FolderType
Children:
- Name: MyMotorType1
  Type: MyMotorType
  DisplayName: {"NamespaceIndex":8,"TextId":"InputConveyorMotor"}
  Children:
  - Name: Speed
    Type: BaseDataVariableType
    DataType: Int32
    Value: 75
  - Name: Status
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Reference
    Target: g=1dcfc134cf444ba164ae8bc658c07d02
    Direction: Forward
  - Class: Reference
    Target: g=db23d52901fe2247858f4ce33d1922ff
    Direction: Forward
- Name: MyMotorType2
  Type: MyMotorType
  DisplayName: {"NamespaceIndex":8,"TextId":"OutputConveyorMotor"}
  Children:
  - Name: Speed
    Type: BaseDataVariableType
    DataType: Int32
    Value: 60
  - Name: Status
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Reference
    Target: g=1dcfc134cf444ba164ae8bc658c07d02
    Direction: Forward
  - Class: Reference
    Target: g=db23d52901fe2247858f4ce33d1922ff
    Direction: Forward
- Name: MyValveType1
  Type: MyValveType
  DisplayName: {"NamespaceIndex":8,"TextId":"TankInputValve"}
  Children:
  - Name: Status
    Type: BaseDataVariableType
    DataType: Boolean
    Value: true
  - Class: Reference
    Target: g=9f6908bf00c8a841f2ed7dc69e081233
    Direction: Forward
  - Class: Reference
    Target: g=dc034e7f93f9cbb0a21c090a7a3f7695
    Direction: Forward
- Name: MyMotorType3
  Type: MyMotorType
  DisplayName: {"NamespaceIndex":8,"TextId":"AgitatorMotor"}
  Children:
  - Name: Speed
    Type: BaseDataVariableType
    DataType: Int32
    Value: 35
  - Name: Status
    Type: BaseDataVariableType
    DataType: Boolean
    Value: true
  - Class: Reference
    Target: g=1dcfc134cf444ba164ae8bc658c07d02
    Direction: Forward
  - Class: Reference
    Target: g=db23d52901fe2247858f4ce33d1922ff
    Direction: Forward
- Name: MyValveType2
  Type: MyValveType
  DisplayName: {"NamespaceIndex":8,"TextId":"TankOutputValve"}
  Children:
  - Name: Status
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Reference
    Target: g=9f6908bf00c8a841f2ed7dc69e081233
    Direction: Forward
  - Class: Reference
    Target: g=dc034e7f93f9cbb0a21c090a7a3f7695
    Direction: Forward
```


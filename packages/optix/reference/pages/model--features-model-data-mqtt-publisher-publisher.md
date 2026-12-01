# Nodes/Model/Data/MQTT/Publisher/Publisher.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/Data/MQTT/Publisher/Publisher.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 9
- Most common types: BaseDataVariableType 3, BaseVariableType 3, DynamicLink 3

```yaml
Name: Publisher
Type: FolderType
Children:
- Name: Sin
  Type: BaseDataVariableType
  DataType: Int32
  Children:
  - Name: DynamicLink
    Type: DynamicLink
    DataType: NodePath
    Value: "../../../../../NetLogic/TrendVariablesSimulator/iSin"
    Children:
    - Name: Mode
      Type: BaseVariableType
      DataType: DynamicLinkMode
      Value: 2
- Name: Cos
  Type: BaseDataVariableType
  DataType: Int32
  Children:
  - Name: DynamicLink
    Type: DynamicLink
    DataType: NodePath
    Value: "../../../../../NetLogic/TrendVariablesSimulator/iCos"
    Children:
    - Name: Mode
      Type: BaseVariableType
      DataType: DynamicLinkMode
      Value: 2
- Name: Ramp
  Type: BaseDataVariableType
  DataType: Int32
  Children:
  - Name: DynamicLink
    Type: DynamicLink
    DataType: NodePath
    Value: "../../../../../NetLogic/TrendVariablesSimulator/iRamp"
    Children:
    - Name: Mode
      Type: BaseVariableType
      DataType: DynamicLinkMode
      Value: 2
```


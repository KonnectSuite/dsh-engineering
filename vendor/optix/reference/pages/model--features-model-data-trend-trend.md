# Nodes/Model/Data/Trend/Trend.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/Data/Trend/Trend.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 12
- Most common types: BaseDataVariableType 6, BaseVariableType 3, DynamicLink 3

```yaml
Name: Trend
Type: FolderType
Children:
- Name: Variable1
  Type: BaseDataVariableType
  DataType: Int32
  Children:
  - Name: DynamicLink
    Type: DynamicLink
    DataType: NodePath
    Value: "../../../../NetLogic/TrendVariablesSimulator/iSin"
    Children:
    - Name: Mode
      Type: BaseVariableType
      DataType: DynamicLinkMode
      Value: 2
- Name: Variable2
  Type: BaseDataVariableType
  DataType: Int32
  Children:
  - Name: DynamicLink
    Type: DynamicLink
    DataType: NodePath
    Value: "../../../../NetLogic/TrendVariablesSimulator/iCos"
    Children:
    - Name: Mode
      Type: BaseVariableType
      DataType: DynamicLinkMode
      Value: 2
- Name: Variable3
  Type: BaseDataVariableType
  DataType: Int32
  Children:
  - Name: DynamicLink
    Type: DynamicLink
    DataType: NodePath
    Value: "../../../../NetLogic/TrendVariablesSimulator/iRamp"
    Children:
    - Name: Mode
      Type: BaseVariableType
      DataType: DynamicLinkMode
      Value: 2
- Name: DateTime
  Type: BaseDataVariableType
  DataType: DateTime
  Value: "2021-01-01T09:30:00.0000000"
- Name: DateTimeQuery
  Type: BaseDataVariableType
  DataType: DateTime
  Value: "2021-01-01T09:30:00.0000000"
- Name: TimeWindow
  Type: BaseDataVariableType
  DataType: Duration
  Value: "0:00:01:00.0000000"
```


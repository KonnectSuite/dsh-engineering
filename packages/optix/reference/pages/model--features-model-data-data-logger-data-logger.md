# Nodes/Model/Data/DataLogger/DataLogger.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/Data/DataLogger/DataLogger.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 14
- Most common types: BaseDataVariableType 7, BaseVariableType 3, DynamicLink 3, RangeType 1

```yaml
Name: DataLogger
Type: FolderType
Children:
- Name: dataloggerVariable1
  Type: BaseDataVariableType
  DataType: Int32
  Children:
  - Name: DynamicLink
    Type: DynamicLink
    DataType: NodePath
    Value: "../../../../NetLogic/DataloggerVariablesSimulator/iSin"
    Children:
    - Name: Mode
      Type: BaseVariableType
      DataType: DynamicLinkMode
      Value: 2
- Name: dataloggerVariable2
  Type: BaseDataVariableType
  DataType: Int32
  Children:
  - Name: DynamicLink
    Type: DynamicLink
    DataType: NodePath
    Value: "../../../../NetLogic/DataloggerVariablesSimulator/iCos"
    Children:
    - Name: Mode
      Type: BaseVariableType
      DataType: DynamicLinkMode
      Value: 2
- Name: dataloggerVariable3
  Type: BaseDataVariableType
  DataType: Int32
  Children:
  - Name: ns=0;EURange
    Type: RangeType
    DataType: Range
    Children:
    - Name: Low
      Type: BaseDataVariableType
      DataType: Double
    - Name: High
      Type: BaseDataVariableType
      DataType: Double
      Value: 100.0
    - Name: Constrain
      Type: BaseDataVariableType
      DataType: Boolean
      Value: true
  - Name: DynamicLink
    Type: DynamicLink
    DataType: NodePath
    Value: "../../../../NetLogic/DataloggerVariablesSimulator/iRamp"
    Children:
    - Name: Mode
      Type: BaseVariableType
      DataType: DynamicLinkMode
      Value: 2
- Name: FolderPath
  Type: BaseDataVariableType
  DataType: AbsoluteResourceUri
  Value: "%PROJECTDIR%\\CSV"
```


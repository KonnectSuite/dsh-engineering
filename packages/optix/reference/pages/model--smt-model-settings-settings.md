# Nodes/Model/Settings/Settings.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/Model/Settings/Settings.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (FolderType)
- Nodes: 24
- Most common types: BaseDataVariableType 15, AnalogItemType 3, EUInformationType 3, RangeType 3

```yaml
Name: Settings
Type: FolderType
Children:
- Name: AnalogVariable3
  Type: AnalogItemType
  DataType: Float
  DisplayName: {"NamespaceIndex":22,"TextId":"Option"}
  Value: 0.27000001072883606
  Children:
  - Name: EURange
    Type: RangeType
    DataType: Range
    Children:
    - Name: Low
      Type: BaseDataVariableType
      DataType: Double
    - Name: High
      Type: BaseDataVariableType
      DataType: Double
      Value: 1.0
  - Name: EngineeringUnits
    Type: EUInformationType
    DataType: EUInformation
    Children:
    - Name: UnitId
      Type: BaseDataVariableType
      DataType: Int32
      Value: 5066817
    - Name: DisplayName
      Type: BaseDataVariableType
      DataType: LocalizedText
    - Name: Description
      Type: BaseDataVariableType
      DataType: LocalizedText
- Name: AnalogVariable2
  Type: AnalogItemType
  DataType: Float
  DisplayName: {"NamespaceIndex":22,"TextId":"Cleaning"}
  Value: 0.11999999731779099
  Children:
  - Name: EURange
    Type: RangeType
    DataType: Range
    Children:
    - Name: Low
      Type: BaseDataVariableType
      DataType: Double
    - Name: High
      Type: BaseDataVariableType
      DataType: Double
      Value: 0.2
  - Name: EngineeringUnits
    Type: EUInformationType
    DataType: EUInformation
    Children:
    - Name: UnitId
      Type: BaseDataVariableType
      DataType: Int32
      Value: 5066817
    - Name: DisplayName
      Type: BaseDataVariableType
      DataType: LocalizedText
    - Name: Description
      Type: BaseDataVariableType
      DataType: LocalizedText
- Name: AnalogVariable1
  Type: AnalogItemType
  DataType: Float
  DisplayName: {"NamespaceIndex":22,"TextId":"Vacuum"}
  Children:
  - Name: EURange
    Type: RangeType
    DataType: Range
    Children:
    - Name: Low
      Type: BaseDataVariableType
      DataType: Double
      Value: -100.0
    - Name: High
      Type: BaseDataVariableType
      DataType: Double
  - Name: EngineeringUnits
    Type: EUInformationType
    DataType: EUInformation
    Children:
    - Name: UnitId
      Type: BaseDataVariableType
      DataType: Int32
      Value: 4935745
    - Name: DisplayName
      Type: BaseDataVariableType
      DataType: LocalizedText
    - Name: Description
      Type: BaseDataVariableType
      DataType: LocalizedText
```


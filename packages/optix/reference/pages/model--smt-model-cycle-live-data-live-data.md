# Nodes/Model/Cycle/LiveData/LiveData.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/Model/Cycle/LiveData/LiveData.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (FolderType)
- Nodes: 29
- Most common types: BaseDataVariableType 25, RangeType 4

```yaml
Name: LiveData
Type: FolderType
Children:
- Name: OvenTemperature1
  Type: BaseDataVariableType
  DataType: Int32
  Value: 120
- Name: OvenTemperature2
  Type: BaseDataVariableType
  DataType: Int32
  Value: 175
- Name: OvenTemperature3
  Type: BaseDataVariableType
  DataType: Int32
  Value: 220
- Name: OvenTemperature4
  Type: BaseDataVariableType
  DataType: Int32
  Value: 90
- Name: OvenTemperature5
  Type: BaseDataVariableType
  DataType: Int32
  Value: 30
- Name: PickPlaceProgress1
  Type: BaseDataVariableType
  DataType: Int32
- Name: PickPlaceProgress2
  Type: BaseDataVariableType
  DataType: Int32
- Name: PickPlaceProgress3
  Type: BaseDataVariableType
  DataType: Int32
- Name: PickPlaceOverall
  Type: BaseDataVariableType
  DataType: Int32
- Name: ReelCounter1
  Type: BaseDataVariableType
  DataType: Int32
  Value: 10000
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
      Value: 10000.0
    - Name: Constrain
      Type: BaseDataVariableType
      DataType: Boolean
      Value: true
- Name: ReelCounter2
  Type: BaseDataVariableType
  DataType: Int32
  Value: 10000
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
      Value: 10000.0
    - Name: Constrain
      Type: BaseDataVariableType
      DataType: Boolean
      Value: true
- Name: ReelCounter3
  Type: BaseDataVariableType
  DataType: Int32
  Value: 10000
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
      Value: 10000.0
    - Name: Constrain
      Type: BaseDataVariableType
      DataType: Boolean
      Value: true
- Name: ReelCounter4
  Type: BaseDataVariableType
  DataType: Int32
  Value: 10000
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
      Value: 10000.0
    - Name: Constrain
      Type: BaseDataVariableType
      DataType: Boolean
      Value: true
```


# Nodes/Alarms/Alarms.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Alarms/Alarms.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (AlarmsCategoryFolder)
- Nodes: 60
- Most common types: BaseDataVariableType 16, BaseVariableType 3, DynamicLink 3, OffNormalAlarmController 2, ExclusiveLevelAlarmController 1

```yaml
Name: Alarms
Type: AlarmsCategoryFolder
Children:
- Name: VoltageAnomaly
  Type: OffNormalAlarmController
  Children:
  - Name: NormalStateValue
    Type: BaseDataVariableType
    DataType: Double
  - Name: InputValue
    Type: BaseDataVariableType
    DataType: Double
    Children:
    - Name: DynamicLink
      Type: DynamicLink
      DataType: NodePath
      Value: "../../../Model/Alarms/Voltage"
      Children:
      - Name: Mode
        Type: BaseVariableType
        DataType: DynamicLinkMode
        Value: 2
  - Name: LastEvent
    Type: BaseDataVariableType
    DataType: BaseDataType
    ValueRank: OneDimension
    ArrayDimensions: [0]
  - Class: Reference
    Target: ns=19;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=83
    Direction: Forward
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":8,"TextId":"A001V"}
  - Name: Severity
    Type: BaseDataVariableType
    DataType: UInt16
    Value: 300
  - Class: Reference
    Target: ns=19;i=130
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=132
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=135
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=146
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=148
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=150
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=152
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=154
    Direction: Forward
- Name: LowPressure
  Type: OffNormalAlarmController
  Children:
  - Name: NormalStateValue
    Type: BaseDataVariableType
    DataType: Double
  - Name: InputValue
    Type: BaseDataVariableType
    DataType: Double
    Children:
    - Name: DynamicLink
      Type: DynamicLink
      DataType: NodePath
      Value: "../../../Model/Alarms/Pressure"
      Children:
      - Name: Mode
        Type: BaseVariableType
        DataType: DynamicLinkMode
        Value: 2
  - Name: LastEvent
    Type: BaseDataVariableType
    DataType: BaseDataType
    ValueRank: OneDimension
    ArrayDimensions: [0]
  - Class: Reference
    Target: ns=19;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=83
    Direction: Forward
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":8,"TextId":"A001P"}
  - Name: Severity
    Type: BaseDataVariableType
    DataType: UInt16
    Value: 600
  - Class: Reference
    Target: ns=19;i=130
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=132
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=135
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=146
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=148
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=150
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=152
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=154
    Direction: Forward
- Name: HighTemperature
  Type: ExclusiveLevelAlarmController
  Children:
  - Name: InputValue
    Type: BaseDataVariableType
    DataType: Double
    Children:
    - Name: DynamicLink
      Type: DynamicLink
      DataType: NodePath
      Value: "../../../Model/Alarms/Temperature"
      Children:
      - Name: Mode
        Type: BaseVariableType
        DataType: DynamicLinkMode
        Value: 2
  - Name: LastEvent
    Type: BaseDataVariableType
    DataType: BaseDataType
    ValueRank: OneDimension
    ArrayDimensions: [0]
  - Class: Reference
    Target: ns=19;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=83
    Direction: Forward
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":8,"TextId":"A001T"}
  - Name: Severity
    Type: BaseDataVariableType
    DataType: UInt16
    Value: 900
  - Name: HighLimit
    Type: BaseDataVariableType
    DataType: Double
    Value: 75.0
  - Name: AutoConfirm
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Reference
    Target: ns=19;i=130
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=132
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=135
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=146
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=148
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=150
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=152
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=154
    Direction: Forward
- File: AlarmsWithArea/AlarmsWithArea.yaml
- File: RuntimeAlarms/RuntimeAlarms.yaml
```


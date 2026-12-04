# Nodes/Alarms/AlarmsWithArea/AlarmsWithArea.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Alarms/AlarmsWithArea/AlarmsWithArea.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 137
- Most common types: BaseDataVariableType 40, BaseVariableType 6, DigitalAlarmWithAreaType 6, DynamicLink 6, GeneratesEvent 1, OffNormalAlarmController 1
- Part 1 of 2: the file continues in the next page.

```yaml
Name: AlarmsWithArea
Type: FolderType
Children:
- Name: DigitalAlarmWithAreaType
  Supertype: OffNormalAlarmController
  Children:
  - Class: Reference
    Target: ns=19;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=83
    Direction: Forward
  - Name: NormalStateValue
    Type: BaseDataVariableType
    DataType: Double
  - Name: InputValue
    Type: BaseDataVariableType
    DataType: Double
  - Name: LastEvent
    Type: BaseDataVariableType
    DataType: BaseDataType
    ValueRank: OneDimension
    ArrayDimensions: [0]
  - Name: Area
    Type: BaseDataVariableType
    DataType: String
    Value: "0"
  - Class: Reference
    Type: GeneratesEvent
    Target: g=cb7b11436db2cbf5101ebc1be628a6a6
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
- Name: DigitalAlarmWithArea1
  Type: DigitalAlarmWithAreaType
  Children:
  - Class: Reference
    Target: ns=19;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=83
    Direction: Forward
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
      Value: "../../../../Model/Alarms/Area/Alarm1"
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
  - Name: Area
    Type: BaseDataVariableType
    DataType: String
    Value: "Zone1"
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":8,"TextId":"Alarm1"}
  - Name: Severity
    Type: BaseDataVariableType
    DataType: UInt16
    Value: 400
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
- Name: DigitalAlarmWithArea2
  Type: DigitalAlarmWithAreaType
  Children:
  - Class: Reference
    Target: ns=19;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=83
    Direction: Forward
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
      Value: "../../../../Model/Alarms/Area/Alarm2"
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
  - Name: Area
    Type: BaseDataVariableType
    DataType: String
    Value: "Zone1"
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":8,"TextId":"Alarm2"}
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
- Name: DigitalAlarmWithArea3
  Type: DigitalAlarmWithAreaType
  Children:
  - Class: Reference
    Target: ns=19;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=83
    Direction: Forward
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
      Value: "../../../../Model/Alarms/Area/Alarm3"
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
  - Name: Area
    Type: BaseDataVariableType
    DataType: String
    Value: "Zone2"
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":8,"TextId":"Alarm3"}
  - Name: Severity
    Type: BaseDataVariableType
    DataType: UInt16
    Value: 400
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
- Name: DigitalAlarmWithArea4
  Type: DigitalAlarmWithAreaType
  Children:
  - Class: Reference
    Target: ns=19;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=83
    Direction: Forward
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
      Value: "../../../../Model/Alarms/Area/Alarm4"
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
  - Name: Area
    Type: BaseDataVariableType
    DataType: String
    Value: "Zone2"
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":8,"TextId":"Alarm4"}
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
- Name: DigitalAlarmWithArea5
  Type: DigitalAlarmWithAreaType
  Children:
  - Class: Reference
    Target: ns=19;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=19;i=83
    Direction: Forward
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
      Value: "../../../../Model/Alarms/Area/Alarm5"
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
  - Name: Area
    Type: BaseDataVariableType
    DataType: String
    Value: "Zone3"
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":8,"TextId":"Alarm5"}
```


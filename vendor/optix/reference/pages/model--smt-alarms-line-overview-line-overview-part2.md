# Nodes/Alarms/LineOverview/LineOverview.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/Alarms/LineOverview/LineOverview.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (FolderType)
- Nodes: 177
- Most common types: BaseDataVariableType 51, BaseVariableType 9, DynamicLink 9, OffNormalAlarmController 9
- Part 2 of 2: the file continues in the next page.

```yaml
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":22,"TextId":"textAlarm6"}
  - Name: Active
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Class: Reference
    Target: ns=11;i=130
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=132
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=135
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=146
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=148
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=150
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=152
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=154
    Direction: Forward
- Name: DigitalAlarm7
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
      Value: "../../../../Model/Alarms/DemoA/Variable7"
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
    Target: ns=11;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=83
    Direction: Forward
  - Name: Severity
    Type: BaseDataVariableType
    DataType: UInt16
    Value: 2
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":22,"TextId":"textAlarm7"}
  - Name: Active
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Class: Reference
    Target: ns=11;i=130
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=132
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=135
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=146
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=148
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=150
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=152
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=154
    Direction: Forward
- Name: DigitalAlarm8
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
      Value: "../../../../Model/Alarms/DemoA/Variable8"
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
    Target: ns=11;i=81
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=83
    Direction: Forward
  - Name: Severity
    Type: BaseDataVariableType
    DataType: UInt16
    Value: 3
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":22,"TextId":"textAlarm8"}
  - Name: Active
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Class: Reference
    Target: ns=11;i=130
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=132
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=135
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=146
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=148
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=150
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=152
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=154
    Direction: Forward
- Name: DigitalAlarm9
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
      Value: "../../../../Model/Alarms/DemoA/Variable9"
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
  - Name: Severity
    Type: BaseDataVariableType
    DataType: UInt16
    Value: 3
  - Class: Reference
    Target: ns=11;i=83
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=82
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=81
    Direction: Forward
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":22,"TextId":"textAlarm9"}
  - Name: Active
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Class: Reference
    Target: ns=11;i=130
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=132
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=135
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=146
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=148
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=150
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=152
    Direction: Forward
  - Class: Reference
    Target: ns=11;i=154
    Direction: Forward
```


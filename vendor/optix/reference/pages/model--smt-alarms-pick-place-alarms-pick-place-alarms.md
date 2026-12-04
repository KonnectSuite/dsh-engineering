# Nodes/Alarms/PickPlaceAlarms/PickPlaceAlarms.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/Alarms/PickPlaceAlarms/PickPlaceAlarms.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (FolderType)
- Nodes: 160
- Most common types: BaseDataVariableType 48, BaseVariableType 8, DynamicLink 8, OffNormalAlarmController 8
- Part 1 of 2: the file continues in the next page.

```yaml
Name: PickPlaceAlarms
Type: FolderType
Children:
- Name: WarningPP1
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
      Value: "../../../../Model/Alarms/WarningPP1"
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
  - Name: Active
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":22,"TextId":"Pick and place reel low material"}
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
- Name: WarningPP2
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
      Value: "../../../../Model/Alarms/WarningPP2"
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
  - Name: Active
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":22,"TextId":"Pick and place reel low material"}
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
- Name: WarningPP3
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
      Value: "../../../../Model/Alarms/WarningPP3"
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
  - Name: Active
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":22,"TextId":"Pick and place reel low material"}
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
- Name: WarningPP4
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
      Value: "../../../../Model/Alarms/WarningPP4"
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
  - Name: Active
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":22,"TextId":"Pick and place reel low material"}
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
- Name: ErrorPP1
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
      Value: "../../../../Model/Alarms/ErrorPP1"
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
  - Name: Active
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Name: Message
    Type: BaseDataVariableType
    DataType: LocalizedText
    Value: {"NamespaceIndex":22,"TextId":"Pick and place reel material ended"}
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
- Name: ErrorPP2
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
      Value: "../../../../Model/Alarms/ErrorPP2"
      Children:
      - Name: Mode
        Type: BaseVariableType
        DataType: DynamicLinkMode
        Value: 2
  - Name: LastEvent
    Type: BaseDataVariableType
    DataType: BaseDataType
```


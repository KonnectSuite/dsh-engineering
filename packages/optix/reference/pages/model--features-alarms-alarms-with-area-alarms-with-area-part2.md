# Nodes/Alarms/AlarmsWithArea/AlarmsWithArea.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Alarms/AlarmsWithArea/AlarmsWithArea.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 137
- Most common types: BaseDataVariableType 40, BaseVariableType 6, DigitalAlarmWithAreaType 6, DynamicLink 6, GeneratesEvent 1, OffNormalAlarmController 1
- Part 2 of 2: the file continues in the next page.

```yaml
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
- Name: DigitalAlarmWithArea6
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
      Value: "../../../../Model/Alarms/Area/Alarm6"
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
    Value: {"NamespaceIndex":8,"TextId":"Alarm6"}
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
```


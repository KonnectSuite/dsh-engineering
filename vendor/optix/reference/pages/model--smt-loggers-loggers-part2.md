# Nodes/Loggers/Loggers.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/Loggers/Loggers.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (LoggersCategoryFolder)
- Nodes: 97
- Most common types: BaseDataVariableType 19, DynamicLink 15, EventFieldPath 14, EventFieldToLog 14, BaseVariableType 9, PropertyType 9, BaseObjectType 8, NodePointer 4
- Part 2 of 2: the file continues in the next page.

```yaml
    Type: BaseObjectType
    Children:
    - Name: EventTypeId
      Type: BaseDataVariableType
      DataType: NodeId
    - Name: Message
      Type: BaseDataVariableType
      DataType: LocalizedText
    - Name: ModuleName
      Type: BaseDataVariableType
      DataType: String
    - Name: Time
      Type: BaseDataVariableType
      DataType: UtcTime
    - Name: Level
      Type: BaseDataVariableType
      DataType: LogLevel
  - Name: EventFieldsToLog
    Type: BaseObjectType
    Children:
    - Name: Message
      Type: EventFieldToLog
      DataType: LocalizedText
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/Message"
    - Name: ModuleName
      Type: EventFieldToLog
      DataType: String
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/ModuleName"
    - Name: Time
      Type: EventFieldToLog
      DataType: UtcTime
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/Time"
    - Name: Level
      Type: EventFieldToLog
      DataType: LogLevel
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/Level"
```


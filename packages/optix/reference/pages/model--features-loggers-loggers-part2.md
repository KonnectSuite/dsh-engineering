# Nodes/Loggers/Loggers.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Loggers/Loggers.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (LoggersCategoryFolder)
- Nodes: 236
- Most common types: PropertyType 60, BaseDataVariableType 36, DynamicLink 32, EventFieldPath 20, EventFieldToLog 20, BaseVariableType 18, BaseObjectType 12, NodePointer 10
- Part 2 of 3: the file continues in the next page.

```yaml
      Value: "0:ClientUserId"
    - Name: Status
      Type: EventFieldPath
      DataType: NodePath
      Value: "0:Status"
    - Name: MethodId
      Type: EventFieldPath
      DataType: NodePath
      Value: "0:MethodId"
    - Name: RecipeName
      Type: EventFieldPath
      DataType: NodePath
      Value: "29:RecipeName"
    - Name: LocalTime
      Type: EventFieldPath
      DataType: NodePath
      Value: "0:LocalTime"
    - Name: SourceName
      Type: EventFieldPath
      DataType: NodePath
      Value: "/0:SourceName"
    - Name: NewValue
      Type: EventFieldPath
      DataType: NodePath
      Value: "/0:NewValue"
    - Name: OldValue
      Type: EventFieldPath
      DataType: NodePath
      Value: "/0:OldValue"
    - Name: SourceNode
      Type: EventFieldPath
      DataType: NodePath
      Value: "/0:SourceNode"
  - Name: EventArguments
    Type: BaseObjectType
    Children:
    - Name: EventTypeId
      Type: BaseDataVariableType
      DataType: NodeId
    - Name: Time
      Type: BaseDataVariableType
      DataType: UtcTime
    - Name: ClientUserId
      Type: BaseDataVariableType
      DataType: String
    - Name: Status
      Type: BaseDataVariableType
      DataType: Boolean
    - Name: MethodId
      Type: BaseDataVariableType
      DataType: NodeId
    - Name: RecipeName
      Type: BaseDataVariableType
      DataType: String
    - Name: LocalTime
      Type: BaseDataVariableType
      DataType: TimeZoneDataType
    - Name: SourceName
      Type: BaseDataVariableType
      DataType: String
    - Name: NewValue
      Type: BaseDataVariableType
      DataType: BaseDataType
    - Name: OldValue
      Type: BaseDataVariableType
      DataType: BaseDataType
    - Name: SourceNode
      Type: BaseDataVariableType
      DataType: NodeId
  - Name: EventFieldsToLog
    Type: BaseObjectType
    Children:
    - Name: EventType
      Type: EventFieldToLog
      DataType: String
      ValueRank: Any
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/EventTypeId@BrowseName"
    - Name: SourceName
      Type: EventFieldToLog
      DataType: String
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/SourceName"
    - Name: Time
      Type: EventFieldToLog
      DataType: UtcTime
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/Time"
    - Name: ClientUserId
      Type: EventFieldToLog
      DataType: String
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/ClientUserId"
    - Name: Status
      Type: EventFieldToLog
      DataType: LocalizedText
      Value: {"LocaleId":"en-US","Text":"0"}
      Children:
      - Name: KeyValueConverter1
        Type: ValueMapConverter
        Children:
        - Name: Source
          Type: BaseDataVariableType
          DataType: BaseDataType
          ReferenceType: HasSource
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "../../../../EventArguments/Status"
        - Name: ns=2;Pairs
          Type: BaseObjectType
          Children:
          - Name: Pair
            Type: ValueMapPair
            Children:
            - Name: Key
              Type: BaseDataVariableType
              DataType: Boolean
            - Name: Value
              Type: BaseDataVariableType
              DataType: LocalizedText
              Value: {"NamespaceIndex":8,"TextId":"Failed"}
          - Name: Pair1
            Type: ValueMapPair
            Children:
            - Name: Key
              Type: BaseDataVariableType
              DataType: Boolean
              Value: true
            - Name: Value
              Type: BaseDataVariableType
              DataType: LocalizedText
              Value: {"NamespaceIndex":8,"TextId":"Success"}
    - Name: MethodName
      Type: EventFieldToLog
      DataType: String
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/MethodId@BrowseName"
    - Name: RecipeName
      Type: EventFieldToLog
      DataType: String
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/RecipeName"
    - Name: LocalTime
      Type: EventFieldToLog
      DataType: DateTime
      ValueRank: Any
      Children:
      - Name: ExpressionEvaluator1
        Type: ExpressionEvaluator
        Children:
        - Name: Expression
          Type: BaseDataVariableType
          DataType: String
          ReferenceType: HasParameter
          Value: "{0} + {1}"
        - Name: ns=2;Source0
          Type: BaseDataVariableType
          DataType: BaseDataType
          ReferenceType: HasSource
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "../../../../EventArguments/Time"
        - Name: ns=2;Source1
          Type: BaseDataVariableType
          DataType: BaseDataType
          ReferenceType: HasSource
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "../../../../EventArguments/LocalTime"
    - Name: ValueChange
      Type: EventFieldToLog
      DataType: String
      ValueRank: Any
      Children:
      - Name: StringFormatter1
        Type: StringFormatter
        Children:
        - Name: Format
          Type: BaseDataVariableType
          DataType: LocalizedText
          ReferenceType: HasParameter
          Value: {"LocaleId":"en-US","Text":"{0} to {1}"}
        - Name: ns=2;Source0
          Type: BaseDataVariableType
          DataType: BaseDataType
          ReferenceType: HasSource
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "../../../../EventArguments/OldValue"
        - Name: ns=2;Source1
          Type: BaseDataVariableType
          DataType: BaseDataType
          ReferenceType: HasSource
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "../../../../EventArguments/NewValue"
    - Name: SourceNode
      Type: EventFieldToLog
      DataType: String
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../EventArguments/SourceNode@BrowseName"
- Name: TransitionedEventLogger
  Type: DataLogger
  Children:
  - Name: SamplingMode
    Type: PropertyType
    DataType: ns=23;SamplingModeEnum
  - Name: Store
    Type: NodePointer
    DataType: NodeId
    Value: "/Objects/FeaturesDemo2/DataStores/EmbeddedDatabase"
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/Store"
  - Name: VariablesToLog
    Type: BaseObjectType
    Children:
    - Name: OnChangeVariable
      Type: VariableToLog
      DataType: BaseDataType
      Children:
      - Name: LastValue
        Type: PropertyType
        DataType: BaseDataType
        AccessLevel: Read
      - Name: Timestamp
        Type: PropertyType
        DataType: UtcTime
        AccessLevel: Read
      - Name: LastOperationCode
        Type: PropertyType
        DataType: StatusCode
        AccessLevel: Read
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../../../Model/Data/TransitionedEvents/OnChangeVariable"
        Children:
        - Name: Mode
          Type: BaseVariableType
          DataType: DynamicLinkMode
          Value: 2
    - Name: TransitionVariable
      Type: VariableToLog
      DataType: BaseDataType
      Children:
      - Name: LastValue
        Type: PropertyType
        DataType: BaseDataType
        AccessLevel: Read
      - Name: Timestamp
        Type: PropertyType
        DataType: UtcTime
        AccessLevel: Read
      - Name: LastOperationCode
        Type: PropertyType
        DataType: StatusCode
        AccessLevel: Read
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../../../Model/Data/TransitionedEvents/TransitionVariable"
        Children:
        - Name: Mode
          Type: BaseVariableType
          DataType: DynamicLinkMode
          Value: 2
    - Name: RangeTransitionVariable
      Type: VariableToLog
      DataType: BaseDataType
      Children:
      - Name: LastValue
        Type: PropertyType
        DataType: BaseDataType
        AccessLevel: Read
      - Name: Timestamp
        Type: PropertyType
        DataType: UtcTime
        AccessLevel: Read
      - Name: LastOperationCode
        Type: PropertyType
        DataType: StatusCode
        AccessLevel: Read
      - Name: DynamicLink
```


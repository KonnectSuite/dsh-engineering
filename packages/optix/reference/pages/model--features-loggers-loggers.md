# Nodes/Loggers/Loggers.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Loggers/Loggers.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (LoggersCategoryFolder)
- Nodes: 236
- Most common types: PropertyType 60, BaseDataVariableType 36, DynamicLink 32, EventFieldPath 20, EventFieldToLog 20, BaseVariableType 18, BaseObjectType 12, NodePointer 10
- Part 1 of 3: the file continues in the next page.

```yaml
Name: Loggers
Type: LoggersCategoryFolder
Children:
- Name: DataLogger
  Type: DataLogger
  Children:
  - Name: SamplingMode
    Type: PropertyType
    DataType: ns=23;SamplingModeEnum
    Value: 1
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
    - Name: dataloggerVariable1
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
        Value: "../../../../Model/Data/DataLogger/dataloggerVariable1"
        Children:
        - Name: Mode
          Type: BaseVariableType
          DataType: DynamicLinkMode
          Value: 2
      - Name: DeadBandMode
        Type: PropertyType
        DataType: DeadBandModeEnum
        Value: 1
      - Name: DeadBandValue
        Type: PropertyType
        DataType: Double
        Value: 1.0
    - Name: dataloggerVariable2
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
        Value: "../../../../Model/Data/DataLogger/dataloggerVariable2"
        Children:
        - Name: Mode
          Type: BaseVariableType
          DataType: DynamicLinkMode
          Value: 2
      - Name: DeadBandMode
        Type: PropertyType
        DataType: DeadBandModeEnum
        Value: 1
      - Name: DeadBandValue
        Type: PropertyType
        DataType: Double
        Value: 2.0
    - Name: dataloggerVariable3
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
        Value: "../../../../Model/Data/DataLogger/dataloggerVariable3"
        Children:
        - Name: Mode
          Type: BaseVariableType
          DataType: DynamicLinkMode
          Value: 2
      - Name: DeadBandMode
        Type: PropertyType
        DataType: DeadBandModeEnum
        Value: 2
      - Name: DeadBandValue
        Type: PropertyType
        DataType: Double
        Value: 10.0
  - Class: Reference
    Target: ns=23;i=21
    Direction: Forward
  - Name: LogLocalTime
    Type: PropertyType
    DataType: Boolean
    Value: true
  - Name: SamplingPeriod
    Type: PropertyType
    DataType: Duration
    Value: "0:00:00:01.0000000"
  - Name: PollingPeriod
    Type: PropertyType
    DataType: Duration
    Value: "0:00:00:00.1000000"
  - Name: DefaultDeadBandValue
    Type: PropertyType
    DataType: Double
- Name: TrendDataLogger
  Type: DataLogger
  Children:
  - Name: SamplingMode
    Type: PropertyType
    DataType: ns=23;SamplingModeEnum
    Value: 1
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
    - Name: Variable1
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
        Value: "../../../../Model/Data/Trend/Variable1"
        Children:
        - Name: Mode
          Type: BaseVariableType
          DataType: DynamicLinkMode
          Value: 2
    - Name: Variable2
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
        Value: "../../../../Model/Data/Trend/Variable2"
        Children:
        - Name: Mode
          Type: BaseVariableType
          DataType: DynamicLinkMode
          Value: 2
    - Name: Variable3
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
        Value: "../../../../Model/Data/Trend/Variable3"
        Children:
        - Name: Mode
          Type: BaseVariableType
          DataType: DynamicLinkMode
          Value: 2
  - Class: Reference
    Target: ns=23;i=21
    Direction: Forward
  - Name: LogLocalTime
    Type: PropertyType
    DataType: Boolean
    Value: true
  - Name: SamplingPeriod
    Type: PropertyType
    DataType: Duration
    Value: "0:00:00:05.0000000"
  - Name: PollingPeriod
    Type: PropertyType
    DataType: Duration
    Value: "0:00:00:05.0000000"
- Name: AuditEventLogger
  Type: EventLogger
  WriteMask: BrowseName|DataType|Description|DisplayName|MinimumSamplingInterval|UserAccessLevel
  Children:
  - Name: Enabled
    Type: PropertyType
    DataType: Boolean
    Value: true
  - Name: Store
    Type: NodePointer
    DataType: NodeId
    Value: "/Objects/FeaturesDemo2/DataStores/EmbeddedDatabase"
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/Store"
  - Name: EventConfigurations
    Type: BaseObjectType
    Children:
    - Name: EventConfiguration1
      Type: EventConfiguration
      Children:
      - Name: EventType
        Type: NodePointer
        DataType: NodeId
        ReferenceType: HasProperty
        Value: "/Types/EventTypes/BaseEventType/AuditEventType/UserSessionEvent"
        Children:
        - Name: Kind
          Type: PropertyType
          DataType: NodeId
          Value: "/Types/EventTypes/BaseEventType"
    - Name: EventConfiguration2
      Type: EventConfiguration
      Children:
      - Name: EventType
        Type: NodePointer
        DataType: NodeId
        ReferenceType: HasProperty
        Value: {"Id":73,"Namespace":29}
        Children:
        - Name: Kind
          Type: PropertyType
          DataType: NodeId
          Value: "/Types/EventTypes/BaseEventType"
      - Name: ExcludeNonInteractiveSessions
        Type: PropertyType
        DataType: Boolean
    - Name: EventConfiguration3
      Type: EventConfiguration
      Children:
      - Name: EventType
        Type: NodePointer
        DataType: NodeId
        ReferenceType: HasProperty
        Value: "/Types/EventTypes/BaseEventType/AuditEventType/AuditUpdateEventType/AuditWriteUpdateEventType"
        Children:
        - Name: Kind
          Type: PropertyType
          DataType: NodeId
          Value: "/Types/EventTypes/BaseEventType"
      - Name: EventSource
        Type: NodePointer
        DataType: NodeId
        ReferenceType: HasProperty
        Value: "/Objects/FeaturesDemo2/Model/Auditing"
        Children:
        - Name: Kind
          Type: PropertyType
          DataType: NodeId
          Value: "/Types/ObjectTypes/BaseObjectType"
  - Name: EventFieldPaths
    Type: BaseObjectType
    Children:
    - Name: Time
      Type: EventFieldPath
      DataType: NodePath
      Value: "0:Time"
    - Name: ClientUserId
      Type: EventFieldPath
      DataType: NodePath
```


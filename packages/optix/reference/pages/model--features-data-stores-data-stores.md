# Nodes/DataStores/DataStores.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/DataStores/DataStores.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (DataStoresCategoryFolder)
- Nodes: 108
- Most common types: StoreColumn 45, BaseDataVariableType 8, BaseObjectType 7, SQLiteStoreTable 6, NetLogic 1, PropertyType 1, SQLiteStore 1

```yaml
Name: DataStores
Type: DataStoresCategoryFolder
Children:
- Name: EmbeddedDatabase
  Type: SQLiteStore
  Children:
  - Name: Tables
    Type: BaseObjectType
    Children:
    - Name: DataLogger
      Type: SQLiteStoreTable
      Children:
      - Class: Reference
        Target: ns=25;i=12
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=15
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=21
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=20
        Direction: Forward
      - Name: Columns
        Type: BaseObjectType
        Children:
        - Name: Timestamp
          Type: StoreColumn
          DataType: UtcTime
        - Name: LocalTimestamp
          Type: StoreColumn
          DataType: DateTime
        - Name: dataloggerVariable1
          Type: StoreColumn
          DataType: Int32
        - Name: dataloggerVariable2
          Type: StoreColumn
          DataType: Int32
        - Name: dataloggerVariable3
          Type: StoreColumn
          DataType: Int32
      - Name: RecordLimit
        Type: BaseDataVariableType
        DataType: UInt32
        Value: 1000
    - Name: TrendDataLogger
      Type: SQLiteStoreTable
      Children:
      - Class: Reference
        Target: ns=25;i=12
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=15
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=21
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=20
        Direction: Forward
      - Name: Columns
        Type: BaseObjectType
        Children:
        - Name: Timestamp
          Type: StoreColumn
          DataType: UtcTime
        - Name: LocalTimestamp
          Type: StoreColumn
          DataType: DateTime
        - Name: Variable1
          Type: StoreColumn
          DataType: Int32
        - Name: Variable2
          Type: StoreColumn
          DataType: Int32
        - Name: Variable3
          Type: StoreColumn
          DataType: Int32
      - Name: RecordLimit
        Type: BaseDataVariableType
        DataType: UInt32
        Value: 1000
    - Name: AuditEventLogger
      Type: SQLiteStoreTable
      Children:
      - Class: Reference
        Target: ns=25;i=12
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=15
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=21
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=20
        Direction: Forward
      - Name: Columns
        Type: BaseObjectType
        Children:
        - Name: EventType
          Type: StoreColumn
          DataType: String
        - Name: Time
          Type: StoreColumn
          DataType: UtcTime
        - Name: ClientUserId
          Type: StoreColumn
          DataType: String
        - Name: 'Status_en-US'
          Type: StoreColumn
          DataType: String
        - Name: 'Status_it-IT'
          Type: StoreColumn
          DataType: String
        - Name: 'Status_zh-CN'
          Type: StoreColumn
          DataType: String
        - Name: MethodName
          Type: StoreColumn
          DataType: String
        - Name: RecipeName
          Type: StoreColumn
          DataType: String
        - Name: LocalTime
          Type: StoreColumn
          DataType: DateTime
        - Name: SourceName
          Type: StoreColumn
          DataType: String
        - Name: ValueChange
          Type: StoreColumn
          DataType: String
        - Name: SourceNode
          Type: StoreColumn
          DataType: String
      - Name: RecordLimit
        Type: BaseDataVariableType
        DataType: UInt32
        Value: 1000
    - Name: TransitionedEventLogger
      Type: SQLiteStoreTable
      Children:
      - Class: Reference
        Target: ns=25;i=12
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=15
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=21
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=20
        Direction: Forward
      - Name: Columns
        Type: BaseObjectType
        Children:
        - Name: Timestamp
          Type: StoreColumn
          DataType: UtcTime
        - Name: LocalTimestamp
          Type: StoreColumn
          DataType: DateTime
        - Name: TransitionVariable
          Type: StoreColumn
          DataType: Int32
        - Name: RangeTransitionVariable
          Type: StoreColumn
          DataType: Int32
        - Name: OnChangeVariable
          Type: StoreColumn
          DataType: Boolean
      - Name: RecordLimit
        Type: BaseDataVariableType
        DataType: UInt32
        Value: 1000
    - Name: Recipes
      Type: SQLiteStoreTable
      Children:
      - Class: Reference
        Target: ns=25;i=12
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=15
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=21
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=20
        Direction: Forward
      - Name: Columns
        Type: BaseObjectType
        Children:
        - Name: Name
          Type: StoreColumn
          DataType: String
        - Name: /Component1
          Type: StoreColumn
          DataType: Int32
        - Name: /Component2
          Type: StoreColumn
          DataType: Boolean
        - Name: /Component3_0
          Type: StoreColumn
          DataType: Int32
        - Name: /Component3_1
          Type: StoreColumn
          DataType: Int32
        - Name: /Component3_2
          Type: StoreColumn
          DataType: Int32
    - Name: AlarmsEventLogger
      Type: SQLiteStoreTable
      Children:
      - Class: Reference
        Target: ns=25;i=12
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=15
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=21
        Direction: Forward
      - Class: Reference
        Target: ns=25;i=20
        Direction: Forward
      - Name: Columns
        Type: BaseObjectType
        Children:
        - Name: ActiveState_Id
          Type: StoreColumn
          DataType: Boolean
        - Name: AckedState_Id
          Type: StoreColumn
          DataType: Boolean
        - Name: ConfirmedState_Id
          Type: StoreColumn
          DataType: Boolean
        - Name: ConditionName
          Type: StoreColumn
          DataType: String
        - Name: EnabledState_Id
          Type: StoreColumn
          DataType: Boolean
        - Name: SourceName
          Type: StoreColumn
          DataType: String
        - Name: Time
          Type: StoreColumn
          DataType: UtcTime
        - Name: 'Message_en-US'
          Type: StoreColumn
          DataType: String
        - Name: 'Message_it-IT'
          Type: StoreColumn
          DataType: String
        - Name: 'Message_zh-CN'
          Type: StoreColumn
          DataType: String
        - Name: Severity
          Type: StoreColumn
          DataType: UInt16
        - Name: LocalTime
          Type: StoreColumn
          DataType: DateTime
      - Name: RecordLimit
        Type: BaseDataVariableType
        DataType: UInt32
        Value: 1000
  - Class: Reference
    Target: ns=27;i=30
    Direction: Forward
  - Class: Reference
    Target: ns=27;i=33
    Direction: Forward
  - Name: MaxColumnNameLength
    Type: BaseDataVariableType
    DataType: UInt32
    AccessLevel: Read
  - Name: MaxColumnCount
    Type: BaseDataVariableType
    DataType: UInt32
    AccessLevel: Read
  - Name: DataTypeCompatibilityMap
    Type: BaseDataVariableType
    DataType: NodeId
    AccessLevel: Read
    ValueRank: OneOrMoreDimensions
    ArrayDimensions: [0,0]
  - Name: Status
    Type: PropertyType
    DataType: StoreStatus
    AccessLevel: Read
    Value: 2
  - Class: Reference
    Target: ns=25;i=22
    Direction: Forward
  - Class: Reference
    Target: ns=25;i=6
    Direction: Forward
  - Class: Reference
    Target: ns=25;i=8
    Direction: Forward
  - Class: Reference
    Target: ns=25;i=25
    Direction: Forward
  - Class: Reference
    Target: ns=25;i=38
    Direction: Forward
  - Class: Reference
    Target: ns=25;i=41
    Direction: Forward
  - Class: Reference
    Target: ns=25;i=44
    Direction: Forward
  - Class: Reference
    Target: ns=25;i=53
    Direction: Forward
  - Class: Reference
    Target: ns=25;i=55
    Direction: Forward
  - Class: Reference
    Target: ns=25;i=57
    Direction: Forward
  - Class: Reference
    Target: ns=25;i=59
    Direction: Forward
  - Name: InsertValues
    Type: NetLogic
    Children:
    - Class: Method
      Name: InsertCustomQuery
  - Class: Reference
    Target: ns=25;i=67
    Direction: Forward
```


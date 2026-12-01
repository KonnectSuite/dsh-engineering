# Nodes/DataStores/DataStores.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/DataStores/DataStores.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (DataStoresCategoryFolder)
- Nodes: 49
- Most common types: StoreColumn 16, BaseDataVariableType 5, BaseObjectType 3, SQLiteStoreTable 2, PropertyType 1, SQLiteStore 1

```yaml
Name: DataStores
Type: DataStoresCategoryFolder
Children:
- Name: EmbeddedDatabase1
  Type: SQLiteStore
  Children:
  - Name: Tables
    Type: BaseObjectType
    Children:
    - Name: AlarmsEventLogger
      Type: SQLiteStoreTable
      Children:
      - Class: Reference
        Target: ns=15;i=12
        Direction: Forward
      - Class: Reference
        Target: ns=15;i=15
        Direction: Forward
      - Class: Reference
        Target: ns=15;i=21
        Direction: Forward
      - Class: Reference
        Target: ns=15;i=20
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
        - Name: Severity
          Type: StoreColumn
          DataType: UInt16
        - Name: LocalTime
          Type: StoreColumn
          DataType: DateTime
      - Name: RecordLimit
        Type: BaseDataVariableType
        DataType: UInt32
        Value: 1001
    - Name: EmulatorLogDataGrid
      Type: SQLiteStoreTable
      Children:
      - Class: Reference
        Target: ns=15;i=12
        Direction: Forward
      - Class: Reference
        Target: ns=15;i=15
        Direction: Forward
      - Class: Reference
        Target: ns=15;i=21
        Direction: Forward
      - Class: Reference
        Target: ns=15;i=20
        Direction: Forward
      - Name: Columns
        Type: BaseObjectType
        Children:
        - Name: 'Message_en-US'
          Type: StoreColumn
          DataType: String
        - Name: 'Message_it-IT'
          Type: StoreColumn
          DataType: String
        - Name: ModuleName
          Type: StoreColumn
          DataType: String
        - Name: Time
          Type: StoreColumn
          DataType: UtcTime
        - Name: Level
          Type: StoreColumn
          DataType: LogLevel
      - Name: RecordLimit
        Type: BaseDataVariableType
        DataType: UInt32
        Value: 1001
  - Class: Reference
    Target: ns=17;i=30
    Direction: Forward
  - Class: Reference
    Target: ns=17;i=33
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
    Target: ns=15;i=22
    Direction: Forward
  - Class: Reference
    Target: ns=15;i=6
    Direction: Forward
  - Class: Reference
    Target: ns=15;i=8
    Direction: Forward
  - Class: Reference
    Target: ns=15;i=25
    Direction: Forward
  - Class: Reference
    Target: ns=15;i=38
    Direction: Forward
  - Class: Reference
    Target: ns=15;i=41
    Direction: Forward
  - Class: Reference
    Target: ns=15;i=44
    Direction: Forward
  - Class: Reference
    Target: ns=15;i=53
    Direction: Forward
  - Class: Reference
    Target: ns=15;i=55
    Direction: Forward
  - Class: Reference
    Target: ns=15;i=57
    Direction: Forward
  - Class: Reference
    Target: ns=15;i=59
    Direction: Forward
```


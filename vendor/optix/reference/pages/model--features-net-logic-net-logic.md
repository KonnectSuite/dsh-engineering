# Nodes/NetLogic/NetLogic.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/NetLogic/NetLogic.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (NetLogicCategoryFolder)
- Nodes: 33
- Most common types: BaseDataVariableType 20, NetLogic 7, DynamicLink 2, NodePointer 1, PropertyType 1, StringFormatter 1

```yaml
Name: NetLogic
Type: NetLogicCategoryFolder
Children:
- Name: DataloggerVariablesSimulator
  Type: NetLogic
  Children:
  - Name: iSin
    Type: BaseDataVariableType
    DataType: Int32
  - Name: iCos
    Type: BaseDataVariableType
    DataType: Int32
  - Name: iRamp
    Type: BaseDataVariableType
    DataType: Int32
  - Name: bRunSimulation
    Type: BaseDataVariableType
    DataType: Boolean
    Value: true
- Name: TrendVariablesSimulator
  Type: NetLogic
  Children:
  - Name: iSin
    Type: BaseDataVariableType
    DataType: Int32
  - Name: iCos
    Type: BaseDataVariableType
    DataType: Int32
  - Name: iRamp
    Type: BaseDataVariableType
    DataType: Int32
  - Name: bRunSimulation
    Type: BaseDataVariableType
    DataType: Boolean
    Value: true
- Name: DataLoggerExporter
  Type: NetLogic
  WriteMask: BrowseName|DataType|Description|DisplayName|MinimumSamplingInterval|UserAccessLevel
  Children:
  - Name: CSVPath
    Type: BaseDataVariableType
    DataType: ResourceUri
    Value: "ns=8;%PROJECTDIR%/Export/DataLogger.csv"
  - Name: FieldDelimiter
    Type: BaseDataVariableType
    DataType: String
    Value: ","
  - Name: Table
    Type: NodePointer
    DataType: NodeId
    Value: "/Objects/FeaturesDemo2/DataStores/EmbeddedDatabase/Tables/DataLogger"
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/Table"
  - Class: Method
    Name: Export
  - Name: Query
    Type: BaseDataVariableType
    DataType: String
    Value: "0"
    Children:
    - Name: StringFormatter1
      Type: StringFormatter
      Children:
      - Name: Format
        Type: BaseDataVariableType
        DataType: LocalizedText
        ReferenceType: HasParameter
        Value: {"LocaleId":"en-US","Text":"Timestamp BETWEEN {1:sql_literal} AND {2:sql_literal}"}
      - Name: Source1
        Type: BaseDataVariableType
        DataType: BaseDataType
        ReferenceType: HasSource
        Children:
        - Name: DynamicLink
          Type: DynamicLink
          DataType: NodePath
          Value: "../../../From"
      - Name: Source2
        Type: BaseDataVariableType
        DataType: BaseDataType
        ReferenceType: HasSource
        Children:
        - Name: DynamicLink
          Type: DynamicLink
          DataType: NodePath
          Value: "../../../To"
  - Name: From
    Type: BaseDataVariableType
    DataType: DateTime
    Value: "2023-01-01T00:00:00.0000000"
  - Name: To
    Type: BaseDataVariableType
    DataType: DateTime
    Value: "2023-01-01T00:00:00.0000000"
  - Name: WrapFields
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: ExportResult
    Type: BaseDataVariableType
    DataType: Boolean
- Name: ClockLogic
  Type: NetLogic
  WriteMask: BrowseName|DataType|Description|DisplayName|MinimumSamplingInterval|UserAccessLevel
  Children:
  - Name: Time
    Type: BaseDataVariableType
    DataType: DateTime
  - Name: UTCTime
    Type: BaseDataVariableType
    DataType: DateTime
- Name: RecipesCreation
  Type: NetLogic
- Name: MqttChatLogic
  Type: NetLogic
- Name: MqttClientIdGeneratorLogic
  Type: NetLogic
```


# Nodes/Model/Model.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/Model/Model.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (ModelCategoryFolder)
- Nodes: 22
- Most common types: BaseDataVariableType 14, BaseObjectType 1, ConditionalConverter 1, DynamicLink 1

```yaml
Name: Model
Type: ModelCategoryFolder
Children:
- File: Cycle/Cycle.yaml
- File: Statistics/Statistics.yaml
- File: Alarms/Alarms.yaml
- File: Settings/Settings.yaml
- File: PCB_Data/PCB_Data.yaml
- Name: Locale
  Type: BaseDataVariableType
  DataType: Boolean
  Value: true
- Name: MenuOpenedAux
  Type: BaseDataVariableType
  DataType: Boolean
- Name: BrokerSettings
  Type: BaseObjectType
  Children:
  - Name: Address
    Type: BaseDataVariableType
    DataType: String
    Value: "test.mosquitto.org"
  - Name: Port
    Type: BaseDataVariableType
    DataType: Int32
    Value: 1883
  - Name: EnablePublisher
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: EnableSubscriber
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: PublisherConnected
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: PublisherColorIcon
    Type: BaseDataVariableType
    DataType: Color
    Children:
    - Name: ConditionalConverter1
      Type: ConditionalConverter
      Children:
      - Name: Condition
        Type: BaseDataVariableType
        DataType: Boolean
        ReferenceType: HasSource
        Children:
        - Name: DynamicLink
          Type: DynamicLink
          DataType: NodePath
          Value: "../../../PublisherConnected"
      - Name: TrueValue
        Type: BaseDataVariableType
        DataType: Color
        ReferenceType: HasParameter
        Value: "#c6e5b4"
      - Name: FalseValue
        Type: BaseDataVariableType
        DataType: Color
        ReferenceType: HasParameter
        Value: "#ea9dae"
  - Name: ConnectionAvailable
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: ShowInUI
    Type: BaseDataVariableType
    DataType: Boolean
- Name: EnableSimulations
  Type: BaseDataVariableType
  DataType: Boolean
  Value: true
```


# Nodes/NetLogic/NetLogic.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/NetLogic/NetLogic.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (NetLogicCategoryFolder)
- Nodes: 23
- Most common types: BaseDataVariableType 10, NetLogic 9, BaseVariableType 2, DynamicLink 2

```yaml
Name: NetLogic
Type: NetLogicCategoryFolder
Children:
- Name: LocalizedClockLogic
  Type: NetLogic
  WriteMask: BrowseName|DataType|Description|DisplayName|MinimumSamplingInterval|UserAccessLevel
  Children:
  - Name: Time
    Type: BaseDataVariableType
    DataType: DateTime
  - Name: UTCTime
    Type: BaseDataVariableType
    DataType: DateTime
  - Name: CurrentLocale
    Type: BaseDataVariableType
    DataType: Boolean
    Children:
    - Name: DynamicLink
      Type: DynamicLink
      DataType: NodePath
      Value: "../../../Model/Locale"
      Children:
      - Name: Mode
        Type: BaseVariableType
        DataType: DynamicLinkMode
        Value: 2
  - Name: LocalizedTime
    Type: BaseDataVariableType
    DataType: String
    Value: "0"
  - Name: LocalizedDate
    Type: BaseDataVariableType
    DataType: String
    Value: "0"
- Name: VariablesSimulator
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
    Children:
    - Name: DynamicLink
      Type: DynamicLink
      DataType: NodePath
      Value: "../../../Model/Cycle/Start"
      Children:
      - Name: Mode
        Type: BaseVariableType
        DataType: DynamicLinkMode
        Value: 2
- Name: MQTT_Publisher
  Type: NetLogic
- Name: MQTT_Subscriber
  Type: NetLogic
- Name: AutoRestartDemo
  Type: NetLogic
- Name: PickPlaceSimulation
  Type: NetLogic
- Name: OvenTemperatureSimulation
  Type: NetLogic
  Children:
  - Name: TemperatureTolerance
    Type: BaseDataVariableType
    DataType: Int32
    Value: 5
- Name: AlarmsGenerator
  Type: NetLogic
- Name: ReelCounterLogic
  Type: NetLogic
```


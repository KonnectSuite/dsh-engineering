# Nodes/FeaturesDemo2.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/FeaturesDemo2.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (ProjectFolder)
- Nodes: 34
- Most common types: BaseDataVariableType 8, PropertyGroup 4, PropertyType 2, Alias 1, NodePointer 1, PasswordPolicy 1

```yaml
Name: FeaturesDemo2
Type: ProjectFolder
Children:
- Name: Localization
  Type: PropertyGroup
  Children:
  - Name: Locales
    Type: BaseDataVariableType
    DataType: LocaleId
    ValueRank: OneDimension
    ArrayDimensions: [0]
    Value: ["en-US","it-IT","zh-CN"]
  - Name: LocaleFallbackList
    Type: BaseDataVariableType
    DataType: LocaleId
    ValueRank: OneDimension
    ArrayDimensions: [0]
    Value: ["en-US"]
- Name: Authentication
  Type: PropertyGroup
  Children:
  - Name: DefaultUserFolder
    Type: NodePointer
    DataType: NodeId
    Value: "/Objects/FeaturesDemo2/Security/Users"
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/FolderType"
- Name: PasswordPolicy
  Type: PasswordPolicy
  Children:
  - Name: MaximumPasswordAge
    Type: BaseDataVariableType
    DataType: UInt16
  - Name: EnforcePasswordHistory
    Type: BaseDataVariableType
    DataType: Byte
  - Name: MinimumPasswordAge
    Type: BaseDataVariableType
    DataType: UInt16
  - Name: MinimumPasswordLength
    Type: BaseDataVariableType
    DataType: Byte
- Name: AlarmConfiguration
  Type: PropertyGroup
  Children:
  - Name: DynamicVariablesPollingTime
    Type: BaseDataVariableType
    DataType: Duration
    Value: "0:00:00:00.1000000"
  - Name: AlarmsCollectionEnabled
    Type: BaseDataVariableType
    DataType: Boolean
- File: UI/UI.yaml
- File: Model/Model.yaml
- File: Converters/Converters.yaml
- File: Alarms/Alarms.yaml
- File: Recipes/Recipes.yaml
- File: Loggers/Loggers.yaml
- File: DataStores/DataStores.yaml
- File: Reports/Reports.yaml
- File: 'OPC-UA/OPC-UA.yaml'
- File: CommDrivers/CommDrivers.yaml
- File: NetLogic/NetLogic.yaml
- File: Security/Security.yaml
- File: System/System.yaml
- File: Translations/Translations.yaml
- File: Retentivity/Retentivity.yaml
- File: AlarmTypes/AlarmTypes.yaml
- Name: RecipeSchema
  Type: Alias
  DataType: NodeId
  Value: "/Objects/FeaturesDemo2/Recipes/RecipeSchema/EditModel"
  Children:
  - Name: Kind
    Type: PropertyType
    DataType: NodeId
    Value: "/Objects/FeaturesDemo2/Recipes/RecipeSchema/EditModel"
- File: MQTT/MQTT.yaml
- Name: RuntimeOptimization
  Type: PropertyGroup
```


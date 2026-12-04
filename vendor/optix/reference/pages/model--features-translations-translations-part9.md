# Nodes/Translations/Translations.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Translations/Translations.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (TranslationsCategoryFolder)
- Nodes: 10
- Most common types: BaseDataVariableType 3, BehaviourStartPriorityVariableType 1, LocalizationDictionary 1, NetLogic 1, NodePointer 1, PropertyType 1
- Part 9 of 9: the file continues in the next page.

```yaml
     "ShowOnlyActiveItems","Show only active items:","Mostra solo allarmi attivi:","",
     "SourceActiveAlarms","Source: Active Alarms","Sorgente: Allarmi Attivi","",
     "PleaseActivateAlarms","Please activate some alarms in the \"Alarms\" page to show elements here","Prego attivare degli allarmi per mostrarli in questa lista","",
     "SourceDatabase","Source: Database","Sorgente: Database","",
     "Statistics","Statistics","Statistiche",""
    ]
   }
- Name: ImportAndExportTranslations
  Type: NetLogic
  WriteMask: BrowseName|DataType|Description|DisplayName|MinimumSamplingInterval|UserAccessLevel
  Children:
  - Name: BehaviourStartPriority
    Type: BehaviourStartPriorityVariableType
    DataType: Byte
    Value: 180
  - Name: CSVPath
    Type: BaseDataVariableType
    DataType: ResourceUri
    Value: "ns=8;%PROJECTDIR%/Foglio di lavoro senza nome - Translations_20230801.csv"
  - Class: Method
    Name: ExportTranslations
  - Class: Method
    Name: ImportTranslations
  - Name: CharacterSeparator
    Type: BaseDataVariableType
    DataType: String
    Value: ","
  - Name: WrapFields
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: LocalizationDictionary
    Type: NodePointer
    DataType: NodeId
    Value: "/Objects/FeaturesDemo2/Translations/LocalizationDictionary"
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/VariableTypes/BaseVariableType/LocalizationDictionary"
```


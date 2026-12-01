# Nodes/Model/Alarms/Alarms.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/Alarms/Alarms.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 17
- Most common types: BaseDataVariableType 11, AnalogItemType 1, Enumeration 1, EUInformationType 1, RangeType 1

```yaml
Name: Alarms
Type: FolderType
Children:
- Name: Temperature
  Type: BaseDataVariableType
  DataType: Int32
- Name: Voltage
  Type: BaseDataVariableType
  DataType: Boolean
  Value: true
- Name: Pressure
  Type: BaseDataVariableType
  DataType: Boolean
  Value: true
- Name: DigitalMail
  Type: BaseDataVariableType
  DataType: Int32
- Name: AnalogMail
  Type: AnalogItemType
  DataType: Float
  Children:
  - Name: EURange
    Type: RangeType
    DataType: Range
    Children:
    - Name: Low
      Type: BaseDataVariableType
      DataType: Double
    - Name: High
      Type: BaseDataVariableType
      DataType: Double
  - Name: EngineeringUnits
    Type: EUInformationType
    DataType: EUInformation
    Children:
    - Name: UnitId
      Type: BaseDataVariableType
      DataType: Int32
      Value: -1
    - Name: DisplayName
      Type: BaseDataVariableType
      DataType: LocalizedText
    - Name: Description
      Type: BaseDataVariableType
      DataType: LocalizedText
- Class: DataType
  Name: Alarm_Zones
  Supertype: Enumeration
  EnumDefinition: 
   {
    "Name": "Alarm_Zones",
    "DataType": {
     "IdType": 2,
     "Id": "3c127255eb3604c354f2afa60ed3054d",
     "Namespace": 8
    },
    "Fields": [{
      "Name": "Value0",
      "Value": 0,
      "DisplayName": {
       "LocaleId": "en-US",
       "Text": "SELECT * FROM Model WHERE Area='Zone1'"
      },
      "Description": {
       "NamespaceIndex": 8,
       "TextId": "Zone1"
      }
     },{
      "Name": "Value1",
      "Value": 1,
      "DisplayName": {
       "LocaleId": "en-US",
       "Text": "SELECT * FROM Model WHERE Area='Zone2'"
      },
      "Description": {
       "NamespaceIndex": 8,
       "TextId": "Zone2"
      }
     },{
      "Name": "Value2",
      "Value": 2,
      "DisplayName": {
       "LocaleId": "en-US",
       "Text": "SELECT * FROM Model WHERE Area='Zone3'"
      },
      "Description": {
       "NamespaceIndex": 8,
       "TextId": "Zone3"
      }
     },{
      "Name": "Value3",
      "Value": 3,
      "DisplayName": {
       "LocaleId": "en-US",
       "Text": "SELECT * FROM Model WHERE Area='Zone1' OR Area='Zone2' OR Area='Zone3'"
      },
      "Description": {
       "NamespaceIndex": 8,
       "TextId": "All"
      }
     }]
   }
  Children:
  - Name: ns=0;EnumValues
    Type: BaseDataVariableType
    DataType: EnumValueType
    ModellingRule: None
    ValueRank: OneDimension
    ArrayDimensions: [0]
    Value: [{"TypeId":{"Id":7594},"Body":{"Value":0,"DisplayName":{"LocaleId":"en-US","Text":"SELECT * FROM Model WHERE Area='Zone1'"},"Description":{"NamespaceIndex":8,"TextId":"Zone1"}}},{"TypeId":{"Id":7594},"Body":{"Value":1,"DisplayName":{"LocaleId":"en-US","Text":"SELECT * FROM Model WHERE Area='Zone2'"},"Description":{"NamespaceIndex":8,"TextId":"Zone2"}}},{"TypeId":{"Id":7594},"Body":{"Value":2,"DisplayName":{"LocaleId":"en-US","Text":"SELECT * FROM Model WHERE Area='Zone3'"},"Description":{"NamespaceIndex":8,"TextId":"Zone3"}}},{"TypeId":{"Id":7594},"Body":{"Value":3,"DisplayName":{"LocaleId":"en-US","Text":"SELECT * FROM Model WHERE Area='Zone1' OR Area='Zone2' OR Area='Zone3'"},"Description":{"NamespaceIndex":8,"TextId":"All"}}}]
- File: Area/Area.yaml
- File: Runtime/Runtime.yaml
- Name: ZoneSelection
  Type: BaseDataVariableType
  DataType: String
  Value: "SELECT * FROM Model WHERE Area='Zone1' OR Area='Zone2' OR Area='Zone3'"
```


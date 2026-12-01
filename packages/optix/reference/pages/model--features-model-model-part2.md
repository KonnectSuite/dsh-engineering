# Nodes/Model/Model.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/Model.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (ModelCategoryFolder)
- Nodes: 24
- Most common types: BaseDataVariableType 8, Enumeration 5, DynamicLink 1, ExpressionEvaluator 1
- Part 2 of 2: the file continues in the next page.

```yaml
  - Name: ns=0;EnumValues
    Type: BaseDataVariableType
    DataType: EnumValueType
    ModellingRule: None
    ValueRank: OneDimension
    ArrayDimensions: [0]
    Value: [{"TypeId":{"Id":7594},"Body":{"Value":0,"DisplayName":{"NamespaceIndex":8,"TextId":"HexadecimalNotation"},"Description":{"LocaleId":"en-US","Text":"x"}}},{"TypeId":{"Id":7594},"Body":{"Value":1,"DisplayName":{"NamespaceIndex":8,"TextId":"BinaryNotation"},"Description":{"LocaleId":"en-US","Text":"b"}}},{"TypeId":{"Id":7594},"Body":{"Value":2,"DisplayName":{"NamespaceIndex":8,"TextId":"OctalNotation"},"Description":{"LocaleId":"en-US","Text":"o"}}}]
- Class: DataType
  Name: UpperLowerFormatEnum
  Supertype: Enumeration
  EnumDefinition: 
   {
    "Name": "UpperLowerFormatEnum",
    "DataType": {
     "IdType": 2,
     "Id": "177c91ef9223819e794c6e2b13ebbf0b",
     "Namespace": 8
    },
    "Fields": [{
      "Name": "Value0",
      "Value": 0,
      "DisplayName": {
       "LocaleId": "en-US",
       "Text": "All lowercase"
      },
      "Description": {
       "LocaleId": "en-US",
       "Text": "l"
      }
     },{
      "Name": "Value1",
      "Value": 1,
      "DisplayName": {
       "LocaleId": "en-US",
       "Text": "All uppercase"
      },
      "Description": {
       "LocaleId": "en-US",
       "Text": "u"
      }
     },{
      "Name": "Value2",
      "Value": 2,
      "DisplayName": {
       "LocaleId": "en-US",
       "Text": "All first letters uppercase"
      },
      "Description": {
       "LocaleId": "en-US",
       "Text": "t"
      }
     },{
      "Name": "Value3",
      "Value": 3,
      "DisplayName": {
       "LocaleId": "en-US",
       "Text": "Case independent"
      },
      "Description": {
       "LocaleId": "en-US",
       "Text": "f"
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
    Value: [{"TypeId":{"Id":7594},"Body":{"Value":0,"DisplayName":{"NamespaceIndex":8,"TextId":"Lowercase"},"Description":{"LocaleId":"en-US","Text":"l"}}},{"TypeId":{"Id":7594},"Body":{"Value":1,"DisplayName":{"NamespaceIndex":8,"TextId":"Uppercase"},"Description":{"LocaleId":"en-US","Text":"u"}}},{"TypeId":{"Id":7594},"Body":{"Value":2,"DisplayName":{"NamespaceIndex":8,"TextId":"PascalCase"},"Description":{"LocaleId":"en-US","Text":"t"}}},{"TypeId":{"Id":7594},"Body":{"Value":3,"DisplayName":{"NamespaceIndex":8,"TextId":"CaseIndependent"},"Description":{"LocaleId":"en-US","Text":"f"}}}]
- Class: DataType
  Name: ZoomModeEnum
  Supertype: Enumeration
  EnumDefinition: 
   {
    "Name": "ZoomModeEnum",
    "DataType": {
     "IdType": 2,
     "Id": "7145432984a0a97b2ed75a5b73c82564",
     "Namespace": 8
    },
    "Fields": [{
      "Name": "Value0",
      "Value": 0,
      "DisplayName": {
       "NamespaceIndex": 8,
       "TextId": "FitWidth"
      }
     },{
      "Name": "Value1",
      "Value": 1,
      "DisplayName": {
       "NamespaceIndex": 8,
       "TextId": "FitHeight"
      }
     },{
      "Name": "Value2",
      "Value": 2,
      "DisplayName": {
       "NamespaceIndex": 8,
       "TextId": "FitPage"
      }
     },{
      "Name": "Value3",
      "Value": 3,
      "DisplayName": {
       "NamespaceIndex": 8,
       "TextId": "ActualSize"
      }
     },{
      "Name": "Value4",
      "Value": 4,
      "DisplayName": {
       "NamespaceIndex": 8,
       "TextId": "CustomLevel"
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
    Value: [{"TypeId":{"Id":7594},"Body":{"Value":0,"DisplayName":{"NamespaceIndex":8,"TextId":"FitWidth"},"Description":{"NamespaceIndex":-1,"LocaleId":"","Text":""}}},{"TypeId":{"Id":7594},"Body":{"Value":1,"DisplayName":{"NamespaceIndex":8,"TextId":"FitHeight"},"Description":{"NamespaceIndex":-1,"LocaleId":"","Text":""}}},{"TypeId":{"Id":7594},"Body":{"Value":2,"DisplayName":{"NamespaceIndex":8,"TextId":"FitPage"},"Description":{"NamespaceIndex":-1,"LocaleId":"","Text":""}}},{"TypeId":{"Id":7594},"Body":{"Value":3,"DisplayName":{"NamespaceIndex":8,"TextId":"ActualSize"},"Description":{"NamespaceIndex":-1,"LocaleId":"","Text":""}}},{"TypeId":{"Id":7594},"Body":{"Value":4,"DisplayName":{"NamespaceIndex":8,"TextId":"CustomLevel"},"Description":{"NamespaceIndex":-1,"LocaleId":"","Text":""}}}]
- File: MarginsForRetentivity/MarginsForRetentivity.yaml
- Name: HasSystemManager
  Type: BaseDataVariableType
  DataType: Boolean
  Children:
  - Name: ExpressionEvaluator1
    Type: ExpressionEvaluator
    Children:
    - Name: Expression
      Type: BaseDataVariableType
      DataType: String
      ReferenceType: HasParameter
      Value: "!isempty({0})"
    - Name: ns=2;Source0
      Type: BaseDataVariableType
      DataType: BaseDataType
      ReferenceType: HasSource
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../../../System/System/Device/SystemManagerVersion"
- File: UIDesign/UIDesign.yaml
```


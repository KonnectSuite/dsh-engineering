# Nodes/Reports/Reports.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Reports/Reports.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (ReportsCategoryFolder)
- Nodes: 706
- Most common types: BaseDataVariableType 405, EUInformationType 65, BaseVariableType 50, BaseObjectType 40, DynamicLink 19, PropertyType 13, ButtonStyle 12, ReportLabel 11
- Part 1 of 9: the file continues in the next page.

```yaml
Name: Reports
Type: ReportsCategoryFolder
Children:
- Name: LoggerReport
  Type: Report
  Children:
  - Name: PageSize
    Type: BaseDataVariableType
    DataType: PageSize
    Value: 2
  - Name: PageWidth
    Type: BaseDataVariableType
    DataType: Size
    Value: 210.0
    Children:
    - Name: EngineeringUnits
      Type: EUInformationType
      DataType: EUInformation
      Children:
      - Name: UnitId
        Type: BaseDataVariableType
        DataType: Int32
        AccessLevel: Read
        Value: 5066068
      - Name: DisplayName
        Type: BaseDataVariableType
        DataType: LocalizedText
      - Name: Description
        Type: BaseDataVariableType
        DataType: LocalizedText
  - Name: PageHeight
    Type: BaseDataVariableType
    DataType: Size
    Value: 297.0
    Children:
    - Name: EngineeringUnits
      Type: EUInformationType
      DataType: EUInformation
      Children:
      - Name: UnitId
        Type: BaseDataVariableType
        DataType: Int32
        AccessLevel: Read
        Value: 5066068
      - Name: DisplayName
        Type: BaseDataVariableType
        DataType: LocalizedText
      - Name: Description
        Type: BaseDataVariableType
        DataType: LocalizedText
  - Name: StyleSheet
    Type: NodePointer
    DataType: NodeId
    Value: "/Objects/FeaturesDemo2/Reports/StyleSheet1"
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/StyleSheet/ReportStyleSheet"
  - Name: PageCount
    Type: BaseDataVariableType
    DataType: String
    AccessLevel: Read
    Value: "{page_count}"
  - Name: PageNumber
    Type: BaseDataVariableType
    DataType: String
    AccessLevel: Read
    Value: "{page_number}"
  - Name: PrintDateTime
    Type: BaseDataVariableType
    DataType: DateTime
    AccessLevel: Read
  - Name: Header
    Type: Panel
    Children:
    - Name: Height
      Type: BaseDataVariableType
      DataType: Size
      Value: 25.0
      Children:
      - Name: EngineeringUnits
        Type: EUInformationType
        DataType: EUInformation
        Children:
        - Name: UnitId
          Type: BaseDataVariableType
          DataType: Int32
          AccessLevel: Read
          Value: 5066068
        - Name: DisplayName
          Type: BaseDataVariableType
          DataType: LocalizedText
        - Name: Description
          Type: BaseDataVariableType
          DataType: LocalizedText
    - Name: FTOptixLogo
      Type: ReportImage
      Children:
      - Name: Path
        Type: BaseDataVariableType
        DataType: ResourceUri
        Value: "ns=8;%PROJECTDIR%/Graphic/FTOptixLogo_cyan.svg"
      - Name: Width
        Type: BaseDataVariableType
        DataType: Size
        Value: 40.0
        Children:
        - Name: EngineeringUnits
          Type: EUInformationType
          DataType: EUInformation
          Children:
          - Name: UnitId
            Type: BaseDataVariableType
            DataType: Int32
            AccessLevel: Read
            Value: 5066068
          - Name: DisplayName
            Type: BaseDataVariableType
            DataType: LocalizedText
          - Name: Description
            Type: BaseDataVariableType
            DataType: LocalizedText
      - Name: Height
        Type: BaseDataVariableType
        DataType: Size
        Value: 14.816666603088379
        Children:
        - Name: EngineeringUnits
          Type: EUInformationType
          DataType: EUInformation
          Children:
          - Name: UnitId
            Type: BaseDataVariableType
            DataType: Int32
            AccessLevel: Read
            Value: 5066068
          - Name: DisplayName
            Type: BaseDataVariableType
            DataType: LocalizedText
          - Name: Description
            Type: BaseDataVariableType
            DataType: LocalizedText
      - Name: HorizontalAlignment
        Type: BaseVariableType
        DataType: HorizontalAlignment
      - Name: VerticalAlignment
        Type: BaseVariableType
        DataType: VerticalAlignment
        Value: 2
      - Name: LeftMargin
        Type: BaseDataVariableType
        DataType: Size
        Value: 5.027083396911621
        Children:
        - Name: EngineeringUnits
          Type: EUInformationType
          DataType: EUInformation
          Children:
          - Name: UnitId
            Type: BaseDataVariableType
            DataType: Int32
            AccessLevel: Read
            Value: 5066068
          - Name: DisplayName
            Type: BaseDataVariableType
            DataType: LocalizedText
          - Name: Description
            Type: BaseDataVariableType
            DataType: LocalizedText
      - Name: TopMargin
        Type: BaseDataVariableType
        DataType: Size
        Value: 5.079999923706055
        Children:
        - Name: EngineeringUnits
          Type: EUInformationType
          DataType: EUInformation
          Children:
          - Name: UnitId
            Type: BaseDataVariableType
            DataType: Int32
            AccessLevel: Read
            Value: 5066068
          - Name: DisplayName
            Type: BaseDataVariableType
            DataType: LocalizedText
          - Name: Description
            Type: BaseDataVariableType
            DataType: LocalizedText
      - Name: BottomMargin
        Type: BaseDataVariableType
        DataType: Size
        Children:
        - Name: EngineeringUnits
          Type: EUInformationType
          DataType: EUInformation
          Children:
          - Name: UnitId
            Type: BaseDataVariableType
            DataType: Int32
            AccessLevel: Read
            Value: 5066068
          - Name: DisplayName
            Type: BaseDataVariableType
            DataType: LocalizedText
          - Name: Description
            Type: BaseDataVariableType
            DataType: LocalizedText
    - Name: DateTime
      Type: ReportLabel
      Children:
      - Name: Text
        Type: BaseDataVariableType
        DataType: LocalizedText
        Value: {"LocaleId":"en-US","Text":"Label1"}
        Children:
        - Name: StringFormatter1
          Type: StringFormatter
          Children:
          - Name: Format
            Type: BaseDataVariableType
            DataType: LocalizedText
            ReferenceType: HasParameter
            Value: {"LocaleId":"","Text":"{0:g}"}
          - Name: ns=2;Source0
            Type: BaseDataVariableType
            DataType: BaseDataType
            ReferenceType: HasSource
            Children:
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "../../../../../PrintDateTime"
      - Name: HorizontalAlignment
        Type: BaseVariableType
        DataType: HorizontalAlignment
        Value: 1
      - Name: VerticalAlignment
        Type: BaseVariableType
        DataType: VerticalAlignment
        Value: 2
      - Name: RightMargin
        Type: BaseDataVariableType
        DataType: Size
        Value: 8.890000343322754
        Children:
        - Name: EngineeringUnits
          Type: EUInformationType
          DataType: EUInformation
          Children:
          - Name: UnitId
            Type: BaseDataVariableType
            DataType: Int32
            AccessLevel: Read
            Value: 5066068
          - Name: DisplayName
            Type: BaseDataVariableType
            DataType: LocalizedText
          - Name: Description
            Type: BaseDataVariableType
            DataType: LocalizedText
      - Name: Width
        Type: BaseDataVariableType
        DataType: Size
        Value: 37.306251525878906
        Children:
        - Name: EngineeringUnits
          Type: EUInformationType
          DataType: EUInformation
          Children:
          - Name: UnitId
            Type: BaseDataVariableType
            DataType: Int32
            AccessLevel: Read
            Value: 5066068
          - Name: DisplayName
            Type: BaseDataVariableType
            DataType: LocalizedText
          - Name: Description
            Type: BaseDataVariableType
            DataType: LocalizedText
      - Name: TextHorizontalAlignment
        Type: BaseVariableType
        DataType: TextHorizontalAlignment
        Value: 2
      - Name: TopMargin
        Type: BaseDataVariableType
        DataType: Size
        Children:
        - Name: EngineeringUnits
          Type: EUInformationType
          DataType: EUInformation
          Children:
          - Name: UnitId
            Type: BaseDataVariableType
            DataType: Int32
            AccessLevel: Read
            Value: 5066068
          - Name: DisplayName
            Type: BaseDataVariableType
            DataType: LocalizedText
          - Name: Description
            Type: BaseDataVariableType
            DataType: LocalizedText
      - Name: BottomMargin
        Type: BaseDataVariableType
        DataType: Size
        Children:
```


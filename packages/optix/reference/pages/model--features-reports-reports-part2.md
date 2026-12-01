# Nodes/Reports/Reports.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Reports/Reports.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (ReportsCategoryFolder)
- Nodes: 706
- Most common types: BaseDataVariableType 405, EUInformationType 65, BaseVariableType 50, BaseObjectType 40, DynamicLink 19, PropertyType 13, ButtonStyle 12, ReportLabel 11
- Part 2 of 9: the file continues in the next page.

```yaml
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
  - Name: Sections
    Type: ReportColumnLayout
    Children:
    - Name: ParametersHeader
      Type: PanelSection
      Children:
      - Name: Height
        Type: BaseDataVariableType
        DataType: Size
        Value: 100.0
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
      - Name: DataloggerTitle
        Type: ReportLabel
        Children:
        - Name: Text
          Type: BaseDataVariableType
          DataType: LocalizedText
          Value: {"NamespaceIndex":8,"TextId":"DataloggerReport"}
        - Name: HorizontalAlignment
          Type: BaseVariableType
          DataType: HorizontalAlignment
          Value: 2
        - Name: VerticalAlignment
          Type: BaseVariableType
          DataType: VerticalAlignment
        - Name: FontSize
          Type: BaseDataVariableType
          DataType: Size
          Value: 15.0
        - Name: TopMargin
          Type: BaseDataVariableType
          DataType: Size
          Value: 10.0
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
      - Name: LoremIpsum
        Type: ReportLabel
        Children:
        - Name: Width
          Type: BaseDataVariableType
          DataType: Size
          Value: 20.0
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
        - Name: Text
          Type: BaseDataVariableType
          DataType: LocalizedText
          Value: {"LocaleId":"en-US","Text":"Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."}
        - Name: HorizontalAlignment
          Type: BaseVariableType
          DataType: HorizontalAlignment
          Value: 3
        - Name: TopMargin
          Type: BaseDataVariableType
          DataType: Size
          Value: 30.0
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
          Value: 1
        - Name: WordWrap
          Type: BaseDataVariableType
          DataType: Boolean
          Value: true
        - Name: LeftMargin
          Type: BaseDataVariableType
          DataType: Size
          Value: 10.0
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
        - Name: RightMargin
          Type: BaseDataVariableType
          DataType: Size
          Value: 10.0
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
      - Name: EquipmentPicture
        Type: ReportImage
        Children:
        - Name: Path
          Type: BaseDataVariableType
          DataType: ResourceUri
          Value: "ns=8;%PROJECTDIR%/imgs/AdvancedSVG/Conveyor.svg"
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
        - Name: HorizontalAlignment
          Type: BaseVariableType
          DataType: HorizontalAlignment
          Value: 2
        - Name: VerticalAlignment
          Type: BaseVariableType
          DataType: VerticalAlignment
          Value: 1
    - Name: PageBreak1
      Type: PageBreak
    - Name: HistogramTitle
      Type: PanelSection
      Children:
      - Name: Height
        Type: BaseDataVariableType
        DataType: Size
        Value: 20.0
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
      - Name: Label1
        Type: ReportLabel
        Children:
        - Name: Width
          Type: BaseDataVariableType
          DataType: Size
          Value: 100.0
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
```


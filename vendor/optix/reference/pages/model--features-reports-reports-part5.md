# Nodes/Reports/Reports.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Reports/Reports.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (ReportsCategoryFolder)
- Nodes: 706
- Most common types: BaseDataVariableType 405, EUInformationType 65, BaseVariableType 50, BaseObjectType 40, DynamicLink 19, PropertyType 13, ButtonStyle 12, ReportLabel 11
- Part 5 of 9: the file continues in the next page.

```yaml
            DataType: Size
            Value: 100.0
          - Name: AutoScale
            Type: BaseDataVariableType
            DataType: Boolean
            Value: true
          - Name: Interactive
            Type: BaseDataVariableType
            DataType: Boolean
            Value: true
        - Name: LegendVisible
          Type: BaseDataVariableType
          DataType: Boolean
          Value: true
        - Class: Reference
          Target: ns=3;i=1201
          Direction: Forward
        - Name: TimeRanges
          Type: BaseObjectType
        - Class: Reference
          Target: ns=3;i=1209
          Direction: Forward
        - Name: Width
          Type: BaseDataVariableType
          DataType: Size
          Value: 180.0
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
          Value: 80.0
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
        - Name: ReferenceTimeZone
          Type: BaseDataVariableType
          DataType: ReferenceTimeZone
          Value: 1
        - Name: HorizontalAlignment
          Type: BaseVariableType
          DataType: HorizontalAlignment
          Value: 2
        - Name: VerticalAlignment
          Type: BaseVariableType
          DataType: VerticalAlignment
          Value: 2
        - Name: TopMargin
          Type: BaseDataVariableType
          DataType: Size
          Value: 8.0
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
          Value: 16.0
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
        - Name: Model
          Type: NodePointer
          DataType: NodeId
          Value: "/Objects/FeaturesDemo2/DataStores/EmbeddedDatabase"
          Children:
          - Name: ItemKind
            Type: PropertyType
            DataType: NodeId
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
        - Name: Mode
          Type: BaseDataVariableType
          DataType: TrendModeEnum
        - Name: Query
          Type: BaseDataVariableType
          DataType: String
          Children:
          - Name: StringFormatter1
            Type: StringFormatter
            Children:
            - Name: Format
              Type: BaseDataVariableType
              DataType: LocalizedText
              ReferenceType: HasParameter
              Value: {"LocaleId":"en-US","Text":"SELECT * FROM DataLogger WHERE LocalTimestamp BETWEEN {#start:sql_literal} AND {#stop:sql_literal}"}
            - Name: ns=2;Sourcestart
              Type: BaseDataVariableType
              DataType: BaseDataType
              ReferenceType: HasSource
              Children:
              - Name: ExpressionEvaluator1
                Type: ExpressionEvaluator
                Children:
                - Name: Expression
                  Type: BaseDataVariableType
                  DataType: String
                  ReferenceType: HasParameter
                  Value: "{#stop}-{#duration}"
                - Name: ns=2;Sourcestop
                  Type: BaseDataVariableType
                  DataType: BaseDataType
                  ReferenceType: HasSource
                  Children:
                  - Name: DynamicLink
                    Type: DynamicLink
                    DataType: NodePath
                    Value: "../../../../../../../../PrintDateTime"
                - Name: ns=2;Sourceduration
                  Type: BaseDataVariableType
                  DataType: BaseDataType
                  ReferenceType: HasSource
                  Children:
                  - Name: DynamicLink
                    Type: DynamicLink
                    DataType: NodePath
                    Value: "../../../../../XAxis/Window"
            - Name: ns=2;Sourcestop
              Type: BaseDataVariableType
              DataType: BaseDataType
              ReferenceType: HasSource
              Children:
              - Name: DynamicLink
                Type: DynamicLink
                DataType: NodePath
                Value: "../../../../../../PrintDateTime"
    - Name: PageBreak4
      Type: PageBreak
    - Name: DataloggerTitle
      Type: PanelSection
      Children:
      - Name: Height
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
      - Name: Title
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
              Type: BaseDataVariableType
              DataType: LocalizedText
            - Name: Description
              Type: BaseDataVariableType
              DataType: LocalizedText
        - Name: Text
          Type: BaseDataVariableType
          DataType: LocalizedText
          Value: {"NamespaceIndex":8,"TextId":"Datalogger"}
        - Name: HorizontalAlignment
          Type: BaseVariableType
          DataType: HorizontalAlignment
          Value: 2
        - Name: VerticalAlignment
          Type: BaseVariableType
          DataType: VerticalAlignment
        - Name: TextHorizontalAlignment
          Type: BaseVariableType
          DataType: TextHorizontalAlignment
          Value: 1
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
      - Name: Query
        Type: ReportLabel
        Children:
        - Name: HorizontalAlignment
          Type: BaseVariableType
          DataType: HorizontalAlignment
          Value: 3
        - Name: VerticalAlignment
          Type: BaseVariableType
          DataType: VerticalAlignment
          Value: 1
        - Name: Text
```


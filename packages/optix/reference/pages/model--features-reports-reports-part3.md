# Nodes/Reports/Reports.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Reports/Reports.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (ReportsCategoryFolder)
- Nodes: 706
- Most common types: BaseDataVariableType 405, EUInformationType 65, BaseVariableType 50, BaseObjectType 40, DynamicLink 19, PropertyType 13, ButtonStyle 12, ReportLabel 11
- Part 3 of 9: the file continues in the next page.

```yaml
              Type: BaseDataVariableType
              DataType: LocalizedText
            - Name: Description
              Type: BaseDataVariableType
              DataType: LocalizedText
        - Name: Text
          Type: BaseDataVariableType
          DataType: LocalizedText
          Value: {"NamespaceIndex":8,"TextId":"HistogramChart"}
        - Name: HorizontalAlignment
          Type: BaseVariableType
          DataType: HorizontalAlignment
          Value: 2
        - Name: VerticalAlignment
          Type: BaseVariableType
          DataType: VerticalAlignment
          Value: 2
        - Name: TextHorizontalAlignment
          Type: BaseVariableType
          DataType: TextHorizontalAlignment
          Value: 1
    - Name: HistogramChart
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
      - Name: HistogramChart1
        Type: ReportHistogramChart
        Children:
        - Name: Model
          Type: NodePointer
          DataType: NodeId
          Value: "/Objects/FeaturesDemo2/Model/Data/DataLogger"
          Children:
          - Name: ItemKind
            Type: PropertyType
            DataType: NodeId
            Value: "/Objects/FeaturesDemo2/Model/Data/Histogram/Variable1"
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
        - Name: Label
          Type: BaseDataVariableType
          DataType: LocalizedText
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "{Item}@BrowseName"
        - Name: Value
          Type: BaseDataVariableType
          DataType: Double
          Children:
          - Name: ExpressionEvaluator1
            Type: ExpressionEvaluator
            Children:
            - Name: Expression
              Type: BaseDataVariableType
              DataType: String
              ReferenceType: HasParameter
              Value: "ABS({0})"
            - Name: ns=2;Source0
              Type: BaseDataVariableType
              DataType: BaseDataType
              ReferenceType: HasSource
              Children:
              - Name: DynamicLink
                Type: DynamicLink
                DataType: NodePath
                Value: "{Item}@Value"
        - Class: Reference
          Target: ns=3;i=1105
          Direction: Forward
        - Name: Item
          Type: Alias
          DataType: NodeId
          Children:
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
            Value: "/Objects/FeaturesDemo2/Model/Data/Histogram/Variable1"
        - Name: HorizontalAlignment
          Type: BaseVariableType
          DataType: HorizontalAlignment
          Value: 2
        - Name: VerticalAlignment
          Type: BaseVariableType
          DataType: VerticalAlignment
          Value: 2
        - Name: Query
          Type: BaseDataVariableType
          DataType: String
          Value: "SELECT * FROM Model WHERE BrowseName LIKE 'datalogger%'"
        - Name: Height
          Type: BaseDataVariableType
          DataType: Size
          Value: 76.19999694824219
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
        - Name: Orientation
          Type: BaseDataVariableType
          DataType: OrientationEnum
        - Name: ValueAxisVisible
          Type: BaseDataVariableType
          DataType: Boolean
          Value: true
        - Name: ValueVisible
          Type: BaseDataVariableType
          DataType: Boolean
          Value: true
        - Name: LabelVisible
          Type: BaseDataVariableType
          DataType: Boolean
          Value: true
        - Name: Width
          Type: BaseDataVariableType
          DataType: Size
          Value: 150.0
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
    - Name: PageBreak2
      Type: PageBreak
    - Name: PieChartTitle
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
              Type: BaseDataVariableType
              DataType: LocalizedText
            - Name: Description
              Type: BaseDataVariableType
              DataType: LocalizedText
        - Name: Text
          Type: BaseDataVariableType
          DataType: LocalizedText
          Value: {"NamespaceIndex":8,"TextId":"PieChart"}
        - Name: HorizontalAlignment
          Type: BaseVariableType
          DataType: HorizontalAlignment
          Value: 2
        - Name: VerticalAlignment
          Type: BaseVariableType
          DataType: VerticalAlignment
          Value: 2
        - Name: TextHorizontalAlignment
          Type: BaseVariableType
          DataType: TextHorizontalAlignment
          Value: 1
    - Name: PieChart
      Type: PanelSection
      Children:
      - Name: Height
        Type: BaseDataVariableType
        DataType: Size
        Value: 127.0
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
      - Name: PieChart1
        Type: ReportPieChart
        Children:
        - Name: Model
          Type: NodePointer
          DataType: NodeId
          Value: "/Objects/FeaturesDemo2/Model/Data/DataLogger"
          Children:
          - Name: ItemKind
            Type: PropertyType
            DataType: NodeId
            Value: "/Objects/FeaturesDemo2/Model/Data/DataLogger/dataloggerVariable1"
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
        - Name: Label
          Type: BaseDataVariableType
          DataType: LocalizedText
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "{Item}@BrowseName"
        - Name: Value
          Type: BaseDataVariableType
          DataType: Double
          Children:
          - Name: ExpressionEvaluator1
            Type: ExpressionEvaluator
            Children:
            - Name: Expression
              Type: BaseDataVariableType
              DataType: String
```


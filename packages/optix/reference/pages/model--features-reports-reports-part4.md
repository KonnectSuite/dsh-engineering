# Nodes/Reports/Reports.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Reports/Reports.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (ReportsCategoryFolder)
- Nodes: 706
- Most common types: BaseDataVariableType 405, EUInformationType 65, BaseVariableType 50, BaseObjectType 40, DynamicLink 19, PropertyType 13, ButtonStyle 12, ReportLabel 11
- Part 4 of 9: the file continues in the next page.

```yaml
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
          Target: ns=3;i=1104
          Direction: Forward
        - Name: Item
          Type: Alias
          DataType: NodeId
          Children:
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
            Value: "/Objects/FeaturesDemo2/Model/Data/DataLogger/dataloggerVariable1"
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
        - Name: Width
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
        - Name: Height
          Type: BaseDataVariableType
          DataType: Size
          Value: 101.5999984741211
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
    - Name: PageBreak3
      Type: PageBreak
    - Name: TrendTitle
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
      - Name: Label1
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
          Value: {"NamespaceIndex":8,"TextId":"Trend"}
        - Name: VerticalAlignment
          Type: BaseVariableType
          DataType: VerticalAlignment
          Value: 2
        - Name: HorizontalAlignment
          Type: BaseVariableType
          DataType: HorizontalAlignment
          Value: 2
        - Name: TextHorizontalAlignment
          Type: BaseVariableType
          DataType: TextHorizontalAlignment
          Value: 1
    - Name: Trend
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
      - Name: Trend1
        Type: ReportTrend
        Children:
        - Name: Pens
          Type: BaseObjectType
          Children:
          - Name: dataloggerVariable1
            Type: TrendPen
            DataType: BaseDataType
            Children:
            - Name: Thickness
              Type: BaseDataVariableType
              DataType: Size
              Value: -1.0
            - Name: Enabled
              Type: BaseDataVariableType
              DataType: Boolean
              Value: true
            - Name: Thresholds
              Type: BaseObjectType
            - Name: Color
              Type: BaseDataVariableType
              DataType: Color
              Value: "#1b5583"
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "../../Model/VariablesToLog/dataloggerVariable1/LastValue"
              Children:
              - Name: Mode
                Type: BaseVariableType
                DataType: DynamicLinkMode
                Value: 2
          - Name: dataloggerVariable2
            Type: TrendPen
            DataType: BaseDataType
            Children:
            - Name: Thickness
              Type: BaseDataVariableType
              DataType: Size
              Value: -1.0
            - Name: Enabled
              Type: BaseDataVariableType
              DataType: Boolean
              Value: true
            - Name: Thresholds
              Type: BaseObjectType
            - Name: Color
              Type: BaseDataVariableType
              DataType: Color
              Value: "#f3da08"
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "../../Model/VariablesToLog/dataloggerVariable2/LastValue"
              Children:
              - Name: Mode
                Type: BaseVariableType
                DataType: DynamicLinkMode
                Value: 2
          - Name: dataloggerVariable3
            Type: TrendPen
            DataType: BaseDataType
            Children:
            - Name: Thickness
              Type: BaseDataVariableType
              DataType: Size
              Value: -1.0
            - Name: Enabled
              Type: BaseDataVariableType
              DataType: Boolean
              Value: true
            - Name: Thresholds
              Type: BaseObjectType
            - Name: Color
              Type: BaseDataVariableType
              DataType: Color
              Value: "#ff7514"
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "../../Model/VariablesToLog/dataloggerVariable3/LastValue"
              Children:
              - Name: Mode
                Type: BaseVariableType
                DataType: DynamicLinkMode
                Value: 2
        - Class: Reference
          Target: ns=3;i=1129
          Direction: Forward
        - Name: XAxis
          Type: DateTimeAxis
          Children:
          - Name: Follow
            Type: BaseDataVariableType
            DataType: Boolean
          - Name: Window
            Type: BaseDataVariableType
            DataType: Duration
            Value: "0:00:05:00.0000000"
          - Name: Interactive
            Type: BaseDataVariableType
            DataType: Boolean
          - Name: Time
            Type: BaseDataVariableType
            DataType: DateTime
            Children:
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "../../../../../PrintDateTime"
        - Name: YAxis
          Type: ValueAxis
          Children:
          - Name: Position
            Type: BaseDataVariableType
            DataType: HorizontalPositionEnum
          - Name: MinValue
            Type: BaseDataVariableType
            DataType: Size
            Value: -100.0
          - Name: MaxValue
            Type: BaseDataVariableType
```


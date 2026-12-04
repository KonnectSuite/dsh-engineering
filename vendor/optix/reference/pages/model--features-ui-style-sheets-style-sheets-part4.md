# Nodes/UI/StyleSheets/StyleSheets.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/StyleSheets/StyleSheets.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 652
- Most common types: BaseDataVariableType 369, BaseObjectType 119, ButtonStyle 42, AccordionStyle 7, ChartStyle 7, CheckBoxStyle 7, DataListStyle 7, GaugeStyle 7
- Part 4 of 7: the file continues in the next page.

```yaml
    DataType: Color
    Value: "#212d3b"
  - Name: InteractiveColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#28394a"
  - Name: InteractiveColorGradientPercent
    Type: BaseDataVariableType
    DataType: Float
  - Name: TextColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#ffffff"
  - Name: BorderWidth
    Type: BaseDataVariableType
    DataType: Size
  - Name: DataInputBackgroundColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#212d3b"
  - Name: DataInputTextColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#ffffff"
  - Name: FontPixelSize
    Type: BaseDataVariableType
    DataType: Float
    Value: 16.0
  - Name: BorderColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#3b5067"
  - Name: FontFamily
    Type: BaseDataVariableType
    DataType: Font
  - Name: ButtonStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ButtonStyle
    - Name: Accent
      Type: ButtonStyle
      Children:
      - Name: Color
        Type: BaseDataVariableType
        DataType: Color
        Value: "#65b2ef"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#075982"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
    - Name: BorderedRectangular
      Type: ButtonStyle
      Children:
      - Name: Color
        Type: BaseDataVariableType
        DataType: Color
        Value: "#65b2ef"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#28394a"
      - Name: BorderWidth
        Type: BaseDataVariableType
        DataType: Size
        Value: 5.0
    - Name: BorderedCircular
      Type: ButtonStyle
      Children:
      - Name: Color
        Type: BaseDataVariableType
        DataType: Color
        Value: "#65b2ef"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#28394a"
      - Name: BorderWidth
        Type: BaseDataVariableType
        DataType: Size
        Value: 5.0
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
        Value: -1.0
    - Name: Emergency
      Type: ButtonStyle
      Children:
      - Name: Color
        Type: BaseDataVariableType
        DataType: Color
        Value: "#eb001b"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#f8e71c"
      - Name: BorderWidth
        Type: BaseDataVariableType
        DataType: Size
        Value: 5.0
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
        Value: -1.0
    - Name: Transparent
      Type: ButtonStyle
      Children:
      - Name: Color
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
      - Name: BorderWidth
        Type: BaseDataVariableType
        DataType: Size
  - Name: InputBoxStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: InputBoxStyle
      Children:
      - Name: PlaceHolderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#6e7f91"
  - Name: SwitchStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: SwitchStyle
      Children:
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#223748"
      - Name: HandleBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#cfcfcf"
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
        Value: -1.0
  - Name: GaugeStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: GaugeStyle
      Children:
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#65b2ef"
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
        Value: -1.0
      - Name: HandleSize
        Type: BaseDataVariableType
        DataType: Size
        Value: 23.0
  - Name: NavigationPanelStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: NavigationPanelStyle
      Children:
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
      - Name: IconUsesTextColor
        Type: BaseDataVariableType
        DataType: Boolean
        Value: true
  - Name: ChartStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ChartStyle
      Children:
      - Name: GridColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#304155"
      - Name: AxisColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#304155"
  - Name: DataListStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: DataListStyle
      Children:
      - Name: BorderWidth
        Type: BaseDataVariableType
        DataType: Size
        Value: 1.0
      - Name: HorizontalLineColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#151e27"
      - Name: VerticalLineColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#151e27"
      - Name: HeaderBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#65b2ef"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#212d3b"
      - Name: HeaderTextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#65b2ef"
  - Name: ToolTipStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ToolTipStyle
      Children:
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#243140"
  - Name: ScrollBarStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ScrollBarStyle
      Children:
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#1b2733"
  - Name: AccordionStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: AccordionStyle
  - Name: PieChartStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: PieChartStyle
      Children:
      - Name: HoleSizePercent
        Type: BaseDataVariableType
        DataType: Percentage
        Children:
        - Name: DynamicLink
          Type: DynamicLink
          DataType: NodePath
          Value: "../../../../Model/Data/PieChart/HoleSizePercent"
  - Name: HistogramChartStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: HistogramChartStyle
  - Name: LabelStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: LabelStyle
  - Name: RadioButtonStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: RadioButtonStyle
      Children:
      - Name: IndicatorSize
        Type: BaseDataVariableType
        DataType: Size
        Value: 20.0
  - Name: CheckBoxStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: CheckBoxStyle
      Children:
      - Name: IndicatorSize
        Type: BaseDataVariableType
        DataType: Size
        Value: 18.0
  - Name: RectangleStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: RectangleStyle
      Children:
      - Name: BorderThickness
        Type: BaseDataVariableType
        DataType: Size
  - Name: ScreenStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ScreenStyle
- Name: SpaceShip
  Type: StyleSheet
  WriteMask: BrowseName|DataType|Description|DisplayName|MinimumSamplingInterval|UserAccessLevel
  Children:
  - Name: WindowColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#95a5b9"
  - Name: InteractiveBackgroundColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#41445f"
  - Name: InteractiveColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#41445f"
  - Name: InteractiveColorGradientPercent
    Type: BaseDataVariableType
    DataType: Float
  - Name: TextColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#ffffff"
  - Name: BorderWidth
    Type: BaseDataVariableType
    DataType: Size
  - Name: DataInputBackgroundColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#212d3b"
  - Name: DataInputTextColor
```


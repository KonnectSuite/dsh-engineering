# Nodes/UI/StyleSheets/StyleSheets.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/StyleSheets/StyleSheets.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 652
- Most common types: BaseDataVariableType 369, BaseObjectType 119, ButtonStyle 42, AccordionStyle 7, ChartStyle 7, CheckBoxStyle 7, DataListStyle 7, GaugeStyle 7
- Part 3 of 7: the file continues in the next page.

```yaml
        Type: BaseDataVariableType
        DataType: Size
        Value: 8.0
  - Name: PieChartStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: PieChartStyle
      Children:
      - Name: HoleSizePercent
        Type: BaseDataVariableType
        DataType: Percentage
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
  - Name: FontFamily
    Type: BaseDataVariableType
    DataType: Font
    Value: "Roboto"
  - Name: RectangleStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: RectangleStyle
  - Name: ScreenStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ScreenStyle
- Name: MaterialDark
  Type: StyleSheet
  WriteMask: BrowseName|DataType|Description|DisplayName|MinimumSamplingInterval|UserAccessLevel
  Children:
  - Name: WindowColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#121212"
  - Name: AccentColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#00bcd4"
  - Name: InteractiveColorGradientPercent
    Type: BaseDataVariableType
    DataType: Float
  - Name: TextColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#e4e4e4"
  - Name: AccentTextColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#ffffff"
  - Name: DataInputBackgroundColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#1c1c1c"
  - Name: DataInputTextColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#ebebeb"
  - Name: InteractiveBackgroundColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#303030"
  - Name: BorderWidth
    Type: BaseDataVariableType
    DataType: Size
  - Name: InteractiveColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#242424"
  - Name: FontPixelSize
    Type: BaseDataVariableType
    DataType: Float
    Value: 16.0
  - Name: BorderColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#b3b3b3"
  - Name: ButtonStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ButtonStyle
      Children:
      - Name: PressedColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#1b1b1b"
    - Name: Accent
      Type: ButtonStyle
      Children:
      - Name: Color
        Type: BaseDataVariableType
        DataType: Color
        Value: "#00bcd4"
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
        Value: "#00bcd4"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#242424"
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
        Value: "#00bcd4"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#242424"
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
        Value: "#e4e4e4"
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
  - Name: SwitchStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: SwitchStyle
      Children:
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
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
        Value: -1.0
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#00bcd4"
      - Name: HandleSize
        Type: BaseDataVariableType
        DataType: Size
        Value: 22.0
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
  - Name: DataListStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: DataListStyle
  - Name: ToolTipStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ToolTipStyle
      Children:
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#242424"
  - Name: ScrollBarStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ScrollBarStyle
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
  - Name: ScreenColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#121212"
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
- Name: FriendlyDark
  Type: StyleSheet
  WriteMask: BrowseName|DataType|Description|DisplayName|MinimumSamplingInterval|UserAccessLevel
  Children:
  - Name: WindowColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#151e27"
  - Name: AccentColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#65b2ef"
  - Name: InteractiveBackgroundColor
    Type: BaseDataVariableType
```


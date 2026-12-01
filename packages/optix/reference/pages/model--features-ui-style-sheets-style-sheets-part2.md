# Nodes/UI/StyleSheets/StyleSheets.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/StyleSheets/StyleSheets.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 652
- Most common types: BaseDataVariableType 369, BaseObjectType 119, ButtonStyle 42, AccordionStyle 7, ChartStyle 7, CheckBoxStyle 7, DataListStyle 7, GaugeStyle 7
- Part 2 of 7: the file continues in the next page.

```yaml
        DataType: Size
        Value: -1.0
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#f7f7f7"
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
      Children:
      - Name: VerticalLineColor
        Type: BaseDataVariableType
        DataType: Color
  - Name: ToolTipStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ToolTipStyle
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
- Name: FeatureDemo2
  Type: StyleSheet
  Children:
  - Name: WindowColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#ffffff"
  - Name: AccentColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#235d9f"
  - Name: AccentBorderColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#075982"
  - Name: FontPixelSize
    Type: BaseDataVariableType
    DataType: Float
    Value: 16.0
  - Name: DisabledOpacity
    Type: BaseDataVariableType
    DataType: Float
    Value: 0.6499999761581421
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
        Value: "#235d9f"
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
        Value: "#235d9f"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#e4e4e4"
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
        Value: "#235d9f"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#e4e4e4"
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
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
      - Name: BorderWidth
        Type: BaseDataVariableType
        DataType: Size
      - Name: Color
        Type: BaseDataVariableType
        DataType: Color
        Value: "#3b3b3b00"
  - Name: InputBoxStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: InputBoxStyle
      Children:
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#b3b3b300"
      - Name: FocusBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#235d9f00"
  - Name: SwitchStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: SwitchStyle
      Children:
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
        Value: 16.0
      - Name: ActiveBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#075982"
      - Name: FocusBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#235d9f00"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#f0f0f0"
  - Name: GaugeStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: GaugeStyle
  - Name: NavigationPanelStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: NavigationPanelStyle
      Children:
      - Name: InactiveColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#e4e4e400"
      - Name: ActivePrimaryColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#007aff"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#e4e4e400"
      - Name: FontSize
        Type: BaseDataVariableType
        DataType: Size
        Value: 14.0
      - Name: IconUsesTextColor
        Type: BaseDataVariableType
        DataType: Boolean
        Value: true
      - Name: FontWeight
        Type: BaseDataVariableType
        DataType: FontWeightEnum
        Value: 700
      - Name: InactiveTextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#9e9e9e"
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
      Children:
      - Name: SelectionBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#235d9f"
  - Name: ToolTipStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ToolTipStyle
  - Name: ScrollBarStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ScrollBarStyle
      Children:
      - Name: HandleBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#b3b3b300"
      - Name: Size
        Type: BaseDataVariableType
        DataType: Size
        Value: 17.0
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#235d9f"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#f0f0f000"
  - Name: AccordionStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: AccordionStyle
      Children:
      - Name: BorderWidth
        Type: BaseDataVariableType
        DataType: Size
      - Name: HeaderBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#dbdfe2"
      - Name: ContentBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#dbdfe2"
      - Name: HeaderIconPosition
        Type: BaseDataVariableType
        DataType: HeaderIconPositionEnum
      - Name: Radius
```


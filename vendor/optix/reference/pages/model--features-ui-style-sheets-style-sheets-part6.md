# Nodes/UI/StyleSheets/StyleSheets.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/StyleSheets/StyleSheets.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 652
- Most common types: BaseDataVariableType 369, BaseObjectType 119, ButtonStyle 42, AccordionStyle 7, ChartStyle 7, CheckBoxStyle 7, DataListStyle 7, GaugeStyle 7
- Part 6 of 7: the file continues in the next page.

```yaml
  - Name: PieChartStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: PieChartStyle
  - Name: HistogramChartStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: HistogramChartStyle
      Children:
      - Name: Spacing
        Type: BaseDataVariableType
        DataType: Size
        Value: 15.0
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
- Name: ISA101
  Type: StyleSheet
  Children:
  - Name: FontPixelSize
    Type: BaseDataVariableType
    DataType: Float
    Value: 16.0
  - Name: FontFamily
    Type: BaseDataVariableType
    DataType: Font
  - Name: FontItalic
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: AccentColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#3f3f3f"
  - Name: AccentTextColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#ffffff"
  - Name: WindowColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#e0e0e0"
  - Name: BorderColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#3f3f3f"
  - Name: DataInputBackgroundColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#ffffff"
  - Name: DataInputTextColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#3b3b3b"
  - Name: TextColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#69696a"
  - Name: InteractiveColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#f6f6f6"
  - Name: InteractiveBackgroundColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#a0a0a4"
  - Name: InteractiveColorGradientPercent
    Type: BaseDataVariableType
    DataType: Float
  - Name: FocusColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#c0c0c0"
  - Name: AccentBorderColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#3f3f3f"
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
        Value: "#3f3f3f"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#3f3f3f"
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
        Value: "#3f3f3f"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#f6f6f6"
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
        Value: "#3f3f3f"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#f6f6f6"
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
        Value: "#69696a"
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
        Value: "#cfcfcf"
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
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#3f3f3f"
      - Name: ActiveBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#3f3f3f"
      - Name: ActiveBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#3f3f3f"
  - Name: GaugeStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: GaugeStyle
      Children:
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
        Value: -1.0
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#a0a0a4"
      - Name: ToolTipBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#a0a0a4"
  - Name: NavigationPanelStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: NavigationPanelStyle
      Children:
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#f6f6f6"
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
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: GridColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#e4e4e4"
  - Name: DataListStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: DataListStyle
      Children:
      - Name: SelectionBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#cce8ff"
      - Name: SelectionTextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#3b3b3b"
      - Name: HeaderBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ebf3f6"
      - Name: HeaderTextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#0070a3"
      - Name: AlternateBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#f8f8f8"
      - Name: HorizontalLineColor
        Type: BaseDataVariableType
        DataType: Color
      - Name: HoverBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#edf7ff"
      - Name: HeaderBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#d2d2d2"
      - Name: VerticalLineColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#d2d2d2"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#3b3b3b"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
  - Name: ToolTipStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ToolTipStyle
      Children:
```


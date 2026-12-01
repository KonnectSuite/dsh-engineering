# Nodes/UI/StyleSheets/StyleSheets.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/StyleSheets/StyleSheets.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 652
- Most common types: BaseDataVariableType 369, BaseObjectType 119, ButtonStyle 42, AccordionStyle 7, ChartStyle 7, CheckBoxStyle 7, DataListStyle 7, GaugeStyle 7
- Part 5 of 7: the file continues in the next page.

```yaml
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
    Value: "Share Tech Mono"
  - Name: Radius
    Type: BaseDataVariableType
    DataType: Size
  - Name: AccentColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#55ffdf"
  - Name: FocusColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#55ffdf"
  - Name: AccentTextColor
    Type: BaseDataVariableType
    DataType: Color
    Value: "#41445f"
  - Name: ButtonStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ButtonStyle
      Children:
      - Name: FocusBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: PressedBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#375454"
      - Name: Color
        Type: BaseDataVariableType
        DataType: Color
        Value: "#41445f"
      - Name: PressedColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#41445f"
      - Name: BorderWidth
        Type: BaseDataVariableType
        DataType: Size
        Value: 2.0
    - Name: Accent
      Type: ButtonStyle
      Children:
      - Name: Color
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: FocusBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#41445f"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#41445f"
    - Name: BorderedRectangular
      Type: ButtonStyle
      Children:
      - Name: Color
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#41445f"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#41445f"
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
        Value: "#55ffdf"
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#41445f"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#41445f"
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
      - Name: FocusBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#0c1524"
  - Name: SwitchStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: SwitchStyle
      Children:
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#41445f"
      - Name: HandleBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#cfcfcf"
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
        Value: -1.0
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#41445f"
      - Name: ActiveBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#375454"
  - Name: GaugeStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: GaugeStyle
      Children:
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: Radius
        Type: BaseDataVariableType
        DataType: Size
        Value: 3.0
      - Name: HandleSize
        Type: BaseDataVariableType
        DataType: Size
        Value: 18.0
      - Name: ForegroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#0c1524"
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
        Value: 2.0
      - Name: VerticalLineColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#60657700"
      - Name: HeaderBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#37545481"
      - Name: HeaderBackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#375454"
      - Name: SelectionTextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#375454"
      - Name: SelectionBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: BorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#3b506700"
      - Name: HorizontalLineColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#606577bd"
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
      - Name: Size
        Type: BaseDataVariableType
        DataType: Size
        Value: 10.0
      - Name: AutoHide
        Type: BaseDataVariableType
        DataType: Boolean
        Value: true
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#55ffdf"
      - Name: HandleBorderColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#61e4cb"
      - Name: HandleRadius
        Type: BaseDataVariableType
        DataType: Size
        Value: 3.0
  - Name: AccordionStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: AccordionStyle
```


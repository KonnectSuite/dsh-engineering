# Nodes/UI/StyleSheets/StyleSheets.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/StyleSheets/StyleSheets.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 652
- Most common types: BaseDataVariableType 369, BaseObjectType 119, ButtonStyle 42, AccordionStyle 7, ChartStyle 7, CheckBoxStyle 7, DataListStyle 7, GaugeStyle 7
- Part 7 of 7: the file continues in the next page.

```yaml
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#ffffff"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#a0a0a4"
  - Name: ScrollBarStyles
    Type: BaseObjectType
    Children:
    - Name: Default
      Type: ScrollBarStyle
      Children:
      - Name: HandleColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#d1d1d1"
      - Name: BackgroundColor
        Type: BaseDataVariableType
        DataType: Color
        Value: "#f6f6f6"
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
```


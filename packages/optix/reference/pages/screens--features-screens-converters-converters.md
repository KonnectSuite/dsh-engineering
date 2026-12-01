# Nodes/UI/Screens/Converters/Converters.yaml (screens)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/Screens/Converters/Converters.yaml`
- Archive sha256 `b77694d76a629ed0...`



## ExpressionEvaluators

Nodes: 670. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 312 |
| `BaseDataVariableType` | 156 |
| `Label` | 57 |
| `DynamicLink` | 52 |
| `Rectangle` | 27 |
| `BaseCard` | 12 |
| `ColumnLayout` | 12 |
| `ExpressionEvaluator` | 12 |
| `PropertyType` | 10 |
| `SpinBox` | 5 |
| `BaseObjectType` | 3 |
| `RowLayout` | 3 |
| `StringFormatter` | 2 |
| `(untyped)` | 1 |
| `Button` | 1 |
| `EventHandler` | 1 |
| `MouseClickEvent` | 1 |
| `NodePointer` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../../../../../VariableDefinitions/Variable0Value/Value
- ns=2;Source1 <- ../../../../../../../../VariableDefinitions/Variable1Value/Value
- ns=2;Source2 <- ../../../../../../../../VariableDefinitions/Variable2Value/Value
- ns=2;Source3 <- ../../../../../../../../VariableDefinitions/Variable3Value/Value
- ns=2;Source4 <- ../../../../../../../../VariableDefinitions/Variable4Value/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../../../../../VariableDefinitions/Variable0Value/Value
- ns=2;Source1 <- ../../../../../../../../VariableDefinitions/Variable1Value/Value
- ns=2;Source2 <- ../../../../../../../../VariableDefinitions/Variable2Value/Value
- ns=2;Source3 <- ../../../../../../../../VariableDefinitions/Variable3Value/Value
- ns=2;Source4 <- ../../../../../../../../VariableDefinitions/Variable4Value/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../../../../../VariableDefinitions/Variable0Value/Value
- ns=2;Source1 <- ../../../../../../../../VariableDefinitions/Variable1Value/Value
- ns=2;Source2 <- ../../../../../../../../VariableDefinitions/Variable2Value/Value
- ns=2;Source3 <- ../../../../../../../../VariableDefinitions/Variable3Value/Value
- ns=2;Source4 <- ../../../../../../../../VariableDefinitions/Variable4Value/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../../../../../VariableDefinitions/Variable0Value/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../../../../../VariableDefinitions/Variable0Value/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../../../../../VariableDefinitions/Variable0Value/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../../../../../VariableDefinitions/Variable1Value/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../../../../../VariableDefinitions/Variable1Value/Value
- ... 12 more

## StringFormatters

Nodes: 309. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 115 |
| `BaseDataVariableType` | 73 |
| `DynamicLink` | 26 |
| `PropertyType` | 26 |
| `Label` | 14 |
| `Rectangle` | 10 |
| `NodePointer` | 9 |
| `StringFormatter` | 6 |
| `(untyped)` | 4 |
| `Alias` | 4 |
| `BaseCard` | 4 |
| `ListBox` | 4 |
| `BaseObjectType` | 3 |
| `ColumnLayout` | 2 |
| `RowLayout` | 2 |
| `SpinBox` | 2 |
| `Button` | 1 |
| `DateTimePicker` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../ListBox1/SelectedItem@Description
- ns=2;Source1 <- ../../../../Input/Value
- Value <- /Objects/FeaturesDemo2/NetLogic/ClockLogic/Time
- DisplayValuePath <- {Item}@DisplayName
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../ListBox1/SelectedItem@Description
- ns=2;Source1 <- ../../../../Input/Value
- DisplayValuePath <- {Item}@DisplayName
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../ListBox1/SelectedItem@Description
- ns=2;Source1 <- ../../../../Input/IntValue
- IntValue <- ../Value
- DisplayValuePath <- {Item}@DisplayName
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- ../../../../ListBox1/SelectedItem@Description
- ns=2;Source1 <- ../../../../Input/Text
- DisplayValuePath <- {Item}@DisplayName

## KeyValueConverters

Nodes: 341. Distinct widget types: 22.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 124 |
| `BaseVariableType` | 94 |
| `ValueMapPair` | 30 |
| `DynamicLink` | 20 |
| `Rectangle` | 14 |
| `Label` | 13 |
| `PropertyType` | 11 |
| `BaseObjectType` | 8 |
| `ValueMapConverter` | 5 |
| `BaseCard` | 4 |
| `RowLayout` | 3 |
| `ColumnLayout` | 2 |
| `Image` | 2 |
| `NodePointer` | 2 |
| `StringFormatter` | 2 |
| `Button` | 1 |
| `Ellipse` | 1 |
| `EventHandler` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- ../../CardTitle
- Text <- ../..@Description
- Source <- ../../../../../../../Control/SpinBox1/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- Target <- ../../Rotation@NodeId
- Running <- ../../../Running
- ns=2;Source0 <- ../../../../../RPM
- Source <- ../../../../../../../Control/SpinBox1/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- Source <- ../../../../../../../Control/SpinBox1/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- Source <- ../../../../../../../../Control/SpinBox1/Value
- Source <- ../../../../../../../../Control/SpinBox1/Value

## EngineeringUnitConverters

Nodes: 264. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 113 |
| `BaseDataVariableType` | 74 |
| `DynamicLink` | 21 |
| `Label` | 15 |
| `PropertyType` | 10 |
| `BaseObjectType` | 5 |
| `Rectangle` | 5 |
| `SpinBox` | 4 |
| `StringFormatter` | 4 |
| `ExpressionEvaluator` | 2 |
| `(untyped)` | 1 |
| `BaseCard` | 1 |
| `Button` | 1 |
| `EUConverter` | 1 |
| `EventHandler` | 1 |
| `LinearGauge` | 1 |
| `MouseClickEvent` | 1 |
| `NodePointer` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- MinValue <- ../../../ScalingChart/RawMinValue/Value
- MaxValue <- ../../../ScalingChart/RawMaxValue/Value
- ns=2;Source0 <- ../../../../LinearGauge1/Value
- ns=2;Source0 <- ../../../../../../LinearGauge1/Value
- RawMin <- ../../../../../ScalingChart/RawMinValue/Value
- RawMax <- ../../../../../ScalingChart/RawMaxValue/Value
- ScaledMin <- ../../../../../ScalingChart/ScaledMinValue/Value
- ScaledMax <- ../../../../../ScalingChart/ScaledMaxValue/Value
- Text <- ../../CardTitle
- Text <- ../..@Description
- Value <- ../../XyChartArray/Variable1[0,0]
- Value <- ../../XyChartArray/Variable1[1,0]
- Value <- ../../XyChartArray/Variable1[0,1]
- Value <- ../../XyChartArray/Variable1[1,1]
- PointArray <- ../../../Variable1
- ns=2;Source0 <- ../../../../RawMinValue/Value
- ns=2;Source0 <- ../../../../ScaledMinValue/Value

## ConditionalConverters

Nodes: 242. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 79 |
| `BaseVariableType` | 54 |
| `DynamicLink` | 21 |
| `PropertyType` | 20 |
| `Label` | 13 |
| `Rectangle` | 12 |
| `BaseObjectType` | 8 |
| `BaseCard` | 5 |
| `ConditionalConverter` | 5 |
| `ColumnLayout` | 4 |
| `RadioButton` | 4 |
| `StringFormatter` | 3 |
| `Button` | 2 |
| `EventHandler` | 2 |
| `MouseClickEvent` | 2 |
| `NodePointer` | 2 |
| `RowLayout` | 2 |
| `CircularGauge` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- ../../CardTitle
- Text <- ../..@Description
- Text <- ../../CardTitle
- Text <- ../..@Description
- Text <- ../../CardTitle
- Text <- ../..@Description
- Text <- ../../CardTitle
- Text <- ../..@Description
- VariableToModify <- ../../../../../Toggle@NodeId
- Condition <- ../../../Toggle
- Text <- ../../CardTitle
- Text <- ../..@Description
- Condition <- ../../../../../../Col1/Condition1/Enable/Checked
- ns=2;Source0 <- ../../../../../../../../../../Col1/Condition2/ValueSelector/Value
- Condition <- ../../../../../../../../../../Col2/Condition3/Options/OptionButton3/Checked
- Condition <- ../../../../../../../../../../../../Col2/Condition4/Button1/Toggle
- ns=2;Source0 <- ../../../../CircularGauge1/Value

## ConditionalConverter1

Nodes: 219. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 84 |
| `BaseVariableType` | 65 |
| `DynamicLink` | 15 |
| `PropertyType` | 14 |
| `BaseObjectType` | 5 |
| `Label` | 5 |
| `Rectangle` | 5 |
| `ExpressionEvaluator` | 4 |
| `MultiStateImageState` | 3 |
| `NodePointer` | 3 |
| `StringFormatter` | 3 |
| `PolyLine` | 2 |
| `RangeType` | 2 |
| `TextBox` | 2 |
| `Button` | 1 |
| `ConditionalConverter` | 1 |
| `EventHandler` | 1 |
| `LinearGauge` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;Source0 <- ../../../../Height
- ns=2;Source1 <- ../../../../../FillController/Value
- ns=2;Source0 <- ../../../../Height
- ns=2;Source1 <- ../../../../../WarningThreshold/Threshold
- ns=2;Source0 <- ../../../../Height
- ns=2;Source1 <- ../../../../../WarningThreshold/Threshold
- ns=2;Source0 <- ../../../../../../FillController/Value
- ns=2;Source1 <- (linked)
- Text <- ../Threshold
- Text <- ../Threshold
- ns=2;Source0 <- ../../../../FeatureArea/FillController/Value

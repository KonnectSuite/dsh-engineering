# Nodes/UI/Screens/OOP/OOP.yaml (screens)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/Screens/OOP/OOP.yaml`
- Archive sha256 `b77694d76a629ed0...`



## Aliases

Nodes: 309. Distinct widget types: 23.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 87 |
| `BaseVariableType` | 62 |
| `DynamicLink` | 39 |
| `Label` | 24 |
| `PropertyType` | 19 |
| `Rectangle` | 13 |
| `RowLayout` | 13 |
| `Switch` | 10 |
| `Alias` | 6 |
| `ColumnLayout` | 5 |
| `ExpressionEvaluator` | 5 |
| `Image` | 5 |
| `MyMotorWidget` | 5 |
| `BaseObjectType` | 3 |
| `NodePointer` | 3 |
| `(untyped)` | 2 |
| `StringFormatter` | 2 |
| `Button` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- SelectedValuePath <- {Item}@BrowseName
- Text <- ../../CardTitle
- Text <- ../..@Description
- CardTitle <- {MotorWidgetAlias}@BrowseName
- MotorWidgetAlias <- ../../MotorsDropDown/UISelectedItem
- Checked <- {MotorWidgetAlias}/Running
- ExpressionEvaluator1 <- ../../../../../Mode/ValueMode/Checked
- Checked <- {MotorWidgetAlias}/Mode
- Text <- ../../CardTitle
- Text <- ../..@Description
- CardTitle <- {MotorWidgetAlias}@BrowseName
- MotorWidgetAlias <- /Objects/FeaturesDemo2/Model/ObjectOrientedProgramming/Instances/CustomMotor1
- Checked <- {MotorWidgetAlias}/Running
- ExpressionEvaluator1 <- ../../../../../Mode/ValueMode/Checked
- Checked <- {MotorWidgetAlias}/Mode
- Text <- ../../CardTitle
- Text <- ../..@Description
- CardTitle <- {MotorWidgetAlias}@BrowseName
- Checked <- {MotorWidgetAlias}/Running
- ExpressionEvaluator1 <- ../../../../../Mode/ValueMode/Checked
- Checked <- {MotorWidgetAlias}/Mode
- Text <- ../../CardTitle
- Text <- ../..@Description
- CardTitle <- {MotorWidgetAlias}@BrowseName
- MotorWidgetAlias <- /Objects/FeaturesDemo2/Model/ObjectOrientedProgramming/Instances/CustomMotor3
- Checked <- {MotorWidgetAlias}/Running
- ExpressionEvaluator1 <- ../../../../../Mode/ValueMode/Checked
- Checked <- {MotorWidgetAlias}/Mode
- Text <- ../../CardTitle
- Text <- ../..@Description
- CardTitle <- {MotorWidgetAlias}@BrowseName
- MotorWidgetAlias <- /Objects/FeaturesDemo2/Model/ObjectOrientedProgramming/Instances/CustomMotor4
- Checked <- {MotorWidgetAlias}/Running
- ExpressionEvaluator1 <- ../../../../../Mode/ValueMode/Checked
- Checked <- {MotorWidgetAlias}/Mode

## RuntimeUI

Nodes: 383. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 164 |
| `BaseDataVariableType` | 76 |
| `PropertyType` | 50 |
| `DynamicLink` | 21 |
| `BaseObjectType` | 15 |
| `Label` | 12 |
| `Rectangle` | 6 |
| `(untyped)` | 5 |
| `Button` | 5 |
| `EventHandler` | 5 |
| `MouseClickEvent` | 5 |
| `NodePointer` | 5 |
| `SpinBox` | 3 |
| `Panel` | 2 |
| `RowLayout` | 2 |
| `StringFormatter` | 2 |
| `TextBox` | 2 |
| `ColumnLayout` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;ObjectPointer <- ../../../../../../../RuntimeGenerationLogic@NodeId
- topMargin <- ../../../../../../TopMarginValue/Value
- leftMargin <- ../../../../../../LeftMarginValue/Value
- MaxValue <- ../../../RuntimeGeneratedObjects/VerticalLayout/UI_Controls/UI_ControlsArea/Width
- ns=2;ObjectPointer <- ../../../../../../../RuntimeGenerationLogic@NodeId
- topMargin <- ../../../../../../TopMarginValue/Value
- leftMargin <- ../../../../../../LeftMarginValue/Value
- textToDisplay <- ../../../../../../TextContent/Text
- MaxValue <- ../../../RuntimeGeneratedObjects/VerticalLayout/UI_Controls/UI_ControlsArea/Width
- ns=2;ObjectPointer <- ../../../../../../../RuntimeGenerationLogic@NodeId
- topMargin <- ../../../../../../TopMarginValue/Value
- leftMargin <- ../../../../../../LeftMarginValue/Value
- textToDisplay <- ../../../../../../TextContent1/Text
- ns=2;ObjectPointer <- ../../../../../../../RuntimeGenerationLogic@NodeId
- instCount <- ../../../../../../WidgetsCnt/Value
- FillColor <- {CurrentStylesheet}/WindowColor
- FillColor <- {CurrentStylesheet}/WindowColor

## RuntimeAlarms

Nodes: 495. Distinct widget types: 30.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 166 |
| `BaseDataVariableType` | 109 |
| `PropertyType` | 92 |
| `BaseObjectType` | 23 |
| `DynamicLink` | 21 |
| `NodePointer` | 12 |
| `Label` | 11 |
| `EventHandler` | 8 |
| `Button` | 7 |
| `MouseClickEvent` | 7 |
| `(untyped)` | 5 |
| `DataGridColumn` | 4 |
| `Rectangle` | 4 |
| `DataGridLabelItemTemplate` | 3 |
| `Alias` | 2 |
| `LinearGauge` | 2 |
| `NetLogic` | 2 |
| `StringFormatter` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- DisplayValuePath <- {Item}@BrowseName
- ns=2;ObjectPointer <- ../../../../../RuntimeAlarmsLogic@NodeId
- ns=2;ObjectPointer <- ../../../../../RuntimeAlarmsLogic@NodeId
- ns=2;ObjectPointer <- ../../../../../RuntimeAlarmsLogic@NodeId
- Checked <- /Objects/FeaturesDemo2/Model/Alarms/Runtime/RtAlarmVar1
- Checked <- /Objects/FeaturesDemo2/Model/Alarms/Runtime/RtAlarmVar2
- Value <- /Objects/FeaturesDemo2/Model/Alarms/Runtime/RtAlarmVar3
- Value <- /Objects/FeaturesDemo2/Model/Alarms/Runtime/RtAlarmVar4
- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- Model <- /Objects/RetainedAlarms/LocalizedAlarms@Pointer
- ExpressionEvaluator1 <- {Item}/LocalTime
- Source1 <- {Item}/Time
- Text <- {Item}/SourceName
- Text <- {Item}/Message
- Source <- {Item}/ActiveState/Id
- SortColumn <- ../Columns/Timestamp@NodeId

## __AlternativePLC

Nodes: 38. Distinct widget types: 12.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 10 |
| `PropertyType` | 10 |
| `DynamicLink` | 4 |
| `BaseObjectType` | 3 |
| `Label` | 2 |
| `Rectangle` | 2 |
| `StringFormatter` | 2 |
| `Button` | 1 |
| `EventHandler` | 1 |
| `MouseClickEvent` | 1 |
| `NodePointer` | 1 |
| `RowLayout` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor

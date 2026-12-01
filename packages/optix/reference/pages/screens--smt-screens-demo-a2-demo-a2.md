# Nodes/UI/Screens/DemoA2/DemoA2.yaml (screens)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/Screens/DemoA2/DemoA2.yaml`
- Archive sha256 `465bcd090e0a1ba1...`



## MainA2 - 1080 x 1870

Nodes: 732. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 289 |
| `BaseDataVariableType` | 233 |
| `DynamicLink` | 47 |
| `Label` | 47 |
| `Image` | 20 |
| `ExpressionEvaluator` | 12 |
| `PropertyType` | 12 |
| `Rectangle` | 12 |
| `PolyLine` | 9 |
| `StringFormatter` | 9 |
| `ValueMapPair` | 9 |
| `NodePointer` | 6 |
| `ValueMapConverter` | 6 |
| `OvenTemperatureZone` | 5 |
| `GenericDataContainer` | 4 |
| `ProgressWidget` | 4 |
| `BaseObjectType` | 3 |
| `Board` | 3 |

Bindings (DynamicLink targets):

- ExpressionEvaluator1 <- ../../../InputVariable
- StringFormatter1 <- ../../../../InputVariable
- Text <- ../../Zone
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/OvenTemperature1
- ExpressionEvaluator1 <- ../../../InputVariable
- StringFormatter1 <- ../../../../InputVariable
- Text <- ../../Zone
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/OvenTemperature2
- ExpressionEvaluator1 <- ../../../InputVariable
- StringFormatter1 <- ../../../../InputVariable
- Text <- ../../Zone
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/OvenTemperature3
- ExpressionEvaluator1 <- ../../../InputVariable
- StringFormatter1 <- ../../../../InputVariable
- Text <- ../../Zone
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/OvenTemperature4
- ExpressionEvaluator1 <- ../../../InputVariable
- StringFormatter1 <- ../../../../InputVariable
- Text <- ../../Zone
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/OvenTemperature5
- StringFormatter1 <- ../../../../../../InputVariable
- ExpressionEvaluator1 <- ../../../../../InputVariable
- ns=3;Source1 <- ../../../../Width
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/PickPlaceProgress1
- StringFormatter1 <- ../../../../../../InputVariable
- ExpressionEvaluator1 <- ../../../../../InputVariable
- ns=3;Source1 <- ../../../../Width
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/PickPlaceProgress2
- StringFormatter1 <- ../../../../../../InputVariable
- ExpressionEvaluator1 <- ../../../../../InputVariable
- ns=3;Source1 <- ../../../../Width
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/PickPlaceProgress3
- StringFormatter1 <- ../../../../../../InputVariable
- ExpressionEvaluator1 <- ../../../../../InputVariable
- ns=3;Source1 <- ../../../../Width
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/PickPlaceOverall
- Visible <- /Objects/SMT_Demo/Model/Cycle/Start
- Source <- (linked)
- Source <- (linked)
- ns=3;Source0 <- ../../../../Pick&&Place1/Enabled
- ... 7 more

## AnalyticsA2 - 1080 x 1870

Nodes: 564. Distinct widget types: 29.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 203 |
| `BaseVariableType` | 187 |
| `DynamicLink` | 39 |
| `Label` | 31 |
| `PropertyType` | 26 |
| `Rectangle` | 8 |
| `(untyped)` | 7 |
| `DataElement` | 7 |
| `StringFormatter` | 7 |
| `TextBox` | 7 |
| `BaseObjectType` | 6 |
| `XYChartArrayLinePen` | 6 |
| `NodePointer` | 4 |
| `Image` | 3 |
| `Alias` | 2 |
| `Button` | 2 |
| `EventHandler` | 2 |
| `HistogramChart` | 2 |

Bindings (DynamicLink targets):

- PointArray <- ../../../Input
- PointArray <- ../../../MinPen
- PointArray <- ../../../MaxPen
- PointArray <- ../../../AvgPen
- PointArray <- ../../../PeakPen
- PointArray <- ../../../../FftLogic/InputData
- Text <- ../../Description
- StringFormatter1 <- ../../../../Value
- Source1 <- ../../../../Unit
- Text <- ../../Description
- StringFormatter1 <- ../../../../Value
- Source1 <- ../../../../Unit
- Text <- ../../Description
- StringFormatter1 <- ../../../../Value
- Source1 <- ../../../../Unit
- Text <- ../../Description
- StringFormatter1 <- ../../../../Value
- Source1 <- ../../../../Unit
- Text <- ../../Description
- StringFormatter1 <- ../../../../Value
- Source1 <- ../../../../Unit
- Text <- ../../Description
- StringFormatter1 <- ../../../../Value
- Source1 <- ../../../../Unit
- Text <- ../../Description
- StringFormatter1 <- ../../../../Value
- Source1 <- ../../../../Unit
- Checked <- ../../../FftLogic/NoiseFilter
- ns=3;ObjectPointer <- ../../../../../../FftLogic@NodeId
- Enabled <- ../../../FftLogic/Ready
- ns=3;ObjectPointer <- ../../../../../../FftLogic@NodeId
- Enabled <- ../../../FftLogic/Ready
- Value <- ../../../FftLogic/Accuracy
- Condition <- ../../../../GreyFilterSw/Checked
- Value <- ../../../FftLogic/Intensity
- Label <- {Item}@BrowseName
- Value <- {Item}@Value
- Label <- {Item}@BrowseName
- Value <- {Item}@Value

## AlarmsA2 - 1080 x 1870

Nodes: 607. Distinct widget types: 29.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 220 |
| `BaseVariableType` | 145 |
| `PropertyType` | 70 |
| `DynamicLink` | 34 |
| `BaseObjectType` | 21 |
| `ValueMapPair` | 16 |
| `DataGridColumn` | 15 |
| `NodePointer` | 11 |
| `DataGridLabelItemTemplate` | 9 |
| `ValueMapConverter` | 7 |
| `DataGridImageItemTemplate` | 6 |
| `Label` | 6 |
| `(untyped)` | 5 |
| `Alias` | 5 |
| `Button` | 5 |
| `EventHandler` | 5 |
| `MouseClickEvent` | 5 |
| `Panel` | 5 |

Bindings (DynamicLink targets):

- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- Model <- /Objects/RetainedAlarms/LocalizedAlarms@Pointer
- ExpressionEvaluator1 <- {Item}/LocalTime
- Source1 <- {Item}/Time
- Text <- {Item}/Message
- Text <- {Item}@BrowseName
- Source <- {Item}/ActiveState/Id
- Source <- {Item}/AckedState/Id
- Source <- {Item}/ConfirmedState/Id
- Text <- {Item}/Severity
- SortColumn <- ../Columns/Timestamp@NodeId
- Source <- {Item}/Severity
- Model <- {AlarmsEventLogger}/Store@NodeId
- StringFormatter1 <- {AlarmsEventLogger}@BrowseName
- StringFormatter1 <- {Session}/ActualLanguage
- Source2 <- ../../../../From@Value
- Source3 <- ../../../../To@Value
- Text <- {Item}/LocalTime
- Text <- {Item}/Message
- Text <- {Item}/ConditionName
- Text <- {Item}/SourceName
- Source <- {Item}/ActiveState_Id
- Source <- {Item}/AckedState_Id
- Source <- {Item}/ConfirmedState_Id
- Text <- {Item}/Severity
- SortColumn <- ../Columns/Timestamp@NodeId
- Value <- ../../../../From
- ObjectPointer <- ../../../../../../AlarmHistoryGridWithTimeFilter@NodeId
- Value <- ../../../../To
- Label <- {Item}@BrowseName
- Value <- {Item}@Value
- Label <- {Item}@BrowseName
- Value <- {Item}@Value

## SettingsA2 - 1080 x 1870

Nodes: 2011. Distinct widget types: 37.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 748 |
| `BaseDataVariableType` | 710 |
| `DynamicLink` | 111 |
| `PropertyType` | 92 |
| `Label` | 75 |
| `BaseObjectType` | 41 |
| `Rectangle` | 29 |
| `ExpressionEvaluator` | 20 |
| `NodePointer` | 20 |
| `ConditionalConverter` | 17 |
| `ValueMapPair` | 17 |
| `Panel` | 16 |
| `TextBox` | 16 |
| `PolyLine` | 11 |
| `ValueMapConverter` | 9 |
| `WarningZone` | 9 |
| `Image` | 8 |
| `StringFormatter` | 8 |

Bindings (DynamicLink targets):

- ns=3;Source0 <- /Objects/SMT_Demo/Model/Cycle/Start
- ns=3;Source0 <- /Objects/SMT_Demo/Model/Cycle/Start
- ns=3;Source0 <- ../../../../../InputVariable
- ns=3;Source1 <- ../../../../Width
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP3/Active
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/WarningPP3/Active
- ns=3;Source0 <- ../../../../../../InputVariable
- ns=3;Source0 <- ../../../../Width
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP3/Active
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/WarningPP3/Active
- Enabled <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP3/Active
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/ReelCounter3
- ns=3;Source0 <- ../../../../../InputVariable
- ns=3;Source1 <- ../../../../Width
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP2/Active
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/WarningPP2/Active
- ns=3;Source0 <- ../../../../../../InputVariable
- ns=3;Source0 <- ../../../../Width
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP2/Active
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/WarningPP2/Active
- Enabled <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP2/Active
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/ReelCounter2
- ns=3;Source0 <- ../../../../../InputVariable
- ns=3;Source1 <- ../../../../Width
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP1/Active
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/WarningPP1/Active
- ns=3;Source0 <- ../../../../../../InputVariable
- ns=3;Source0 <- ../../../../Width
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP1/Active
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/WarningPP1/Active
- Enabled <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP1/Active
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/ReelCounter1
- ns=3;Source0 <- ../../../../../InputVariable
- ns=3;Source1 <- ../../../../Width
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP4/Active
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/WarningPP4/Active
- ns=3;Source0 <- ../../../../../../InputVariable
- ns=3;Source0 <- ../../../../Width
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP4/Active
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/WarningPP4/Active
- ... 71 more

# Nodes/UI/Screens/DemoA3/DemoA3.yaml (screens)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/Screens/DemoA3/DemoA3.yaml`
- Archive sha256 `465bcd090e0a1ba1...`



## MainA3 - 1280 x 974

Nodes: 475. Distinct widget types: 14.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 180 |
| `BaseDataVariableType` | 151 |
| `DynamicLink` | 36 |
| `Label` | 34 |
| `PropertyType` | 12 |
| `Rectangle` | 11 |
| `ExpressionEvaluator` | 9 |
| `Image` | 9 |
| `StringFormatter` | 9 |
| `NodePointer` | 6 |
| `PolyLine` | 6 |
| `OvenTemperatureZone` | 5 |
| `ProgressWidget` | 4 |
| `GenericDataContainer` | 3 |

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

## AnalyticsA3 - 1280 x 974

Nodes: 163. Distinct widget types: 15.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 73 |
| `BaseVariableType` | 45 |
| `DynamicLink` | 10 |
| `(untyped)` | 6 |
| `PropertyType` | 6 |
| `XYChartArrayLinePen` | 6 |
| `Rectangle` | 4 |
| `Alias` | 2 |
| `BaseObjectType` | 2 |
| `HistogramChart` | 2 |
| `NodePointer` | 2 |
| `XYChart` | 2 |
| `Image` | 1 |
| `Label` | 1 |
| `NetLogic` | 1 |

Bindings (DynamicLink targets):

- Label <- {Item}@BrowseName
- Value <- {Item}@Value
- Label <- {Item}@BrowseName
- Value <- {Item}@Value
- PointArray <- ../../../Input
- PointArray <- ../../../MinPen
- PointArray <- ../../../MaxPen
- PointArray <- ../../../AvgPen
- PointArray <- ../../../PeakPen
- PointArray <- ../../../../FftLogic/InputData

## AlarmsA3 - 1280 x 974

Nodes: 568. Distinct widget types: 25.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 209 |
| `BaseVariableType` | 125 |
| `PropertyType` | 70 |
| `DynamicLink` | 34 |
| `BaseObjectType` | 21 |
| `ValueMapPair` | 16 |
| `DataGridColumn` | 15 |
| `NodePointer` | 11 |
| `DataGridLabelItemTemplate` | 9 |
| `ValueMapConverter` | 7 |
| `DataGridImageItemTemplate` | 6 |
| `Alias` | 5 |
| `Button` | 5 |
| `EventHandler` | 5 |
| `MouseClickEvent` | 5 |
| `Panel` | 5 |
| `(untyped)` | 4 |
| `Label` | 4 |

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

## SettingsA3 - 1280 x 974

Nodes: 967. Distinct widget types: 29.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 373 |
| `BaseVariableType` | 369 |
| `Label` | 54 |
| `DynamicLink` | 47 |
| `ValueMapPair` | 17 |
| `BaseObjectType` | 12 |
| `ExpressionEvaluator` | 9 |
| `Panel` | 9 |
| `TextBox` | 9 |
| `ValueMapConverter` | 9 |
| `WarningZone` | 9 |
| `PolyLine` | 7 |
| `PropertyType` | 7 |
| `Alias` | 4 |
| `DataGridColumn` | 4 |
| `StringFormatter` | 4 |
| `CircularGauge` | 3 |
| `DataGridEditableLabelItemTemplate` | 3 |

Bindings (DynamicLink targets):

- Source <- (linked)
- Source <- ../../../../../DataGrid/UISelectedItem/Index
- ns=3;Source0 <- ../../../../DataGrid/UISelectedItem/OriginOffset
- Text <- {Item}/BoardName
- Text <- {Item}/Width
- Text <- {Item}/Length
- Text <- {Item}/Heigth
- Text <- ../../DataGrid/UISelectedItem/ConveySpeed
- Checked <- ../../DataGrid/UISelectedItem/Carrier
- ns=3;Source0 <- /Objects/SMT_Demo/Model/Settings/AnalogVariable1@Value
- ns=3;Source1 <- ../../../../../../../LowAlarm
- ns=3;Source2 <- ../../../../../../../HighAlarm
- ns=3;Source0 <- /Objects/SMT_Demo/Model/Settings/AnalogVariable1@Value
- ns=3;Source1 <- ../../../../../../../LowAlarm
- ns=3;Source2 <- ../../../../../../../HighAlarm
- Source <- /Objects/SMT_Demo/Model/Settings/AnalogVariable1@Value
- RawMin <- /Objects/SMT_Demo/Model/Settings/AnalogVariable1/EURange/Low
- RawMax <- /Objects/SMT_Demo/Model/Settings/AnalogVariable1/EURange/High
- ns=3;Source0 <- /Objects/SMT_Demo/Model/Settings/AnalogVariable1@Value
- ns=3;Source1 <- /Objects/SMT_Demo/Model/Settings/AnalogVariable1/EngineeringUnits/DisplayName
- ns=3;Source0 <- ../../../../../../../AnalogVariablePointer@Value
- ns=3;Source1 <- ../../../../../../../LowAlarm
- ns=3;Source2 <- ../../../../../../../HighAlarm
- ns=3;Source0 <- /Objects/SMT_Demo/Model/Settings/AnalogVariable2@Value
- ns=3;Source1 <- ../../../../../../../LowAlarm
- ns=3;Source2 <- ../../../../../../../HighAlarm
- Source <- /Objects/SMT_Demo/Model/Settings/AnalogVariable2@Value
- RawMin <- /Objects/SMT_Demo/Model/Settings/AnalogVariable2/EURange/Low
- RawMax <- /Objects/SMT_Demo/Model/Settings/AnalogVariable2/EURange/High
- ns=3;Source0 <- /Objects/SMT_Demo/Model/Settings/AnalogVariable2@Value
- ns=3;Source1 <- /Objects/SMT_Demo/Model/Settings/AnalogVariable2/EngineeringUnits/DisplayName
- ns=3;Source0 <- ../../../../../../../AnalogVariablePointer@Value
- ns=3;Source1 <- ../../../../../../../LowAlarm
- ns=3;Source2 <- ../../../../../../../HighAlarm
- ns=3;Source0 <- /Objects/SMT_Demo/Model/Settings/AnalogVariable3@Value
- ns=3;Source1 <- ../../../../../../../LowAlarm
- ns=3;Source2 <- ../../../../../../../HighAlarm
- Source <- /Objects/SMT_Demo/Model/Settings/AnalogVariable3@Value
- RawMin <- /Objects/SMT_Demo/Model/Settings/AnalogVariable3/EURange/Low
- RawMax <- /Objects/SMT_Demo/Model/Settings/AnalogVariable3/EURange/High
- ... 7 more

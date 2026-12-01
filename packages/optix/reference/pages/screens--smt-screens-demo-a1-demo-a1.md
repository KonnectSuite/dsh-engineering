# Nodes/UI/Screens/DemoA1/DemoA1.yaml (screens)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/Screens/DemoA1/DemoA1.yaml`
- Archive sha256 `465bcd090e0a1ba1...`



## MainA1 - 1280 x 750

Nodes: 274. Distinct widget types: 11.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 89 |
| `BaseDataVariableType` | 79 |
| `DynamicLink` | 36 |
| `Label` | 23 |
| `Rectangle` | 10 |
| `ExpressionEvaluator` | 9 |
| `StringFormatter` | 9 |
| `Image` | 8 |
| `OvenTemperatureZone` | 5 |
| `ProgressWidget` | 4 |
| `GenericDataContainer` | 2 |

Bindings (DynamicLink targets):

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

## AnalyticsA1 - 1280 x 750

Nodes: 481. Distinct widget types: 24.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 183 |
| `BaseVariableType` | 147 |
| `DynamicLink` | 35 |
| `Label` | 28 |
| `PropertyType` | 20 |
| `Rectangle` | 8 |
| `DataElement` | 7 |
| `StringFormatter` | 7 |
| `TextBox` | 7 |
| `(untyped)` | 6 |
| `BaseObjectType` | 6 |
| `XYChartArrayLinePen` | 6 |
| `Image` | 3 |
| `Button` | 2 |
| `EventHandler` | 2 |
| `MouseClickEvent` | 2 |
| `NodePointer` | 2 |
| `ScrollView` | 2 |

Bindings (DynamicLink targets):

- PointArray <- ../../../Input
- PointArray <- ../../../MinPen
- PointArray <- ../../../MaxPen
- PointArray <- ../../../AvgPen
- PointArray <- ../../../PeakPen
- PointArray <- ../../../../FftLogic/InputData
- Checked <- ../../../FftLogic/NoiseFilter
- ns=3;ObjectPointer <- ../../../../../../FftLogic@NodeId
- Enabled <- ../../../FftLogic/Ready
- ns=3;ObjectPointer <- ../../../../../../FftLogic@NodeId
- Enabled <- ../../../FftLogic/Ready
- Value <- ../../../FftLogic/Accuracy
- Condition <- ../../../../GreyFilterSw/Checked
- Value <- ../../../FftLogic/Intensity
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

## AlarmsA1 - 1280 x 750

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

## SettingsA1 - 1280 x 750

Nodes: 822. Distinct widget types: 28.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 334 |
| `BaseVariableType` | 283 |
| `DynamicLink` | 47 |
| `Label` | 43 |
| `ValueMapPair` | 17 |
| `BaseObjectType` | 12 |
| `ExpressionEvaluator` | 9 |
| `Panel` | 9 |
| `ValueMapConverter` | 9 |
| `WarningZone` | 9 |
| `PolyLine` | 7 |
| `PropertyType` | 7 |
| `Alias` | 4 |
| `DataGridColumn` | 4 |
| `StringFormatter` | 4 |
| `CircularGauge` | 3 |
| `DataGridEditableLabelItemTemplate` | 3 |
| `EUConverter` | 3 |

Bindings (DynamicLink targets):

- ns=3;Source0 <- /Objects/SMT_Demo/Model/Cycle/Start
- ns=3;Source0 <- /Objects/SMT_Demo/Model/Cycle/Start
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
- ns=3;Source0 <- /Objects/SMT_Demo/Model/Settings/AnalogVariable3@Value
- ns=3;Source1 <- /Objects/SMT_Demo/Model/Settings/AnalogVariable3/EngineeringUnits/DisplayName
- ns=3;Source0 <- ../../../../../../../AnalogVariablePointer@Value
- ns=3;Source1 <- ../../../../../../../LowAlarm
- ns=3;Source2 <- ../../../../../../../HighAlarm
- Source <- (linked)
- Source <- ../../../../../DataGrid/UISelectedItem/Index
- ... 7 more

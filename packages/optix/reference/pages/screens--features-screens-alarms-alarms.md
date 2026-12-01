# Nodes/UI/Screens/Alarms/Alarms.yaml (screens)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/Screens/Alarms/Alarms.yaml`
- Archive sha256 `b77694d76a629ed0...`



## AlarmsGrid

Nodes: 607. Distinct widget types: 28.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 210 |
| `BaseVariableType` | 140 |
| `PropertyType` | 83 |
| `DynamicLink` | 46 |
| `BaseObjectType` | 22 |
| `ExpressionEvaluator` | 12 |
| `NodePointer` | 11 |
| `Label` | 9 |
| `DataGridColumn` | 8 |
| `Button` | 7 |
| `EventHandler` | 7 |
| `MouseClickEvent` | 7 |
| `ConditionalConverter` | 6 |
| `ValueMapPair` | 6 |
| `DataGridLabelItemTemplate` | 5 |
| `Rectangle` | 5 |
| `(untyped)` | 3 |
| `DataGridImageItemTemplate` | 3 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Checked <- /Objects/FeaturesDemo2/Model/Alarms/Voltage
- Checked <- /Objects/FeaturesDemo2/Model/Alarms/Pressure
- Value <- /Objects/FeaturesDemo2/Model/Alarms/Temperature
- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- Model <- /Objects/RetainedAlarms/LocalizedAlarms@Pointer
- ExpressionEvaluator1 <- {Item}/LocalTime
- Source1 <- {Item}/Time
- Text <- {Item}@BrowseName
- Text <- {Item}/SourceName
- Text <- {Item}/Message
- Source <- {Item}/ActiveState/Id
- Source <- {Item}/AckedState/Id
- Source <- {Item}/ConfirmedState/Id
- Text <- {Item}/Severity
- SortColumn <- ../Columns/Timestamp@NodeId
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../LowAlarmColour
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../../../MediumAlarmColour
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../../../../../HighAlarmColour
- FalseValue <- ../../../../../../../../UrgentAlarmColour
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../LowAlarmTextColour
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../../../MediumAlarmTextColour
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../../../../../HighAlarmTextColour
- FalseValue <- ../../../../../../../../UrgentAlarmTextColour
- FillColor <- {CurrentStylesheet}/WindowColor
- ExpressionEvaluator1 <- ../../../../AlarmBanner/AlarmBannerLogic/AlarmCount
- ns=2;Source0 <- ../../../../../../AlarmBannerLogic/CurrentDisplayedAlarm/Time
- ns=2;Source1 <- ../../../../../../AlarmBannerLogic/CurrentDisplayedAlarm/LocalTime
- Source1 <- ../../../../AlarmBannerLogic/CurrentDisplayedAlarm/Message
- ExpressionEvaluator1 <- ../../../../AlarmBannerLogic/AlarmCount
- ... 6 more

## AlarmsPerArea

Nodes: 486. Distinct widget types: 26.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 158 |
| `BaseDataVariableType` | 139 |
| `PropertyType` | 62 |
| `DynamicLink` | 27 |
| `BaseObjectType` | 17 |
| `Label` | 12 |
| `NodePointer` | 9 |
| `DataGridColumn` | 8 |
| `Switch` | 6 |
| `ValueMapPair` | 6 |
| `Button` | 5 |
| `DataGridLabelItemTemplate` | 5 |
| `EventHandler` | 5 |
| `MouseClickEvent` | 5 |
| `Rectangle` | 4 |
| `DataGridImageItemTemplate` | 3 |
| `ValueMapConverter` | 3 |
| `(untyped)` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- SelectedValue <- /Objects/FeaturesDemo2/Model/Alarms/ZoneSelection
- DisplayValuePath <- {Item}@Description
- SelectedValuePath <- {Item}@DisplayName
- Checked <- /Objects/FeaturesDemo2/Model/Alarms/Area/Alarm1
- Checked <- /Objects/FeaturesDemo2/Model/Alarms/Area/Alarm2
- Checked <- /Objects/FeaturesDemo2/Model/Alarms/Area/Alarm3
- Checked <- /Objects/FeaturesDemo2/Model/Alarms/Area/Alarm4
- Checked <- /Objects/FeaturesDemo2/Model/Alarms/Area/Alarm5
- Checked <- /Objects/FeaturesDemo2/Model/Alarms/Area/Alarm6
- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- Model <- /Objects/RetainedAlarms/LocalizedAlarms@Pointer
- Query <- /Objects/FeaturesDemo2/Model/Alarms/ZoneSelection
- ExpressionEvaluator1 <- {Item}/LocalTime
- Source1 <- {Item}/Time
- Text <- {Item}@BrowseName
- Text <- {Item}/SourceName
- Text <- {Item}/Message
- Source <- {Item}/ActiveState/Id
- Source <- {Item}/AckedState/Id
- Source <- {Item}/ConfirmedState/Id
- Text <- {Item}/Severity
- SortColumn <- ../Columns/Timestamp@NodeId

## AlarmsHistory

Nodes: 339. Distinct widget types: 27.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 138 |
| `BaseVariableType` | 63 |
| `DynamicLink` | 35 |
| `PropertyType` | 26 |
| `BaseObjectType` | 9 |
| `DataGridColumn` | 8 |
| `ConditionalConverter` | 6 |
| `ExpressionEvaluator` | 6 |
| `ValueMapPair` | 6 |
| `DataGridLabelItemTemplate` | 5 |
| `Label` | 4 |
| `NodePointer` | 4 |
| `StringFormatter` | 4 |
| `DataGridImageItemTemplate` | 3 |
| `ValueMapConverter` | 3 |
| `Alias` | 2 |
| `Button` | 2 |
| `DateTimePicker` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Model <- {AlarmsEventLogger}/Store@NodeId
- StringFormatter1 <- {AlarmsEventLogger}@BrowseName
- StringFormatter1 <- {Session}/ActualLanguage
- Source2 <- ../../../../From@Value
- Source3 <- ../../../../To@Value
- Text <- {Item}/LocalTime
- Text <- {Item}/ConditionName
- Text <- {Item}/SourceName
- Text <- {Item}/Message
- Source <- {Item}/ActiveState_Id
- Source <- {Item}/AckedState_Id
- Source <- {Item}/ConfirmedState_Id
- Text <- {Item}/Severity
- SortColumn <- ../Columns/Timestamp@NodeId
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../LowAlarmColour
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../../../MediumAlarmColour
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../../../../../HighAlarmColour
- FalseValue <- ../../../../../../../../UrgentAlarmColour
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../LowAlarmTextColour
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../../../MediumAlarmTextColour
- ns=2;Source0 <- {Item}/Severity
- TrueValue <- ../../../../../../../../HighAlarmTextColour
- FalseValue <- ../../../../../../../../UrgentAlarmTextColour
- Value <- ../../../From
- Value <- ../../../To
- ObjectPointer <- ../../../../../../AlarmHistoryGridWithTimeFilter@NodeId

## __MailEvent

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

# Nodes/UI/Screens/DemoB1/DemoB1.yaml (screens)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/Screens/DemoB1/DemoB1.yaml`
- Archive sha256 `465bcd090e0a1ba1...`



## MainB1 - 800 x 550

Nodes: 476. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 152 |
| `BaseVariableType` | 151 |
| `PropertyType` | 36 |
| `BaseObjectType` | 26 |
| `DynamicLink` | 23 |
| `Label` | 21 |
| `ValueMapPair` | 13 |
| `Image` | 11 |
| `NodePointer` | 9 |
| `ValueMapConverter` | 8 |
| `Board` | 3 |
| `Button` | 3 |
| `EventHandler` | 3 |
| `ExpressionEvaluator` | 3 |
| `MouseClickEvent` | 3 |
| `PolyLine` | 3 |
| `BehaviourAnimation` | 2 |
| `GenericDataContainer` | 2 |

Bindings (DynamicLink targets):

- Visible <- /Objects/SMT_Demo/Model/Cycle/Start
- Source <- (linked)
- Source <- (linked)
- ns=3;Source0 <- ../../../../PickPlace1/Enabled
- Source <- (linked)
- Source <- (linked)
- ns=3;Source0 <- ../../../../PickPlace2/Enabled
- Source <- (linked)
- Source <- (linked)
- ns=3;Source0 <- ../../../../PickPlace3/Enabled
- VariableToModify <- ../../../../../../PickPlace1/Enabled@NodeId
- VariableToModify <- ../../../../../../PickPlace2/Enabled@NodeId
- VariableToModify <- ../../../../../../PickPlace3/Enabled@NodeId
- VariableToModify <- ../../../../../../PickPlace2/Enabled@NodeId
- VariableToModify <- ../../../../../../PickPlace3/Enabled@NodeId
- VariableToModify <- ../../../../../../PickPlace1/Enabled@NodeId
- VariableToModify <- ../../../../../../PickPlace3/Enabled@NodeId
- VariableToModify <- ../../../../../../PickPlace2/Enabled@NodeId
- VariableToModify <- ../../../../../../PickPlace1/Enabled@NodeId
- Visible <- /Objects/SMT_Demo/Model/Cycle/Start
- Source <- /Objects/SMT_Demo/Model/MenuOpenedAux
- Source <- ../../../../MenuOpened
- MenuOpened <- /Objects/SMT_Demo/Model/MenuOpenedAux

## AnalyticsB1 - 800 x 550

Nodes: 142. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 59 |
| `BaseVariableType` | 38 |
| `DynamicLink` | 7 |
| `PropertyType` | 6 |
| `(untyped)` | 5 |
| `BaseObjectType` | 5 |
| `ValueAxis` | 3 |
| `Alias` | 2 |
| `HistogramChart` | 2 |
| `Label` | 2 |
| `NodePointer` | 2 |
| `TrendPen` | 2 |
| `ValueMapPair` | 2 |
| `BehaviourAnimation` | 1 |
| `DateTimeAxis` | 1 |
| `Image` | 1 |
| `Panel` | 1 |
| `RowLayout` | 1 |

Bindings (DynamicLink targets):

- Filter 1 <- /Objects/SMT_Demo/Model/Statistics/TrendVariable1
- Filter 2 <- /Objects/SMT_Demo/Model/Statistics/TrendVariable3
- Source <- /Objects/SMT_Demo/Model/MenuOpenedAux
- Label <- {Item}@BrowseName
- Value <- {Item}@Value
- Label <- {Item}@BrowseName
- Value <- {Item}@Value

## AlarmsB1 - 800 x 550

Nodes: 371. Distinct widget types: 25.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 134 |
| `BaseVariableType` | 71 |
| `PropertyType` | 54 |
| `DynamicLink` | 20 |
| `BaseObjectType` | 17 |
| `ValueMapPair` | 14 |
| `DataGridColumn` | 8 |
| `NodePointer` | 8 |
| `ValueMapConverter` | 6 |
| `DataGridLabelItemTemplate` | 5 |
| `Button` | 4 |
| `EventHandler` | 4 |
| `MouseClickEvent` | 4 |
| `(untyped)` | 3 |
| `Alias` | 3 |
| `DataGridImageItemTemplate` | 3 |
| `BehaviourAnimation` | 2 |
| `HistogramChart` | 2 |

Bindings (DynamicLink targets):

- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- Model <- /Objects/RetainedAlarms/LocalizedAlarms@Pointer
- ExpressionEvaluator1 <- {Item}/LocalTime
- Source1 <- {Item}/Time
- Text <- {Item}/Message
- Text <- {Item}@BrowseName
- Text <- {Item}/SourceName
- Source <- {Item}/ActiveState/Id
- Source <- {Item}/AckedState/Id
- Source <- {Item}/ConfirmedState/Id
- Text <- {Item}/Severity
- SortColumn <- ../Columns/Timestamp@NodeId
- Source <- {Item}/Severity
- Source <- /Objects/SMT_Demo/Model/MenuOpenedAux
- Source <- /Objects/SMT_Demo/Model/MenuOpenedAux
- Label <- {Item}@BrowseName
- Value <- {Item}@Value
- Label <- {Item}@BrowseName
- Value <- {Item}@Value

## SettingsB1 - 800 x 550

Nodes: 1525. Distinct widget types: 23.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 626 |
| `BaseDataVariableType` | 504 |
| `PropertyType` | 164 |
| `NodePointer` | 77 |
| `Rectangle` | 60 |
| `DynamicLink` | 22 |
| `NumberAnimation` | 12 |
| `BaseObjectType` | 10 |
| `Ellipse` | 6 |
| `Label` | 6 |
| `ParallelAnimation` | 6 |
| `Button` | 5 |
| `ColumnLayout` | 5 |
| `ExpressionEvaluator` | 4 |
| `EventHandler` | 3 |
| `FocusIcon` | 3 |
| `Image` | 3 |
| `MouseClickEvent` | 3 |

Bindings (DynamicLink targets):

- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- ns=3;ObjectPointer <- ../../../../../../../SettingsPanelLoader@NodeId
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- ns=3;ObjectPointer <- ../../../../../../../SettingsPanelLoader@NodeId
- ns=3;Source0 <- /Objects/SMT_Demo/Model/MenuOpenedAux
- Source <- /Objects/SMT_Demo/Model/MenuOpenedAux
- ns=3;Source0 <- /Objects/SMT_Demo/Model/MenuOpenedAux
- ns=3;Source0 <- /Objects/SMT_Demo/Model/MenuOpenedAux
- ns=3;Source0 <- /Objects/SMT_Demo/Model/MenuOpenedAux
- DynamicColor <- /Objects/SMT_Demo/Model/BrokerSettings/PublisherColorIcon
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- ns=3;ObjectPointer <- ../../../../../../SettingsPanelLoader@NodeId
- Visible <- /Objects/SMT_Demo/Model/BrokerSettings/ShowInUI

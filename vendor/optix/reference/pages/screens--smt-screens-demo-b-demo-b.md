# Nodes/UI/Screens/DemoB/DemoB.yaml (screens)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/Screens/DemoB/DemoB.yaml`
- Archive sha256 `465bcd090e0a1ba1...`



## MainB - 800 x 430

Nodes: 612. Distinct widget types: 25.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 201 |
| `BaseVariableType` | 166 |
| `PropertyType` | 48 |
| `DynamicLink` | 41 |
| `BaseObjectType` | 26 |
| `NodePointer` | 21 |
| `Label` | 18 |
| `ValueMapPair` | 13 |
| `NumberAnimation` | 12 |
| `Image` | 11 |
| `ValueMapConverter` | 8 |
| `Button` | 6 |
| `Ellipse` | 6 |
| `ExpressionEvaluator` | 6 |
| `ParallelAnimation` | 6 |
| `Board` | 3 |
| `EventHandler` | 3 |
| `FocusIcon` | 3 |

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
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- ns=3;Source0 <- ../../../../PickPlace2/Enabled
- ns=3;Source1 <- ../../../../PickPlace3/Enabled
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- ns=3;Source0 <- ../../../../PickPlace1/Enabled
- ns=3;Source1 <- ../../../../PickPlace3/Enabled
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- ns=3;Source0 <- ../../../../PickPlace2/Enabled
- ns=3;Source1 <- ../../../../PickPlace1/Enabled
- Source <- /Objects/SMT_Demo/Model/MenuOpenedAux
- Source <- ../../../../MenuOpened
- ... 1 more

## AnalyticsB - 800 x 430

Nodes: 143. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 57 |
| `BaseVariableType` | 42 |
| `DynamicLink` | 7 |
| `PropertyType` | 6 |
| `(untyped)` | 5 |
| `BaseObjectType` | 5 |
| `ValueAxis` | 3 |
| `Alias` | 2 |
| `HistogramChart` | 2 |
| `NodePointer` | 2 |
| `TrendPen` | 2 |
| `ValueMapPair` | 2 |
| `BehaviourAnimation` | 1 |
| `DateTimeAxis` | 1 |
| `Image` | 1 |
| `Label` | 1 |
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

## AlarmsB - 800 x 430

Nodes: 294. Distinct widget types: 22.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 107 |
| `BaseVariableType` | 49 |
| `PropertyType` | 48 |
| `BaseObjectType` | 16 |
| `DynamicLink` | 15 |
| `ValueMapPair` | 12 |
| `DataGridColumn` | 8 |
| `NodePointer` | 6 |
| `DataGridLabelItemTemplate` | 5 |
| `ValueMapConverter` | 5 |
| `Button` | 4 |
| `EventHandler` | 4 |
| `MouseClickEvent` | 4 |
| `DataGridImageItemTemplate` | 3 |
| `(untyped)` | 1 |
| `Alias` | 1 |
| `BehaviourAnimation` | 1 |
| `DataGrid` | 1 |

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

## SettingsB - 800 x 430

Nodes: 1554. Distinct widget types: 23.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 626 |
| `BaseDataVariableType` | 503 |
| `PropertyType` | 178 |
| `NodePointer` | 82 |
| `Rectangle` | 60 |
| `DynamicLink` | 24 |
| `NumberAnimation` | 16 |
| `BaseObjectType` | 13 |
| `Ellipse` | 8 |
| `ParallelAnimation` | 8 |
| `ColumnLayout` | 5 |
| `Label` | 5 |
| `Button` | 4 |
| `EventHandler` | 4 |
| `FocusIcon` | 4 |
| `MouseClickEvent` | 4 |
| `Image` | 3 |
| `ValueMapPair` | 2 |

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
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- ns=3;ObjectPointer <- ../../../../../../../SettingsPanelLoader@NodeId
- ns=3;Source0 <- /Objects/SMT_Demo/Model/MenuOpenedAux
- DynamicColor <- /Objects/SMT_Demo/Model/BrokerSettings/PublisherColorIcon
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- Target <- ../../../Width@NodeId
- Target <- ../../../Height@NodeId
- ns=3;ObjectPointer <- ../../../../../../../SettingsPanelLoader@NodeId
- Visible <- /Objects/SMT_Demo/Model/BrokerSettings/ShowInUI
- Source <- /Objects/SMT_Demo/Model/MenuOpenedAux

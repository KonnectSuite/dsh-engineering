# Nodes/UI/Screens/DemoB/SettingsPanelLoader/SettingsPanelLoader.yaml (screens)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/Screens/DemoB/SettingsPanelLoader/SettingsPanelLoader.yaml`
- Archive sha256 `465bcd090e0a1ba1...`



## BoardSettings - 430 x 370

Nodes: 148. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 58 |
| `BaseVariableType` | 43 |
| `DynamicLink` | 9 |
| `Label` | 9 |
| `DataGridColumn` | 4 |
| `PropertyType` | 4 |
| `DataGridEditableLabelItemTemplate` | 3 |
| `ValueMapPair` | 3 |
| `BaseObjectType` | 2 |
| `NodePointer` | 2 |
| `ValueMapConverter` | 2 |
| `(untyped)` | 1 |
| `Alias` | 1 |
| `Board` | 1 |
| `DataGrid` | 1 |
| `DataGridLabelItemTemplate` | 1 |
| `Image` | 1 |
| `PolyLine` | 1 |

Bindings (DynamicLink targets):

- Source <- (linked)
- Source <- ../../../../../DataGrid/UISelectedItem/Index
- Text <- {Item}/BoardName
- Text <- {Item}/Width
- Text <- {Item}/Length
- Text <- {Item}/Heigth
- Checked <- ../../DataGrid/UISelectedItem/Carrier
- ns=3;Source0 <- ../../../../DataGrid/UISelectedItem/OriginOffset
- Text <- ../../DataGrid/UISelectedItem/ConveySpeed

## BoardDetails - 430 x 370

Nodes: 135. Distinct widget types: 13.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 42 |
| `BaseDataVariableType` | 38 |
| `PropertyType` | 20 |
| `Label` | 13 |
| `BaseObjectType` | 7 |
| `DynamicLink` | 3 |
| `Button` | 2 |
| `EventHandler` | 2 |
| `MouseClickEvent` | 2 |
| `NodePointer` | 2 |
| `ValueMapPair` | 2 |
| `Image` | 1 |
| `ValueMapConverter` | 1 |

Bindings (DynamicLink targets):

- Source <- ../../../../Image
- VariableToModify <- ../../../../../../Image@NodeId
- VariableToModify <- ../../../../../../Image@NodeId

## Components - 430 x 370

Nodes: 490. Distinct widget types: 16.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 172 |
| `BaseVariableType` | 141 |
| `PropertyType` | 48 |
| `DynamicLink` | 40 |
| `ConditionalConverter` | 16 |
| `Label` | 13 |
| `BaseObjectType` | 12 |
| `ExpressionEvaluator` | 8 |
| `NodePointer` | 8 |
| `Rectangle` | 8 |
| `Button` | 4 |
| `EventHandler` | 4 |
| `MouseClickEvent` | 4 |
| `Panel` | 4 |
| `PolyLine` | 4 |
| `StringFormatter` | 4 |

Bindings (DynamicLink targets):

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
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP4/Active
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/WarningPP4/Active
- ns=3;Source0 <- ../../../../../../InputVariable
- ns=3;Source0 <- ../../../../Width
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP4/Active
- Condition <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/WarningPP4/Active
- Enabled <- /Objects/SMT_Demo/Alarms/PickPlaceAlarms/ErrorPP4/Active
- InputVariable <- /Objects/SMT_Demo/Model/Cycle/LiveData/ReelCounter4

## MQTT_Logger - 430 x 370

Nodes: 145. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 48 |
| `BaseVariableType` | 43 |
| `PropertyType` | 14 |
| `DynamicLink` | 8 |
| `Label` | 6 |
| `BaseObjectType` | 4 |
| `ValueMapPair` | 4 |
| `NodePointer` | 3 |
| `DataGridColumn` | 2 |
| `DataGridLabelItemTemplate` | 2 |
| `Switch` | 2 |
| `(untyped)` | 1 |
| `Alias` | 1 |
| `Button` | 1 |
| `DataGrid` | 1 |
| `EventHandler` | 1 |
| `MouseClickEvent` | 1 |
| `SpinBox` | 1 |

Bindings (DynamicLink targets):

- Text <- {Item}/Time
- Text <- {Item}/Message_en-US
- SortColumn <- ../Columns/Time@NodeId
- Source <- {Item}/Level
- Text <- /Objects/SMT_Demo/Model/BrokerSettings/Address
- Value <- /Objects/SMT_Demo/Model/BrokerSettings/Port
- Checked <- /Objects/SMT_Demo/Model/BrokerSettings/EnableSubscriber
- Checked <- /Objects/SMT_Demo/Model/BrokerSettings/EnablePublisher

# Nodes/UI/Screens/DemoB1/SettingsPanelLoader/SettingsPanelLoader.yaml (screens)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/Screens/DemoB1/SettingsPanelLoader/SettingsPanelLoader.yaml`
- Archive sha256 `465bcd090e0a1ba1...`



## BoardSettings1 - 420 x 470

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

## BoardDetails1 - 420 x 470

Nodes: 84. Distinct widget types: 4.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 40 |
| `BaseDataVariableType` | 27 |
| `Label` | 15 |
| `Image` | 2 |

## MQTT_Logger1 - 420 x 470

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

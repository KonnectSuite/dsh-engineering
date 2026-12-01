# Nodes/UI/Screens/Screens.yaml (screens)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/Screens/Screens.yaml`
- Archive sha256 `465bcd090e0a1ba1...`



## LoginDialog - 260 x 260

Nodes: 47. Distinct widget types: 14.

| Widget type | Count |
| --- | --- |
| `PropertyType` | 13 |
| `BaseDataVariableType` | 8 |
| `BaseVariableType` | 6 |
| `NodePointer` | 5 |
| `DynamicLink` | 4 |
| `(untyped)` | 2 |
| `BaseObjectType` | 2 |
| `Button` | 1 |
| `ConditionalConverter` | 1 |
| `EventHandler` | 1 |
| `Image` | 1 |
| `LoginForm` | 1 |
| `MouseClickEvent` | 1 |
| `Rectangle` | 1 |

Bindings (DynamicLink targets):

- Condition <- {Session}/LoggedIn
- PanelAliasNode <- ../Users@NodeId
- MoveTarget <- ../..@NodeId
- ObjectPointer <- ../../../../..@NodeId

## CloseApplicationDialog - 260 x 260

Nodes: 86. Distinct widget types: 13.

| Widget type | Count |
| --- | --- |
| `PropertyType` | 30 |
| `BaseVariableType` | 16 |
| `BaseDataVariableType` | 14 |
| `BaseObjectType` | 6 |
| `NodePointer` | 4 |
| `Button` | 3 |
| `DynamicLink` | 3 |
| `EventHandler` | 3 |
| `MouseClickEvent` | 3 |
| `(untyped)` | 1 |
| `Image` | 1 |
| `Label` | 1 |
| `Rectangle` | 1 |

Bindings (DynamicLink targets):

- MoveTarget <- ../..@NodeId
- ObjectPointer <- ../../../../..@NodeId
- ns=3;ObjectPointer <- ../../../../..@NodeId

## MQTT_Data - 1200 x 768

Nodes: 185. Distinct widget types: 22.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 56 |
| `BaseDataVariableType` | 53 |
| `PropertyType` | 24 |
| `DynamicLink` | 10 |
| `BaseObjectType` | 6 |
| `Label` | 6 |
| `NodePointer` | 5 |
| `ValueMapPair` | 4 |
| `(untyped)` | 2 |
| `Button` | 2 |
| `DataGridColumn` | 2 |
| `DataGridLabelItemTemplate` | 2 |
| `EventHandler` | 2 |
| `MouseClickEvent` | 2 |
| `Switch` | 2 |
| `Alias` | 1 |
| `DataGrid` | 1 |
| `Image` | 1 |

Bindings (DynamicLink targets):

- MoveTarget <- ../..@NodeId
- ObjectPointer <- ../../../../..@NodeId
- Text <- {Item}/Time
- Text <- {Item}/Message_en-US
- SortColumn <- ../Columns/Time@NodeId
- Source <- {Item}/Level
- Text <- /Objects/SMT_Demo/Model/BrokerSettings/Address
- Value <- /Objects/SMT_Demo/Model/BrokerSettings/Port
- Checked <- /Objects/SMT_Demo/Model/BrokerSettings/EnableSubscriber
- Checked <- /Objects/SMT_Demo/Model/BrokerSettings/EnablePublisher

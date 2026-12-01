# Nodes/UI/Screens/OptixPanels/OptixPanels.yaml (screens)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/Screens/OptixPanels/OptixPanels.yaml`
- Archive sha256 `b77694d76a629ed0...`



## DeviceManager

Nodes: 178. Distinct widget types: 25.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 40 |
| `PropertyType` | 39 |
| `BaseVariableType` | 17 |
| `NodePointer` | 12 |
| `DynamicLink` | 11 |
| `BaseObjectType` | 10 |
| `(untyped)` | 7 |
| `NetLogic` | 7 |
| `Label` | 6 |
| `NavigationPanelItem` | 5 |
| `Button` | 3 |
| `EventHandler` | 3 |
| `MouseClickEvent` | 3 |
| `NavigationPanel` | 2 |
| `Rectangle` | 2 |
| `StringFormatter` | 2 |
| `ColumnLayout` | 1 |
| `DeviceSettingsWidget` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- ns=2;Source0 <- /Objects/FeaturesDemo2/Model/HasSystemManager
- FillColor <- {CurrentStylesheet}/WindowColor
- AliasNode <- ../../../../SystemNode@NodeId
- AliasNode <- ../../../../SystemNode@NodeId
- AliasNode <- ../../../../SystemNode@NodeId
- ObjectPointer <- ../../../../../../NetworkSettingsLogic@NodeId
- ObjectPointer <- ../../../../../../NetworkSettingsLogic@NodeId
- Visible <- /Objects/FeaturesDemo2/Model/HasSystemManager

## FactoryTalkRemoteAccess

Nodes: 94. Distinct widget types: 23.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 28 |
| `PropertyType` | 15 |
| `DynamicLink` | 12 |
| `NodePointer` | 5 |
| `BaseObjectType` | 4 |
| `BaseVariableType` | 4 |
| `(untyped)` | 3 |
| `Label` | 3 |
| `ExpressionEvaluator` | 2 |
| `NavigationPanelItem` | 2 |
| `NetLogic` | 2 |
| `Rectangle` | 2 |
| `StringFormatter` | 2 |
| `Alias` | 1 |
| `BehaviourStartPriorityVariableType` | 1 |
| `Button` | 1 |
| `ConditionalConverter` | 1 |
| `EventHandler` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- ns=2;Source0 <- /Objects/FeaturesDemo2/Model/HasSystemManager
- FillColor <- {CurrentStylesheet}/WindowColor
- ExpressionEvaluator1 <- ../../../../../../../../FTRemoteAccessWidgetDataObject/IncomingConnectionRequest
- Source1 <- ../../../../../../../CurrentPanel@BrowseName
- Source2 <- /Objects/FeaturesDemo2/UI/Templates/FactoryTalkRemoteAccessWidget/FTRemoteAccessWidgetComponents/ConnectionPanel@BrowseName
- AliasNode <- ../../../../FTRemoteAccessWidgetDataObject@NodeId
- AliasNode <- ../../../../FTRemoteAccessWidgetDataObject@NodeId
- FTRemoteAccessNode <- ../../FTRemoteAccessNode@NodeId
- Visible <- /Objects/FeaturesDemo2/Model/HasSystemManager

## SystemManager

Nodes: 62. Distinct widget types: 16.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 16 |
| `BaseVariableType` | 10 |
| `PropertyType` | 10 |
| `DynamicLink` | 6 |
| `(untyped)` | 3 |
| `BaseObjectType` | 3 |
| `Label` | 3 |
| `Rectangle` | 2 |
| `StringFormatter` | 2 |
| `Button` | 1 |
| `EventHandler` | 1 |
| `ExpressionEvaluator` | 1 |
| `MouseClickEvent` | 1 |
| `NodePointer` | 1 |
| `RowLayout` | 1 |
| `WebBrowser` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- ns=2;Source0 <- /Objects/FeaturesDemo2/Model/HasSystemManager
- FillColor <- {CurrentStylesheet}/WindowColor
- Visible <- /Objects/FeaturesDemo2/Model/HasSystemManager

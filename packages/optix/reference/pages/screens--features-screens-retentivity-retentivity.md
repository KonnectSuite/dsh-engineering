# Nodes/UI/Screens/Retentivity/Retentivity.yaml (screens)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/Screens/Retentivity/Retentivity.yaml`
- Archive sha256 `b77694d76a629ed0...`



## Translations

Nodes: 210. Distinct widget types: 16.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 98 |
| `BaseDataVariableType` | 48 |
| `PropertyType` | 20 |
| `Label` | 8 |
| `BaseObjectType` | 6 |
| `DynamicLink` | 6 |
| `Rectangle` | 5 |
| `ColumnLayout` | 3 |
| `TextBox` | 3 |
| `Button` | 2 |
| `EventHandler` | 2 |
| `MouseClickEvent` | 2 |
| `NodePointer` | 2 |
| `RowLayout` | 2 |
| `StringFormatter` | 2 |
| `CheckBox` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Checked <- /Objects/FeaturesDemo2/Retentivity/Dictionary/DeltaObserverEnabled
- ns=2;ObjectPointer <- {PanelLoader}@NodeId

## UI

Nodes: 147. Distinct widget types: 16.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 38 |
| `PropertyType` | 33 |
| `BaseVariableType` | 24 |
| `BaseObjectType` | 12 |
| `DynamicLink` | 12 |
| `NodePointer` | 6 |
| `Rectangle` | 5 |
| `Label` | 4 |
| `EventHandler` | 3 |
| `Button` | 2 |
| `MouseClickEvent` | 2 |
| `StringFormatter` | 2 |
| `BaseCard` | 1 |
| `CheckBox` | 1 |
| `RowLayout` | 1 |
| `UserValueChanged` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- MoveTarget <- ../..@NodeId
- Text <- ../../CardTitle
- Text <- ../..@Description
- TopMargin <- /Objects/FeaturesDemo2/Model/MarginsForRetentivity/Card1ToptMargin
- LeftMargin <- /Objects/FeaturesDemo2/Model/MarginsForRetentivity/Card1LeftMargin
- Checked <- /Objects/FeaturesDemo2/Retentivity/ObjectsDragging1/DeltaObserverEnabled
- AliasNode <- ../../../../../Checked@NodeId
- ParentItem <- ../../../../..@NodeId

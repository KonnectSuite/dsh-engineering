# Nodes/UI/Screens/DemoC/DemoC.yaml (screens)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/Screens/DemoC/DemoC.yaml`
- Archive sha256 `465bcd090e0a1ba1...`



## MainC - 480 x 222

Nodes: 163. Distinct widget types: 14.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 56 |
| `BaseVariableType` | 35 |
| `PropertyType` | 26 |
| `DynamicLink` | 9 |
| `NodePointer` | 8 |
| `BaseObjectType` | 6 |
| `NumberAnimation` | 6 |
| `Image` | 4 |
| `Label` | 4 |
| `Button` | 2 |
| `EventHandler` | 2 |
| `MouseClickEvent` | 2 |
| `ParallelAnimation` | 2 |
| `SequentialAnimation` | 1 |

Bindings (DynamicLink targets):

- Visible <- /Objects/SMT_Demo/Model/Cycle/Start
- Visible <- /Objects/SMT_Demo/Model/Cycle/Start
- Target <- ../../../../LeftMargin@NodeId
- Target <- ../../../../TopMargin@NodeId
- Target <- ../../../Opacity@NodeId
- Target <- ../../../../LeftMargin@NodeId
- Target <- ../../../../TopMargin@NodeId
- Target <- ../../../Opacity@NodeId
- Visible <- /Objects/SMT_Demo/Model/Cycle/Start

## SettingsC - 480 x 222

Nodes: 112. Distinct widget types: 15.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 45 |
| `BaseVariableType` | 34 |
| `DynamicLink` | 7 |
| `Label` | 6 |
| `DataGridColumn` | 4 |
| `PropertyType` | 4 |
| `DataGridEditableLabelItemTemplate` | 3 |
| `NodePointer` | 2 |
| `(untyped)` | 1 |
| `Alias` | 1 |
| `BaseObjectType` | 1 |
| `DataGrid` | 1 |
| `DataGridLabelItemTemplate` | 1 |
| `StringFormatter` | 1 |
| `Switch` | 1 |

Bindings (DynamicLink targets):

- Checked <- ../../DataGrid/UISelectedItem/Carrier
- ns=3;Source0 <- ../../../../DataGrid/UISelectedItem/OriginOffset
- Text <- {Item}/BoardName
- Text <- {Item}/Width
- Text <- {Item}/Length
- Text <- {Item}/Heigth
- Text <- ../../DataGrid/UISelectedItem/ConveySpeed

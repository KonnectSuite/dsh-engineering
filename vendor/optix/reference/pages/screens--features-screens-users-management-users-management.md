# Nodes/UI/Screens/UsersManagement/UsersManagement.yaml (screens)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/Screens/UsersManagement/UsersManagement.yaml`
- Archive sha256 `b77694d76a629ed0...`



## UsersLogin

Nodes: 360. Distinct widget types: 23.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 148 |
| `BaseDataVariableType` | 96 |
| `Label` | 21 |
| `DynamicLink` | 19 |
| `PropertyType` | 13 |
| `Rectangle` | 9 |
| `RowLayout` | 9 |
| `ValueMapPair` | 7 |
| `TextBox` | 6 |
| `BaseObjectType` | 5 |
| `StringFormatter` | 5 |
| `NodePointer` | 4 |
| `BaseCard` | 3 |
| `ColumnLayout` | 3 |
| `Switch` | 3 |
| `ValueMapConverter` | 2 |
| `(untyped)` | 1 |
| `Button` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Condition <- {Session}/LoggedIn
- PanelAliasNode <- /Objects/FeaturesDemo2/Security/Users@NodeId
- Text <- ../../CardTitle
- Text <- ../..@Description
- Enabled <- {Session}/Groups/Admins
- Enabled <- {Session}/Groups/Engineer
- Enabled <- {Session}/Groups/Operator
- Text <- ../../CardTitle
- Text <- ../..@Description
- Text <- ../../CardTitle
- Text <- ../..@Description
- Source <- {Session}/ActualLocaleId
- ns=2;Source0 <- {Session}/ActualLocaleId
- ns=2;Source0 <- {Session}/ActualLanguage
- Source <- {Session}/ActualMeasurementSystem

## Localization

Nodes: 508. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 130 |
| `BaseDataVariableType` | 125 |
| `PropertyType` | 100 |
| `BaseObjectType` | 31 |
| `DynamicLink` | 27 |
| `Label` | 16 |
| `Button` | 10 |
| `EventHandler` | 10 |
| `MouseClickEvent` | 10 |
| `NodePointer` | 10 |
| `Rectangle` | 10 |
| `RowLayout` | 7 |
| `StringFormatter` | 5 |
| `BaseCard` | 4 |
| `ColumnLayout` | 4 |
| `ValueMapPair` | 4 |
| `AnalogItemType` | 1 |
| `DateTimePicker` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;Source0 <- {Session}/ActualLocaleId
- ns=2;Source0 <- {Session}/ActualLanguage
- Source <- {Session}/ActualMeasurementSystem
- Text <- ../../CardTitle
- Text <- ../..@Description
- VariableToModify <- {Session}/ActualLocaleId@NodeId
- VariableToModify <- {Session}/ActualLocaleId@NodeId
- VariableToModify <- {Session}/ActualLocaleId@NodeId
- Text <- /Objects/FeaturesDemo2/NetLogic/ClockLogic/Time
- Text <- ../../CardTitle
- Text <- ../..@Description
- VariableToModify <- {Session}/ActualLanguage@NodeId
- VariableToModify <- {Session}/ActualLanguage@NodeId
- VariableToModify <- {Session}/ActualLanguage@NodeId
- Text <- ../../CardTitle
- Text <- ../..@Description
- VariableToModify <- {Session}/ActualMeasurementSystem@NodeId
- VariableToModify <- {Session}/ActualMeasurementSystem@NodeId
- VariableToModify <- {Session}/ActualMeasurementSystem@NodeId
- Value <- ../RollerDistance
- Text <- ../../Value/RollerDistance/EngineeringUnits/DisplayName

## UsersEditor

Nodes: 145. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `PropertyType` | 41 |
| `BaseDataVariableType` | 26 |
| `DynamicLink` | 13 |
| `BaseObjectType` | 11 |
| `NodePointer` | 10 |
| `BaseVariableType` | 8 |
| `(untyped)` | 4 |
| `Label` | 4 |
| `Rectangle` | 4 |
| `Alias` | 3 |
| `Button` | 3 |
| `EventHandler` | 3 |
| `MouseClickEvent` | 3 |
| `NetLogic` | 3 |
| `RowLayout` | 3 |
| `StringFormatter` | 2 |
| `ListBox` | 1 |
| `Panel` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Model <- {Users}@NodeId
- Node <- {Users}@NodeId
- PanelAliasNode <- ../../UsersList/SelectedItem@Pointer@Value
- UserCount <- ../../../UsersList/ChildrenCounter/Count
- ObjectPointer <- {UserEditorPanelLoader}@NodeId
- ObjectPointer <- ../../../../DeleteUserButtonLogic@NodeId
- userToDelete <- ../../../../../../../HorizontalLayout1/UsersList/SelectedItem@NodeId
- ObjectPointer <- {UserEditorPanelLoader}/UserEditorPanelLoaderLogic@NodeId
- user <- ../../../../../../../HorizontalLayout1/UsersList/SelectedItem@NodeId

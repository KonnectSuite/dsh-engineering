# Nodes/UI/Screens/Auditing/Auditing.yaml (screens)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/Screens/Auditing/Auditing.yaml`
- Archive sha256 `b77694d76a629ed0...`



## Audit

Nodes: 756. Distinct widget types: 28.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 213 |
| `BaseDataVariableType` | 189 |
| `PropertyType` | 144 |
| `DynamicLink` | 48 |
| `BaseObjectType` | 40 |
| `NodePointer` | 23 |
| `EventHandler` | 13 |
| `(untyped)` | 12 |
| `DataGridColumn` | 10 |
| `DataGridLabelItemTemplate` | 10 |
| `Label` | 10 |
| `VariableTransitionEvent` | 8 |
| `VariableTransitionEventDispatcher` | 8 |
| `Button` | 5 |
| `MouseClickEvent` | 5 |
| `Rectangle` | 3 |
| `Alias` | 2 |
| `NetLogic` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Checked <- /Objects/FeaturesDemo2/Model/Auditing/Variable1
- Value <- /Objects/FeaturesDemo2/Model/Auditing/Variable2
- Text <- /Objects/FeaturesDemo2/Model/Auditing/Variable3
- Condition <- {Session}/LoggedIn
- PanelAliasNode <- /Objects/FeaturesDemo2/Security/Users@NodeId
- DisplayValuePath <- {Item}/Name
- ns=2;ObjectPointer <- ../../../../../RecipeController@NodeId
- RecipeName <- ../../../../../../RecipesComboBox/SelectedValue
- ns=2;ObjectPointer <- ../../../../../RecipeController@NodeId
- RecipeName <- ../../../../../../RecipesComboBox/Text
- ns=2;ObjectPointer <- ../../../../../RecipesComboBox@NodeId
- ns=2;ObjectPointer <- ../../../../../RecipeController@NodeId
- RecipeName <- ../../../../../../RecipesComboBox/Text
- ns=2;ObjectPointer <- ../../../../../RecipesComboBox@NodeId
- ns=2;ObjectPointer <- ../../../../../RecipeController@NodeId
- RecipeSchema <- /Objects/FeaturesDemo2/Recipes/RecipeSchema@NodeId
- ns=2;ObjectPointer <- ../../../../..@NodeId
- RecipeName <- ../../../../../../RecipeName
- ErrorPolicy <- ../../../../../../ErrorPolicy
- ns=2;ObjectPointer <- ../../../../..@NodeId
- ErrorPolicy <- ../../../../../../ErrorPolicy
- ns=2;ObjectPointer <- ../../../../..@NodeId
- RecipeName <- ../../../../../../RecipeName
- ns=2;ObjectPointer <- ../../../../..@NodeId
- ns=2;ObjectPointer <- ../../../../..@NodeId
- ns=2;ObjectPointer <- ../../../../..@NodeId
- ErrorPolicy <- ../../../../../../ErrorPolicy
- ns=2;ObjectPointer <- ../../../../..@NodeId
- RecipeName <- ../../../../../../RecipeName
- ErrorPolicy <- ../../../../../../ErrorPolicy
- ns=2;ObjectPointer <- ../../../../..@NodeId
- RecipeName <- ../../../../../../RecipeName
- ErrorPolicy <- ../../../../../../ErrorPolicy
- Text <- {Item}/EventType
- Text <- {Item}/Time
- Text <- {Item}/ClientUserId
- ... 8 more

## SingleAndDoubleSignature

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

## FileSigningWorkflow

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

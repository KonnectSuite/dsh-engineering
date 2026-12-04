# Nodes/UI/Screens/OPCUA/OPCUA.yaml (screens)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/Screens/OPCUA/OPCUA.yaml`
- Archive sha256 `b77694d76a629ed0...`



## MachineToMachine

Nodes: 344. Distinct widget types: 26.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 106 |
| `PropertyType` | 80 |
| `BaseVariableType` | 42 |
| `BaseObjectType` | 23 |
| `DynamicLink` | 19 |
| `NodePointer` | 11 |
| `DataGridColumn` | 8 |
| `Button` | 7 |
| `EventHandler` | 7 |
| `MouseClickEvent` | 7 |
| `ValueMapPair` | 6 |
| `DataGridLabelItemTemplate` | 5 |
| `DataGridImageItemTemplate` | 3 |
| `Rectangle` | 3 |
| `ValueMapConverter` | 3 |
| `(untyped)` | 2 |
| `Label` | 2 |
| `StringFormatter` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ObjectPointer <- {DynamicPanel}@NodeId
- ObjectPointer <- {DynamicPanel}@NodeId
- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- ObjectPointer <- ../../../../../AlarmsDataGrid/SelectedItem@NodeId
- Model <- /Objects/RetainedAlarms/LocalizedAlarms@Pointer
- ExpressionEvaluator1 <- {Item}/LocalTime
- Source1 <- {Item}/Time
- Text <- {Item}@BrowseName
- Text <- {Item}/SourceName
- Text <- {Item}/Message
- Source <- {Item}/ActiveState/Id
- Source <- {Item}/AckedState/Id
- Source <- {Item}/ConfirmedState/Id
- Text <- {Item}/Severity
- SortColumn <- ../Columns/Timestamp@NodeId

## CallMethodsFrom

Nodes: 413. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `PropertyType` | 133 |
| `BaseDataVariableType` | 63 |
| `BaseVariableType` | 53 |
| `DynamicLink` | 34 |
| `BaseObjectType` | 27 |
| `Label` | 18 |
| `EventHandler` | 13 |
| `NodePointer` | 13 |
| `Rectangle` | 8 |
| `Button` | 7 |
| `MouseClickEvent` | 7 |
| `ConditionalConverter` | 6 |
| `VariableTransitionEvent` | 6 |
| `VariableTransitionEventDispatcher` | 6 |
| `Alias` | 3 |
| `ExpressionEvaluator` | 3 |
| `Image` | 3 |
| `MyMotorWithBehaviorWidget` | 3 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- ../../CardTitle
- Text <- ../..@Description
- CardTitle <- {MotorWithBehaviorWidgetAlias}@BrowseName
- Condition <- /Objects/FeaturesDemo2/Model/OPCUA/CallMethodsFromOPC/Instances/MotorWithBehavior1/Running
- Condition <- {MotorWithBehaviorWidgetAlias}/Running
- ExpressionEvaluator1 <- ../../../../ValueMode/Checked
- ObjectPointer <- ../../../../../../MotorWithBehaviorWidgetAlias@NodeId
- ObjectPointer <- ../../../../../../MotorWithBehaviorWidgetAlias@NodeId
- ObjectPointer <- ../../../../../MotorWithBehaviorWidgetAlias@NodeId
- ObjectPointer <- ../../../../../MotorWithBehaviorWidgetAlias@NodeId
- Text <- ../../CardTitle
- Text <- ../..@Description
- CardTitle <- {MotorWithBehaviorWidgetAlias}@BrowseName
- Condition <- /Objects/FeaturesDemo2/Model/OPCUA/CallMethodsFromOPC/Instances/MotorWithBehavior2/Running
- Condition <- {MotorWithBehaviorWidgetAlias}/Running
- ExpressionEvaluator1 <- ../../../../ValueMode/Checked
- ObjectPointer <- ../../../../../../MotorWithBehaviorWidgetAlias@NodeId
- ObjectPointer <- ../../../../../../MotorWithBehaviorWidgetAlias@NodeId
- ObjectPointer <- ../../../../../MotorWithBehaviorWidgetAlias@NodeId
- ObjectPointer <- ../../../../../MotorWithBehaviorWidgetAlias@NodeId
- Text <- ../../CardTitle
- Text <- ../..@Description
- CardTitle <- {MotorWithBehaviorWidgetAlias}@BrowseName
- Condition <- /Objects/FeaturesDemo2/Model/OPCUA/CallMethodsFromOPC/Instances/MotorWithBehavior3/Running
- Condition <- {MotorWithBehaviorWidgetAlias}/Running
- ExpressionEvaluator1 <- ../../../../ValueMode/Checked
- ObjectPointer <- ../../../../../../MotorWithBehaviorWidgetAlias@NodeId
- ObjectPointer <- ../../../../../../MotorWithBehaviorWidgetAlias@NodeId
- ObjectPointer <- ../../../../../MotorWithBehaviorWidgetAlias@NodeId
- ObjectPointer <- ../../../../../MotorWithBehaviorWidgetAlias@NodeId

## CompanionSpecifications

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

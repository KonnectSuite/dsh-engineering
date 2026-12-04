# Nodes/UI/Screens/Data/Data.yaml (screens)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/Screens/Data/Data.yaml`
- Archive sha256 `b77694d76a629ed0...`



## TransitionedEvents

Nodes: 358. Distinct widget types: 25.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 106 |
| `BaseVariableType` | 91 |
| `PropertyType` | 53 |
| `DynamicLink` | 31 |
| `BaseObjectType` | 14 |
| `NodePointer` | 11 |
| `Label` | 7 |
| `WarningZone` | 5 |
| `(untyped)` | 4 |
| `DataGridColumn` | 4 |
| `DataGridLabelItemTemplate` | 4 |
| `EventHandler` | 4 |
| `Alias` | 3 |
| `Rectangle` | 3 |
| `VariableChangedEventDispatcher` | 3 |
| `VariableValueChangedEvent` | 3 |
| `ComboBox` | 2 |
| `LinearGauge` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- ../AuxVariable
- Checked <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/OnChangeVariable
- VariableToModify <- ../../../../../../../ValueCounter/AuxVariable@NodeId
- ns=2;ObjectPointer <- ../../../../../../../../DataGrid@NodeId
- Value <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/TransitionVariable
- To <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/Variable1Transitioned/Value
- From <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/Variable1Transitioned/Value
- To <- ../../../MaxValue
- ns=2;ObjectPointer <- ../../../../../../../../DataGrid@NodeId
- SelectedValue <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/Variable1Transitioned/Transition
- DisplayValuePath <- {Item}@DisplayName
- SelectedValuePath <- {Item}@Value
- Value <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/RangeTransitionVariable
- To <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/Variable2RangeTransitioned/From
- From <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/Variable2RangeTransitioned/From
- To <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/Variable2RangeTransitioned/To
- From <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/Variable2RangeTransitioned/To
- To <- ../../../MaxValue
- ns=2;ObjectPointer <- ../../../../../../../../DataGrid@NodeId
- SelectedValue <- /Objects/FeaturesDemo2/Model/Data/TransitionedEvents/Variable2RangeTransitioned/Transition
- DisplayValuePath <- {Item}@DisplayName
- SelectedValuePath <- {Item}@Value
- Text <- {Item}/Timestamp
- Text <- {Item}/OnChangeVariable
- Text <- {Item}/TransitionVariable
- Text <- {Item}/RangeTransitionVariable
- SortColumn <- ../Columns/Timestamp@NodeId

## Dataloggers

Nodes: 639. Distinct widget types: 29.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 195 |
| `BaseVariableType` | 195 |
| `PropertyType` | 64 |
| `DynamicLink` | 37 |
| `BaseObjectType` | 28 |
| `ValueMapPair` | 23 |
| `Label` | 13 |
| `NodePointer` | 13 |
| `DataGridColumn` | 8 |
| `ValueMapConverter` | 8 |
| `DataGridLabelItemTemplate` | 7 |
| `Button` | 5 |
| `EventHandler` | 5 |
| `MouseClickEvent` | 5 |
| `Rectangle` | 5 |
| `(untyped)` | 3 |
| `Alias` | 3 |
| `ExpressionEvaluator` | 3 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Value <- /Objects/FeaturesDemo2/Model/Data/DataLogger/dataloggerVariable1
- ns=2;Source0 <- ../../../../ValueVariablesSimulator/Checked
- Value <- /Objects/FeaturesDemo2/Model/Data/DataLogger/dataloggerVariable2
- ns=2;Source0 <- ../../../../ValueVariablesSimulator/Checked
- Value <- /Objects/FeaturesDemo2/Model/Data/DataLogger/dataloggerVariable3
- ns=2;Source0 <- ../../../../ValueVariablesSimulator/Checked
- Checked <- /Objects/FeaturesDemo2/NetLogic/DataloggerVariablesSimulator/bRunSimulation
- Source <- ../../../../ValueSamplingMode/SelectedValue
- Source <- ../../../../ValueSamplingMode/SelectedValue
- Source <- ../../../../ValueSamplingMode/SelectedValue
- Text <- /Objects/FeaturesDemo2/Loggers/DataLogger/DefaultDeadBandValue
- Source <- ../../../../ValueSamplingMode/SelectedValue
- Value <- /Objects/FeaturesDemo2/Loggers/DataLogger/PollingPeriod
- Source <- ../../../../ValueSamplingMode/SelectedValue
- Value <- /Objects/FeaturesDemo2/Loggers/DataLogger/SamplingPeriod
- Source <- ../../../../ValueSamplingMode/SelectedValue
- Model <- ../Modes@NodeId
- SelectedValue <- /Objects/FeaturesDemo2/Loggers/DataLogger/SamplingMode
- SelectedValuePath <- {Item}@Value
- Text <- {Item}@BrowseName
- Source <- {Item}/DeadBandMode
- Text <- {Item}/DeadBandValue
- Text <- {Item}/LocalTimestamp
- Text <- {Item}/Timestamp
- Text <- {Item}/dataloggerVariable1
- Text <- {Item}/dataloggerVariable2
- Text <- {Item}/dataloggerVariable3
- SortColumn <- ../Columns/Timestamp@NodeId
- Source <- ../../../../../../Col1/DataLoggerConfiguration/AutoRefreshSelection/Checked
- ns=2;ObjectPointer <- ../../../../../../DataGrid@NodeId
- ns=2;ObjectPointer <- ../../../../../../DataGrid@NodeId
- ParentItem <- ../../../../..@NodeId
- ns=2;ObjectPointer <- ../../../../../../DataGrid@NodeId

## Trends

Nodes: 571. Distinct widget types: 27.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 215 |
| `BaseDataVariableType` | 189 |
| `DynamicLink` | 32 |
| `BaseObjectType` | 23 |
| `PropertyType` | 22 |
| `Label` | 15 |
| `(untyped)` | 12 |
| `TrendPen` | 9 |
| `NodePointer` | 7 |
| `Rectangle` | 6 |
| `Switch` | 6 |
| `ValueAxis` | 6 |
| `ConditionalConverter` | 3 |
| `DateTimeAxis` | 3 |
| `LinearGauge` | 3 |
| `Panel` | 3 |
| `Trend` | 3 |
| `Alias` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Model <- ../Modes@NodeId
- SelectedValue <- /Objects/FeaturesDemo2/Loggers/TrendDataLogger/SamplingMode
- SelectedValuePath <- {Item}@Value
- Model <- ../Modes@NodeId
- SelectedValue <- /Objects/FeaturesDemo2/Model/Data/Trend/TimeWindow
- SelectedValuePath <- {Item}@Value
- Value <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable1
- Condition <- /Objects/FeaturesDemo2/NetLogic/TrendVariablesSimulator/bRunSimulation
- Value <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable2
- Condition <- /Objects/FeaturesDemo2/NetLogic/TrendVariablesSimulator/bRunSimulation
- Value <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable3
- Condition <- /Objects/FeaturesDemo2/NetLogic/TrendVariablesSimulator/bRunSimulation
- Checked <- ../../../Data/VerticalLayout/RealTimeTrend/TrendLocalTime/Pens/Variable1/Enabled
- Checked <- ../../../Data/VerticalLayout/RealTimeTrend/TrendLocalTime/Pens/Variable2/Enabled
- Checked <- ../../../Data/VerticalLayout/RealTimeTrend/TrendLocalTime/Pens/Variable3/Enabled
- Checked <- /Objects/FeaturesDemo2/NetLogic/TrendVariablesSimulator/bRunSimulation
- Checked <- ../../TrendLocalTime/XAxis/Follow
- Variable1 <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable1
- Variable2 <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable2
- Variable3 <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable3
- Window <- /Objects/FeaturesDemo2/Model/Data/Trend/TimeWindow
- Checked <- ../../TrendLiveHistory/XAxis/Follow
- Variable1 <- ../../Model/VariablesToLog/Variable1/LastValue
- Variable2 <- ../../Model/VariablesToLog/Variable2/LastValue
- Variable3 <- ../../Model/VariablesToLog/Variable3/LastValue
- Window <- /Objects/FeaturesDemo2/Model/Data/Trend/TimeWindow
- Window <- /Objects/FeaturesDemo2/Model/Data/Trend/TimeWindow
- Query <- ../../QueryText/Text

## Recipes

Nodes: 721. Distinct widget types: 25.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 273 |
| `PropertyType` | 138 |
| `BaseDataVariableType` | 115 |
| `DynamicLink` | 42 |
| `BaseObjectType` | 39 |
| `Label` | 19 |
| `NodePointer` | 19 |
| `EventHandler` | 13 |
| `(untyped)` | 11 |
| `VariableTransitionEvent` | 8 |
| `VariableTransitionEventDispatcher` | 8 |
| `Panel` | 7 |
| `Button` | 5 |
| `MouseClickEvent` | 5 |
| `SpinBox` | 4 |
| `NetLogic` | 3 |
| `Rectangle` | 3 |
| `StringFormatter` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- DisplayValuePath <- {Item}/Name
- Text <- ../../RecipeController/Message
- ns=2;ObjectPointer <- ../../../../../RecipeController@NodeId
- RecipeName <- ../../../../../../RecipesComboBox/Text
- ns=2;ObjectPointer <- ../../../../../RecipesComboBox@NodeId
- ns=2;ObjectPointer <- ../../../../../RecipeController@NodeId
- RecipeName <- ../../../../../../RecipesComboBox/Text
- ns=2;ObjectPointer <- ../../../../../RecipesComboBox@NodeId
- ns=2;ObjectPointer <- ../../../../../RecipeController@NodeId
- ns=2;ObjectPointer <- ../../../../../RecipeController@NodeId
- Text <- /Objects/FeaturesDemo2/Model/Data/Recipes/Component1
- Value <- {RecipeSchema}/Component1
- Text <- /Objects/FeaturesDemo2/Model/Data/Recipes/Component2
- Checked <- {RecipeSchema}/Component2
- Text <- /Objects/FeaturesDemo2/Model/Data/Recipes/Component3[0]
- Value <- {RecipeSchema}/Component3[0]
- Text <- /Objects/FeaturesDemo2/Model/Data/Recipes/Component3[1]
- Value <- {RecipeSchema}/Component3[1]
- Text <- /Objects/FeaturesDemo2/Model/Data/Recipes/Component3[2]
- Value <- {RecipeSchema}/Component3[2]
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
- ... 2 more

## XYCharts

Nodes: 368. Distinct widget types: 28.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 118 |
| `BaseVariableType` | 112 |
| `PropertyType` | 30 |
| `DynamicLink` | 23 |
| `BaseObjectType` | 19 |
| `Label` | 10 |
| `ValueMapPair` | 10 |
| `Rectangle` | 5 |
| `StringFormatter` | 5 |
| `ValueMapConverter` | 5 |
| `(untyped)` | 4 |
| `EventHandler` | 3 |
| `NodePointer` | 3 |
| `XYChart` | 3 |
| `Button` | 2 |
| `LinearGauge` | 2 |
| `MouseClickEvent` | 2 |
| `RowLayout` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;ObjectPointer <- ../../../../MultiStateSelectorStatusUpdater@NodeId
- ns=2;Source0 <- (linked)
- ns=2;Source0 <- ../../../../../../../SinglePointSelection/Value
- ns=2;Source1 <- (linked)
- ns=2;Source0 <- ../../../../../../../SinglePointSelection/Value
- AliasNode <- ../../../../../../../XYChart/PointArray@NodeId
- ParentItem <- ../../../../..@NodeId
- Source <- ../../../../MultiStateSelector/Value
- Checked <- ../../../XYChart/XyChartArray/Pens/ArrayLinePen1/Editable
- Source <- ../../../../MultiStateSelector/Value
- X <- ../../../../PointArray[0,0]
- Y <- ../../../../PointArray[0,1]
- Source <- ../../../../../Col1/MultiStateSelector/Value
- PointArray <- ../../../../PointArray
- Source <- ../../../../../Col1/MultiStateSelector/Value
- PointArray <- ../../../../PointArray
- Source <- ../../../../../Col1/MultiStateSelector/Value
- Value <- ../../PointArray[0,0]
- Value <- ../../PointArray[0,1]

## Queries

Nodes: 501. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 144 |
| `BaseDataVariableType` | 122 |
| `PropertyType` | 90 |
| `BaseObjectType` | 24 |
| `DynamicLink` | 23 |
| `NodePointer` | 17 |
| `Label` | 14 |
| `Button` | 7 |
| `EventHandler` | 7 |
| `MouseClickEvent` | 7 |
| `SpinBox` | 7 |
| `(untyped)` | 5 |
| `Alias` | 5 |
| `DataGridColumn` | 5 |
| `DataGridLabelItemTemplate` | 5 |
| `RowLayout` | 5 |
| `StringFormatter` | 5 |
| `ComboBox` | 4 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;Source0 <- ../../../../../../../../DeleteVariableSelection/SelectedItem@BrowseName
- ns=2;Source1 <- ../../../../../../../../DeleteVariableValue/Value
- ns=2;Source0 <- ../../../../../../../../UpdateVariableSelection/SelectedItem@BrowseName
- ns=2;Source1 <- ../../../../../../../../UpdateVariableValue/Value
- ns=2;Source2 <- ../../../../../../../../WhereVariableSelection/SelectedItem@BrowseName
- ns=2;Source3 <- ../../../../../../../../WhereVariableValue/Value
- VariableToModify <- ../../../../../../../DataGridQuery/Query@NodeId
- ns=2;Source0 <- ../../../../../../../../SelectVariableSelection/SelectedItem@BrowseName
- ns=2;Source1 <- ../../../../../../../../SelectVariableValue/Value
- VariableToModify <- ../../../../../../../DataGridQuery/Query@NodeId
- Value <- /Objects/FeaturesDemo2/Model/Data/Query/InsertVariable1
- Value <- /Objects/FeaturesDemo2/Model/Data/Query/InsertVariable2
- Value <- /Objects/FeaturesDemo2/Model/Data/Query/InsertVariable3
- Text <- {Item}/LocalTimestamp
- Text <- {Item}/Timestamp
- Text <- {Item}/dataloggerVariable1
- Text <- {Item}/dataloggerVariable2
- Text <- {Item}/dataloggerVariable3
- SortColumn <- ../Columns/Timestamp@NodeId

## HistogramCharts

Nodes: 281. Distinct widget types: 19.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 126 |
| `BaseDataVariableType` | 77 |
| `DynamicLink` | 19 |
| `PropertyType` | 13 |
| `Label` | 12 |
| `BaseObjectType` | 8 |
| `LinearGauge` | 5 |
| `Rectangle` | 4 |
| `Switch` | 3 |
| `(untyped)` | 2 |
| `NodePointer` | 2 |
| `RowLayout` | 2 |
| `StringFormatter` | 2 |
| `Alias` | 1 |
| `Button` | 1 |
| `EventHandler` | 1 |
| `HistogramChart` | 1 |
| `MouseClickEvent` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable1@BrowseName
- Value <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable1
- Text <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable2@BrowseName
- Value <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable2
- Text <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable3@BrowseName
- Value <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable3
- Text <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable4@BrowseName
- Value <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable4
- Text <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable5@BrowseName
- Value <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable5
- Checked <- ../../../../Chart/HistogramChart/Orientation
- Checked <- ../../../../Chart/HistogramChart/ValueAxisVisible
- Checked <- ../../../../Chart/HistogramChart/ValueVisible
- Label <- {Item}@BrowseName
- Value <- {Item}@Value

## PieCharts

Nodes: 226. Distinct widget types: 18.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 94 |
| `BaseDataVariableType` | 64 |
| `DynamicLink` | 16 |
| `PropertyType` | 13 |
| `BaseObjectType` | 8 |
| `Label` | 8 |
| `LinearGauge` | 5 |
| `Rectangle` | 4 |
| `(untyped)` | 2 |
| `NodePointer` | 2 |
| `RowLayout` | 2 |
| `StringFormatter` | 2 |
| `Alias` | 1 |
| `Button` | 1 |
| `EventHandler` | 1 |
| `MouseClickEvent` | 1 |
| `PieChart` | 1 |
| `ScrollView` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable1@BrowseName
- Value <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable1
- Text <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable2@BrowseName
- Value <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable2
- Text <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable3@BrowseName
- Value <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable3
- Text <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable4@BrowseName
- Value <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable4
- Text <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable5@BrowseName
- Value <- /Objects/FeaturesDemo2/Model/Data/Histogram/Variable5
- Label <- {Item}@BrowseName
- Value <- {Item}@Value

## Reports

Nodes: 344. Distinct widget types: 23.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 96 |
| `BaseVariableType` | 90 |
| `PropertyType` | 63 |
| `BaseObjectType` | 22 |
| `DynamicLink` | 20 |
| `NodePointer` | 10 |
| `Label` | 7 |
| `EventHandler` | 5 |
| `DataGridColumn` | 4 |
| `DataGridLabelItemTemplate` | 4 |
| `Rectangle` | 3 |
| `SpinBox` | 3 |
| `Button` | 2 |
| `CheckBox` | 2 |
| `Image` | 2 |
| `MouseClickEvent` | 2 |
| `StringFormatter` | 2 |
| `UserValueChanged` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- {Item}/LocalTimestamp
- Text <- {Item}/dataloggerVariable1
- Text <- {Item}/dataloggerVariable2
- Text <- {Item}/dataloggerVariable3
- SortColumn <- ../Columns/LocalTimestamp@NodeId
- Value <- /Objects/FeaturesDemo2/Model/Data/DataLogger/dataloggerVariable2
- Value <- /Objects/FeaturesDemo2/Model/Data/DataLogger/dataloggerVariable3
- Value <- /Objects/FeaturesDemo2/Model/Data/DataLogger/dataloggerVariable1
- LocaleId <- {Session}/ActualLocaleId
- AliasNode <- ../../../../EventArguments/OutputPath@NodeId
- AliasNode <- ../../../../EventArguments/Result@NodeId
- ParentItem <- ../../../../..@NodeId
- VariableToModify <- ../../../../../../CheckBox2/Checked@NodeId
- VariableToModify <- ../../../../../../CheckBox1/Checked@NodeId
- Visible <- ../../CheckBox1/Checked
- Visible <- ../../CheckBox2/Checked

## Sparklines

Nodes: 283. Distinct widget types: 22.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 107 |
| `BaseDataVariableType` | 96 |
| `DynamicLink` | 20 |
| `PropertyType` | 14 |
| `Label` | 8 |
| `BaseObjectType` | 7 |
| `Rectangle` | 5 |
| `ConditionalConverter` | 3 |
| `LinearGauge` | 3 |
| `NodePointer` | 3 |
| `Sparkline` | 3 |
| `(untyped)` | 2 |
| `RowLayout` | 2 |
| `StringFormatter` | 2 |
| `Alias` | 1 |
| `Button` | 1 |
| `ColumnLayout` | 1 |
| `ComboBox` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Model <- ../Modes@NodeId
- SelectedValue <- /Objects/FeaturesDemo2/Model/Data/Trend/TimeWindow
- SelectedValuePath <- {Item}@Value
- Value <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable1
- Condition <- /Objects/FeaturesDemo2/NetLogic/TrendVariablesSimulator/bRunSimulation
- Value <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable2
- Condition <- /Objects/FeaturesDemo2/NetLogic/TrendVariablesSimulator/bRunSimulation
- Value <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable3
- Condition <- /Objects/FeaturesDemo2/NetLogic/TrendVariablesSimulator/bRunSimulation
- Checked <- /Objects/FeaturesDemo2/NetLogic/TrendVariablesSimulator/bRunSimulation
- PenValue <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable1
- TimeWindow <- ../../../../Configuration/TimeWindow/UISelectedItem@Value
- PenValue <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable2
- TimeWindow <- ../../../../Configuration/TimeWindow/UISelectedItem@Value
- PenValue <- /Objects/FeaturesDemo2/Model/Data/Trend/Variable3
- TimeWindow <- ../../../../Configuration/TimeWindow/UISelectedItem@Value

## MqttChat

Nodes: 204. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 73 |
| `BaseDataVariableType` | 55 |
| `PropertyType` | 20 |
| `Label` | 12 |
| `DynamicLink` | 11 |
| `BaseObjectType` | 6 |
| `Rectangle` | 4 |
| `RowLayout` | 3 |
| `StringFormatter` | 3 |
| `(untyped)` | 2 |
| `Button` | 2 |
| `EventHandler` | 2 |
| `MouseClickEvent` | 2 |
| `NodePointer` | 2 |
| `ColumnLayout` | 1 |
| `ConditionalConverter` | 1 |
| `ExpressionEvaluator` | 1 |
| `NetLogic` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;SourcemqttAddress <- /Objects/FeaturesDemo2/MQTT/Mosquitto_MQTTClient/BrokerAddress
- ns=2;SourcemqttPort <- /Objects/FeaturesDemo2/MQTT/Mosquitto_MQTTClient/BrokerPort
- Text <- /Objects/FeaturesDemo2/MQTT/Mosquitto_MQTTClient/MQTTSubscriber/Subscriptions/PlainTextSubscription1/Topic
- Text <- /Objects/FeaturesDemo2/MQTT/Mosquitto_MQTTClient/ClientId
- ns=2;Source0 <- /Objects/FeaturesDemo2/MQTT/Mosquitto_MQTTClient/Status
- ns=2;ObjectPointer <- ../../../../../../../../MqttChatDisplayLogic@NodeId
- content <- ../../../../../../SendMessageValue/Text

## MqttOptixToOptix

Nodes: 235. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 81 |
| `BaseVariableType` | 70 |
| `DynamicLink` | 14 |
| `BaseObjectType` | 13 |
| `Label` | 13 |
| `PropertyType` | 10 |
| `(untyped)` | 6 |
| `TrendPen` | 6 |
| `Rectangle` | 3 |
| `StringFormatter` | 3 |
| `ColumnLayout` | 2 |
| `DateTimeAxis` | 2 |
| `RowLayout` | 2 |
| `Trend` | 2 |
| `ValueAxis` | 2 |
| `Button` | 1 |
| `ConditionalConverter` | 1 |
| `EventHandler` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;SourcemqttPort <- /Objects/FeaturesDemo2/MQTT/Mosquitto_MQTTClient/BrokerPort
- Text <- /Objects/FeaturesDemo2/MQTT/Optix_MQTTClient/MQTTPublisher/Topic
- Text <- /Objects/FeaturesDemo2/MQTT/Optix_MQTTClient/ClientId
- ns=2;Source0 <- /Objects/FeaturesDemo2/MQTT/Optix_MQTTClient/Status
- Sine <- /Objects/FeaturesDemo2/Model/Data/MQTT/Publisher/Sin
- Cosine <- /Objects/FeaturesDemo2/Model/Data/MQTT/Publisher/Cos
- Ramp <- /Objects/FeaturesDemo2/Model/Data/MQTT/Publisher/Ramp
- Sine <- /Objects/FeaturesDemo2/Model/Data/MQTT/Subscriber/Sin
- Cosine <- /Objects/FeaturesDemo2/Model/Data/MQTT/Subscriber/Cos
- Ramp <- /Objects/FeaturesDemo2/Model/Data/MQTT/Subscriber/Ramp

## __DataControl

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

## ExportCSVFile - 1280 x 740

Nodes: 157. Distinct widget types: 18.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 73 |
| `BaseDataVariableType` | 26 |
| `PropertyType` | 22 |
| `DynamicLink` | 7 |
| `Label` | 5 |
| `BaseObjectType` | 4 |
| `NodePointer` | 3 |
| `Rectangle` | 3 |
| `Button` | 2 |
| `DateTimePicker` | 2 |
| `EventHandler` | 2 |
| `MouseClickEvent` | 2 |
| `(untyped)` | 1 |
| `BaseCard` | 1 |
| `DropDownButton` | 1 |
| `NetLogic` | 1 |
| `StringFormatter` | 1 |
| `TextBox` | 1 |

Bindings (DynamicLink targets):

- Text <- ../../CardTitle
- Text <- ../..@Description
- Visible <- /Objects/FeaturesDemo2/NetLogic/DataLoggerExporter/ExportResult
- ns=2;ObjectPointer <- ../../../../../..@NodeId
- Value <- /Objects/FeaturesDemo2/NetLogic/DataLoggerExporter/To
- Value <- /Objects/FeaturesDemo2/NetLogic/DataLoggerExporter/From
- ns=2;Source0 <- /Objects/FeaturesDemo2/NetLogic/DataLoggerExporter/CSVPath

## ShowReport - 790 x 710

Nodes: 131. Distinct widget types: 14.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 47 |
| `PropertyType` | 31 |
| `BaseDataVariableType` | 24 |
| `BaseObjectType` | 8 |
| `DynamicLink` | 4 |
| `Button` | 3 |
| `EventHandler` | 3 |
| `MouseClickEvent` | 3 |
| `NodePointer` | 3 |
| `(untyped)` | 1 |
| `PdfViewer` | 1 |
| `Rectangle` | 1 |
| `StringFormatter` | 1 |
| `TextBox` | 1 |

Bindings (DynamicLink targets):

- ns=2;Source0 <- ../../../../PDFViewer/ZoomLevel
- VariableToModify <- ../../../../../../PDFViewer/ZoomLevel@NodeId
- VariableToModify <- ../../../../../../PDFViewer/ZoomLevel@NodeId
- ns=2;ObjectPointer <- ../../../../..@NodeId

## MatrixViewer - 1280 x 740

Nodes: 178. Distinct widget types: 19.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 76 |
| `BaseDataVariableType` | 44 |
| `PropertyType` | 15 |
| `Label` | 12 |
| `DynamicLink` | 7 |
| `BaseObjectType` | 3 |
| `NodePointer` | 3 |
| `Rectangle` | 3 |
| `(untyped)` | 2 |
| `Alias` | 2 |
| `DataGridColumn` | 2 |
| `DataGridEditableLabelItemTemplate` | 2 |
| `BaseCard` | 1 |
| `Button` | 1 |
| `ColumnLayout` | 1 |
| `DataGrid` | 1 |
| `EventHandler` | 1 |
| `MouseClickEvent` | 1 |

Bindings (DynamicLink targets):

- Text <- ../../CardTitle
- Text <- ../..@Description
- ns=2;ObjectPointer <- ../../../../../..@NodeId
- Model <- ../MatrixEditorUpdater/GridModel@Pointer
- Text <- {Item}/Cell0
- Text <- {Item}/Cell1
- MatrixValue <- {InputMatrix}

## PDFViewer - 620 x 420

Nodes: 195. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 56 |
| `BaseDataVariableType` | 53 |
| `PropertyType` | 33 |
| `DynamicLink` | 11 |
| `BaseObjectType` | 9 |
| `ValueMapPair` | 6 |
| `ExpressionEvaluator` | 5 |
| `Button` | 3 |
| `EventHandler` | 3 |
| `MouseClickEvent` | 3 |
| `NodePointer` | 3 |
| `Alias` | 2 |
| `(untyped)` | 1 |
| `Label` | 1 |
| `Panel` | 1 |
| `PdfViewer` | 1 |
| `Rectangle` | 1 |
| `StringFormatter` | 1 |

Bindings (DynamicLink targets):

- Path <- {PdfOutputPath}@Value
- ns=2;SourcepdfResult <- {PdfGenerationResult}@Value
- ns=2;Source0 <- ../../../../PDFViewer/ZoomLevel
- ns=2;SourcepdfResult <- {PdfGenerationResult}@Value
- VariableToModify <- ../../../../../../PDFViewer/ZoomLevel@NodeId
- ns=2;SourcepdfResult <- {PdfGenerationResult}@Value
- VariableToModify <- ../../../../../../PDFViewer/ZoomLevel@NodeId
- ns=2;SourcepdfResult <- {PdfGenerationResult}@Value
- ns=2;ObjectPointer <- ../../../../../..@NodeId
- Source <- {PdfGenerationResult}@Value
- ns=2;SourcepdfResult <- {PdfGenerationResult}@Value

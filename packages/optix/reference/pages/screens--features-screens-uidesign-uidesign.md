# Nodes/UI/Screens/UIDesign/UIDesign.yaml (screens)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/UI/Screens/UIDesign/UIDesign.yaml`
- Archive sha256 `b77694d76a629ed0...`



## Style

Nodes: 587. Distinct widget types: 29.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 163 |
| `PropertyType` | 136 |
| `BaseVariableType` | 130 |
| `BaseObjectType` | 47 |
| `DynamicLink` | 24 |
| `NodePointer` | 19 |
| `EventHandler` | 13 |
| `Button` | 8 |
| `Label` | 7 |
| `MouseClickEvent` | 7 |
| `UserValueChanged` | 6 |
| `Rectangle` | 4 |
| `RowLayout` | 3 |
| `(untyped)` | 2 |
| `ColumnLayout` | 2 |
| `ScrollView` | 2 |
| `StringFormatter` | 2 |
| `CheckBox` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;ObjectPointer <- {NodeId:ns=8;g=23c6abff-2d7a-7900-7263-1a37809431ea}@NodeId
- VariableToModify <- {Session}/StyleSheet@Pointer@NodeId
- Value <- /Objects/FeaturesDemo2/UI/StyleSheets/DefaultStyleSheet
- ns=2;ObjectPointer <- {NodeId:ns=8;g=23c6abff-2d7a-7900-7263-1a37809431ea}@NodeId
- VariableToModify <- {Session}/StyleSheet@Pointer@NodeId
- Value <- /Objects/FeaturesDemo2/UI/StyleSheets/MaterialDark
- ns=2;ObjectPointer <- {NodeId:ns=8;g=23c6abff-2d7a-7900-7263-1a37809431ea}@NodeId
- VariableToModify <- {Session}/StyleSheet@Pointer@NodeId
- Value <- /Objects/FeaturesDemo2/UI/StyleSheets/ISA101
- ns=2;ObjectPointer <- {NodeId:ns=8;g=23c6abff-2d7a-7900-7263-1a37809431ea}@NodeId
- VariableToModify <- {Session}/StyleSheet@Pointer@NodeId
- Value <- /Objects/FeaturesDemo2/UI/StyleSheets/FriendlyLight
- ns=2;ObjectPointer <- {NodeId:ns=8;g=23c6abff-2d7a-7900-7263-1a37809431ea}@NodeId
- VariableToModify <- {Session}/StyleSheet@Pointer@NodeId
- Value <- /Objects/FeaturesDemo2/UI/StyleSheets/FriendlyDark
- ns=2;ObjectPointer <- {NodeId:ns=8;g=23c6abff-2d7a-7900-7263-1a37809431ea}@NodeId
- VariableToModify <- {Session}/StyleSheet@Pointer@NodeId
- Value <- /Objects/FeaturesDemo2/UI/StyleSheets/SpaceShip
- FillColor <- {Session}/StyleSheet/WindowColor@Value
- CurrentStylesheet <- {Session}/StyleSheet@Pointer@NodeId

## RelativePosition

Nodes: 766. Distinct widget types: 22.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 300 |
| `BaseDataVariableType` | 183 |
| `PropertyType` | 90 |
| `DynamicLink` | 39 |
| `BaseObjectType` | 29 |
| `Label` | 20 |
| `RowLayout` | 15 |
| `Rectangle` | 13 |
| `SpinBox` | 10 |
| `Button` | 9 |
| `EventHandler` | 9 |
| `MouseClickEvent` | 9 |
| `NodePointer` | 9 |
| `ValueMapPair` | 8 |
| `ColumnLayout` | 5 |
| `ConditionalConverter` | 4 |
| `Panel` | 4 |
| `(untyped)` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Source <- ../../../../../../HorizontalAlignment
- VariableToModify <- ../../../../../../../../HorizontalAlignment@NodeId
- VariableToModify <- ../../../../../../../../HorizontalAlignment@NodeId
- VariableToModify <- ../../../../../../../../HorizontalAlignment@NodeId
- VariableToModify <- ../../../../../../../../HorizontalAlignment@NodeId
- VerticalAlignment <- ../../VerticalAlignment
- Source <- ../../../../../../VerticalAlignment
- VariableToModify <- ../../../../../../../../VerticalAlignment@NodeId
- VariableToModify <- ../../../../../../../../VerticalAlignment@NodeId
- VariableToModify <- ../../../../../../../../VerticalAlignment@NodeId
- VariableToModify <- ../../../../../../../../VerticalAlignment@NodeId
- VerticalAlignment <- ../../VerticalAlignment
- Value <- ../../../../../LeftMargin
- Value <- ../../../../../RightMargin
- Value <- ../../../../../TopMargin
- Value <- ../../../../../BottomMargin
- VerticalAlignment <- ../../VerticalAlignment
- Checked <- ../../VerticalLayout/Wrap
- Value <- ../../../VerticalLayout/HorizontalGap
- Value <- ../../../VerticalLayout/VerticalGap
- TopMargin <- ../../../TopMargin/ValueTopMargin/Value
- TopMargin <- ../../../TopMargin/ValueTopMargin/Value
- TopMargin <- ../../../TopMargin/ValueTopMargin/Value
- TopMargin <- ../../../TopMargin/ValueTopMargin/Value
- Condition <- ../../../../WrapObj/Checked
- Condition <- ../../../WrapObj/Checked
- Checked <- ../../HorizontalLayout/Wrap
- Value <- ../../../HorizontalLayout/HorizontalGap
- Value <- ../../../HorizontalLayout/VerticalGap
- Condition <- ../../../../WrapObj/Checked
- LeftMargin <- ../../../LeftMargin/Value/Value
- LeftMargin <- ../../../LeftMargin/Value/Value
- LeftMargin <- ../../../LeftMargin/Value/Value
- LeftMargin <- ../../../LeftMargin/Value/Value
- Condition <- ../../../WrapObj/Checked

## Animations

Nodes: 640. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 243 |
| `BaseVariableType` | 171 |
| `PropertyType` | 55 |
| `DynamicLink` | 43 |
| `NodePointer` | 37 |
| `NumberAnimation` | 35 |
| `Rectangle` | 12 |
| `Image` | 9 |
| `BaseObjectType` | 6 |
| `Panel` | 6 |
| `ParallelAnimation` | 6 |
| `SequentialAnimation` | 4 |
| `Button` | 2 |
| `EventHandler` | 2 |
| `Label` | 2 |
| `MouseClickEvent` | 2 |
| `StringFormatter` | 2 |
| `(untyped)` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- VariableToModify <- ../../../../../../StartAnimation@NodeId
- Running <- ../../../../StartAnimation
- Target <- ../../../Rotation@NodeId
- Target <- ../../../TopMargin@NodeId
- Target <- ../../../TopMargin@NodeId
- Target <- ../../../../LeftMargin@NodeId
- Target <- ../../../../Height@NodeId
- Target <- ../../../../TopMargin@NodeId
- Target <- ../../../../Opacity@NodeId
- Target <- ../../../../Opacity@NodeId
- Target <- ../../../../TopMargin@NodeId
- Target <- ../../../../Height@NodeId
- Target <- ../../../../LeftMargin@NodeId
- Running <- ../../../../StartAnimation
- Target <- ../../../Rotation@NodeId
- Target <- ../../../LeftMargin@NodeId
- Target <- ../../../TopMargin@NodeId
- Target <- ../../../../LeftMargin@NodeId
- Target <- ../../../../Height@NodeId
- Target <- ../../../../Opacity@NodeId
- Target <- ../../../TopMargin@NodeId
- Target <- ../../../LeftMargin@NodeId
- Target <- ../../../../LeftMargin@NodeId
- Target <- ../../../../TopMargin@NodeId
- Target <- ../../../../Rotation@NodeId
- Target <- ../../../LeftMargin@NodeId
- Target <- ../../../../TopMargin@NodeId
- Target <- ../../../../Opacity@NodeId
- Target <- ../../../../Height@NodeId
- Target <- ../../../../Rotation@NodeId
- Running <- ../../../../StartAnimation
- Target <- ../../../Rotation@NodeId
- Target <- ../../../LeftMargin@NodeId
- Target <- ../../../../LeftMargin@NodeId
- Target <- ../../../../TopMargin@NodeId
- Target <- ../../../../Rotation@NodeId
- ... 3 more

## AdvancedSVG

Nodes: 830. Distinct widget types: 22.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 231 |
| `BaseVariableType` | 222 |
| `PropertyType` | 161 |
| `BaseObjectType` | 52 |
| `DynamicLink` | 38 |
| `Button` | 16 |
| `EventHandler` | 16 |
| `MouseClickEvent` | 16 |
| `NodePointer` | 16 |
| `AdvancedSVGImageElementProperty` | 14 |
| `Label` | 12 |
| `RowLayout` | 8 |
| `StringFormatter` | 8 |
| `Rectangle` | 5 |
| `ColumnLayout` | 3 |
| `LinearGauge` | 3 |
| `(untyped)` | 2 |
| `EditableLabel` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;Source0 <- ../../../../../../../SVGImage/AdvancedSVGImage/PointedProperty
- FillColor <- (linked)
- ns=2;Source0 <- ../../../../../../../../../../SVGImage/AdvancedSVGImage/PointedProperty
- ns=2;Source0 <- ../../../../../../RGB/Red/RedGauge/Red
- ns=2;Source1 <- ../../../../../../RGB/Green/GreenGauge/Green
- ns=2;Source2 <- ../../../../../../RGB/Blue/BlueGauge/Blue
- ns=2;Source0 <- (linked)
- ns=2;Source0 <- ../../../../../../../../../../../../SVGImage/AdvancedSVGImage/PointedProperty
- ns=2;Source0 <- ../../../../../../../../RGB/Red/RedGauge/Red
- ns=2;Source1 <- ../../../../../../../../RGB/Green/GreenGauge/Green
- ns=2;Source2 <- ../../../../../../../../RGB/Blue/BlueGauge/Blue
- Value <- ../Red
- Text <- ../../RedGauge/Red
- Value <- ../Green
- Text <- ../../GreenGauge/Green
- Value <- ../Blue
- Text <- ../../BlueGauge/Blue
- VariableToModify <- (linked)
- ns=2;Source0 <- ../../../../../../../../../../../../SVGImage/AdvancedSVGImage/PointedProperty
- Value <- ../../../../../../ColorValues/NewAndCurrentColorPreview/NewColor/FillColor
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId
- VariableToModify <- ../../../../../../AdvancedSVGImage/PointedProperty@NodeId

## VideoPlayer

Nodes: 176. Distinct widget types: 16.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 52 |
| `PropertyType` | 41 |
| `BaseDataVariableType` | 30 |
| `BaseObjectType` | 14 |
| `DynamicLink` | 8 |
| `NodePointer` | 5 |
| `Button` | 4 |
| `EventHandler` | 4 |
| `MouseClickEvent` | 4 |
| `(untyped)` | 3 |
| `Rectangle` | 3 |
| `Label` | 2 |
| `Panel` | 2 |
| `StringFormatter` | 2 |
| `RowLayout` | 1 |
| `Video` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;ObjectPointer <- ../../../../../../ContainerVideo/Video@NodeId
- ns=2;ObjectPointer <- ../../../../../../ContainerVideo/Video@NodeId
- VariableToModify <- ../../../../../../../ContainerVideo/Background/FillColor@NodeId
- ns=2;ObjectPointer <- ../../../../../../ContainerVideo/Video@NodeId

## PDF_Viewer

Nodes: 141. Distinct widget types: 20.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 48 |
| `BaseDataVariableType` | 38 |
| `PropertyType` | 14 |
| `DynamicLink` | 11 |
| `Label` | 4 |
| `Rectangle` | 4 |
| `BaseObjectType` | 3 |
| `NodePointer` | 3 |
| `ExpressionEvaluator` | 2 |
| `Panel` | 2 |
| `SpinBox` | 2 |
| `StringFormatter` | 2 |
| `(untyped)` | 1 |
| `Alias` | 1 |
| `Button` | 1 |
| `ComboBox` | 1 |
| `EventHandler` | 1 |
| `MouseClickEvent` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;Source0 <- ../../../../ZoomModeComboBox/UISelectedItem@Value
- Value <- ../../../ContainerPdf/PDFViewer/CurrentPage
- Value <- ../../../ContainerPdf/PDFViewer/ZoomLevel
- ns=2;Source0 <- ../../../../ZoomModeComboBox/UISelectedItem@Value
- DisplayValuePath <- {Item}@DisplayName
- SelectedValuePath <- {Item}@Value
- ZoomMode <- ../../../Controls/ZoomModeComboBox/UISelectedItem@Value

## HTML_Viewer

Nodes: 192. Distinct widget types: 17.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 65 |
| `PropertyType` | 40 |
| `BaseDataVariableType` | 35 |
| `BaseObjectType` | 12 |
| `DynamicLink` | 8 |
| `Button` | 4 |
| `EventHandler` | 4 |
| `MouseClickEvent` | 4 |
| `NodePointer` | 4 |
| `Rectangle` | 4 |
| `(untyped)` | 3 |
| `Label` | 2 |
| `Panel` | 2 |
| `StringFormatter` | 2 |
| `RowLayout` | 1 |
| `TextBox` | 1 |
| `WebBrowser` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Text <- ../../../WebView/WebBrowser/URL
- VariableToModify <- ../../../../../../../WebView/WebBrowser/URL@NodeId
- VariableToModify <- ../../../../../../../WebView/WebBrowser/URL@NodeId
- VariableToModify <- ../../../../../../../WebView/WebBrowser/URL@NodeId

## Scaling

Nodes: 171. Distinct widget types: 18.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 77 |
| `BaseDataVariableType` | 46 |
| `PropertyType` | 10 |
| `DynamicLink` | 8 |
| `Label` | 7 |
| `Rectangle` | 6 |
| `BaseObjectType` | 3 |
| `Image` | 2 |
| `SpinBox` | 2 |
| `StringFormatter` | 2 |
| `Button` | 1 |
| `ColumnLayout` | 1 |
| `EventHandler` | 1 |
| `MouseClickEvent` | 1 |
| `NodePointer` | 1 |
| `Panel` | 1 |
| `RowLayout` | 1 |
| `ScaleLayout` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Width <- ../../../../AdjustWidth_Height/Panel1/ScaleLayoutWidthValue/Value
- Height <- ../../../../AdjustWidth_Height/Panel1/ScaleLayoutHeightValue/Value
- Width <- ../../../../AdjustWidth_Height/Panel1/ScaleLayoutWidthValue/Value
- Height <- ../../../../AdjustWidth_Height/Panel1/ScaleLayoutHeightValue/Value

## ObjectsDragging

Nodes: 179. Distinct widget types: 14.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 43 |
| `PropertyType` | 37 |
| `BaseVariableType` | 35 |
| `DynamicLink` | 14 |
| `BaseObjectType` | 13 |
| `NodePointer` | 10 |
| `Rectangle` | 7 |
| `Label` | 6 |
| `Button` | 3 |
| `EventHandler` | 3 |
| `MouseClickEvent` | 3 |
| `BaseCard` | 2 |
| `StringFormatter` | 2 |
| `RowLayout` | 1 |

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
- Text <- ../../CardTitle
- Text <- ../..@Description
- LeftMargin <- /Objects/FeaturesDemo2/Model/MarginsForRetentivity/Card2LeftMargin
- TopMargin <- /Objects/FeaturesDemo2/Model/MarginsForRetentivity/Card2TopMargin
- MoveTarget <- ..@NodeId

## Accordions

Nodes: 1100. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 662 |
| `BaseDataVariableType` | 197 |
| `Label` | 50 |
| `Accordion` | 33 |
| `AccordionContent` | 33 |
| `AccordionHeader` | 33 |
| `ColumnLayout` | 23 |
| `PropertyType` | 21 |
| `Rectangle` | 12 |
| `BaseObjectType` | 10 |
| `DynamicLink` | 6 |
| `NodePointer` | 3 |
| `RadioButton` | 3 |
| `Button` | 2 |
| `EventHandler` | 2 |
| `LinearGauge` | 2 |
| `MouseClickEvent` | 2 |
| `RowLayout` | 2 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- VariableToModify <- ../../../../../../../../Expanded@NodeId
- VariableToModify <- ../../../../../../../../../Example2Accordion1/Expanded@NodeId

## TemplateLibraries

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

## ScrollViewImage

Nodes: 66. Distinct widget types: 16.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 22 |
| `BaseVariableType` | 12 |
| `PropertyType` | 10 |
| `DynamicLink` | 4 |
| `BaseObjectType` | 3 |
| `Label` | 3 |
| `Rectangle` | 2 |
| `StringFormatter` | 2 |
| `(untyped)` | 1 |
| `Button` | 1 |
| `EventHandler` | 1 |
| `Image` | 1 |
| `MouseClickEvent` | 1 |
| `NodePointer` | 1 |
| `RowLayout` | 1 |
| `ScrollView` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor

## SVGManipulation

Nodes: 129. Distinct widget types: 18.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 30 |
| `PropertyType` | 30 |
| `BaseDataVariableType` | 26 |
| `BaseObjectType` | 8 |
| `DynamicLink` | 6 |
| `(untyped)` | 3 |
| `Button` | 3 |
| `EventHandler` | 3 |
| `Label` | 3 |
| `MouseClickEvent` | 3 |
| `NodePointer` | 3 |
| `Rectangle` | 3 |
| `RowLayout` | 2 |
| `StringFormatter` | 2 |
| `AdvancedSVGImage` | 1 |
| `AdvancedSVGImageElementProperty` | 1 |
| `ColumnLayout` | 1 |
| `NetLogic` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- ns=2;ObjectPointer <- ../../../../../../../../AdvacedSvgRotationLogic@NodeId
- ns=2;ObjectPointer <- ../../../../../../../../AdvacedSvgRotationLogic@NodeId

## ValueChangeAnimation

Nodes: 121. Distinct widget types: 18.

| Widget type | Count |
| --- | --- |
| `BaseDataVariableType` | 41 |
| `BaseVariableType` | 33 |
| `PropertyType` | 10 |
| `DynamicLink` | 8 |
| `Label` | 7 |
| `BaseObjectType` | 3 |
| `Rectangle` | 3 |
| `SpinBox` | 3 |
| `BehaviourAnimation` | 2 |
| `RowLayout` | 2 |
| `StringFormatter` | 2 |
| `Button` | 1 |
| `ColumnLayout` | 1 |
| `EventHandler` | 1 |
| `Image` | 1 |
| `MouseClickEvent` | 1 |
| `NodePointer` | 1 |
| `Panel` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Duration <- ../../../../../Background/Content/AnimationTimeValue/Value
- LeftMargin <- ../../../Background/Content/LeftMarginValue/Value
- Duration <- ../../../../../Background/Content/AnimationTimeValue/Value
- TopMargin <- ../../../Background/Content/TopMarginValue/Value

## ListViewControl

Nodes: 225. Distinct widget types: 21.

| Widget type | Count |
| --- | --- |
| `BaseVariableType` | 91 |
| `BaseDataVariableType` | 48 |
| `PropertyType` | 24 |
| `NodePointer` | 12 |
| `Label` | 8 |
| `BaseObjectType` | 6 |
| `DynamicLink` | 6 |
| `Rectangle` | 5 |
| `(untyped)` | 4 |
| `TypeSelector` | 4 |
| `ListView` | 3 |
| `Panel` | 3 |
| `StringFormatter` | 2 |
| `Switch` | 2 |
| `Button` | 1 |
| `ColumnLayout` | 1 |
| `ConditionalConverter` | 1 |
| `EventHandler` | 1 |

Bindings (DynamicLink targets):

- StringFormatter1 <- ../../../../../../CategoryName
- ObjectPointer <- {PanelLoader}@NodeId
- Source1 <- ../../../../../../FeatureName
- FillColor <- {CurrentStylesheet}/WindowColor
- Condition <- ../../../../Switch1/Checked
- Model <- /Objects/RetainedAlarms/LocalizedAlarms@Pointer

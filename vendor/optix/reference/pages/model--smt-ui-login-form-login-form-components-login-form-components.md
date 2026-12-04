# Nodes/UI/LoginForm/LoginFormComponents/LoginFormComponents.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/LoginForm/LoginFormComponents/LoginFormComponents.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (FolderType)
- Nodes: 388
- Most common types: BaseDataVariableType 108, BaseVariableType 97, PropertyType 49, DynamicLink 23, ValueMapPair 22, BaseObjectType 20, Label 12, NodePointer 8
- Part 1 of 6: the file continues in the next page.

```yaml
Name: LoginFormComponents
Type: FolderType
Children:
- Name: Login
  Supertype: Panel
  ReferenceType: HasComponent
  Children:
  - Name: Width
    Type: BaseVariableType
    DataType: Size
    ModellingRule: Optional
    Value: 200.0
  - Name: Height
    Type: BaseVariableType
    DataType: Size
    ModellingRule: Optional
    Value: 200.0
  - Name: Username
    Type: ComboBox
    Children:
    - Name: Text
      Type: BaseDataVariableType
      DataType: LocalizedText
    - Name: Model
      Type: NodePointer
      DataType: NodeId
      Children:
      - Name: ItemKind
        Type: PropertyType
        DataType: NodeId
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "{Users}@NodeId"
    - Name: SelectedValue
      Type: BaseDataVariableType
      DataType: BaseDataType
    - Name: SelectedItem
      Type: NodePointer
      DataType: NodeId
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
    - Name: UISelectedItem
      Type: BaseDataVariableType
      DataType: NodeId
      AccessLevel: Read
    - Name: UISelectedValue
      Type: BaseDataVariableType
      DataType: BaseDataType
      AccessLevel: Read
    - Class: Reference
      Target: ns=5;i=480
      Direction: Forward
    - Name: Width
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 160.0
    - Name: Item
      Type: Alias
      DataType: NodeId
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
    - Name: HorizontalAlignment
      Type: BaseVariableType
      DataType: HorizontalAlignment
      ModellingRule: Optional
      Value: 2
    - Name: Mode
      Type: BaseVariableType
      DataType: ComboBoxModeEnum
      Value: 2
    - Name: RightMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
    - Name: TopMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 10.0
    - Name: Height
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 30.0
    - Name: LeftMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
  - Name: Password
    Type: TextBox
    Children:
    - Name: Text
      Type: BaseDataVariableType
      DataType: LocalizedText
    - Name: Width
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 160.0
    - Name: TopMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 70.0
    - Name: HorizontalAlignment
      Type: BaseVariableType
      DataType: HorizontalAlignment
      ModellingRule: Optional
      Value: 2
    - Name: PlaceholderText
      Type: BaseDataVariableType
      DataType: LocalizedText
      ModellingRule: Optional
      Value: {"NamespaceIndex":22,"TextId":"Password"}
    - Name: ContentType
      Type: BaseVariableType
      DataType: InputTypeEnum
      ModellingRule: Optional
      Value: 1
    - Name: ValueChangeBehaviour
      Type: BaseDataVariableType
      DataType: ValueChangeBehaviour
      ModellingRule: Optional
      Value: 1
    - Name: RightMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
    - Name: Height
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 30.0
    - Name: TextVerticalAlignment
      Type: BaseVariableType
      DataType: TextVerticalAlignment
      ModellingRule: Optional
      Value: 1
  - Name: LoginButton
    Type: Button
    Children:
    - Name: Text
      Type: BaseDataVariableType
      DataType: LocalizedText
      ModellingRule: Optional
      Value: {"NamespaceIndex":22,"TextId":"Login"}
    - Name: TopMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 130.0
    - Name: Width
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 80.0
    - Name: LoginButtonLogic
      Type: NetLogic
      Children:
      - Class: Method
        Name: PerformLogin
        Children:
        - Name: ns=0;InputArguments
          Type: BaseVariableType
          DataType: Argument
          ReferenceType: HasProperty
          ValueRank: OneDimension
          ArrayDimensions: [0]
          Value: [{"TypeId":{"Id":296},"Body":{"Name":"username","DataType":{"Id":12},"ValueRank":-1,"ArrayDimensions":[],"Description":{"NamespaceIndex":-1,"LocaleId":"","Text":""}}},{"TypeId":{"Id":296},"Body":{"Name":"password","DataType":{"Id":12},"ValueRank":-1,"ArrayDimensions":[],"Description":{"NamespaceIndex":-1,"LocaleId":"","Text":""}}}]
    - Name: MouseClickEventHandler1
      Type: EventHandler
      Children:
      - Name: ListenEventType
        Type: PropertyType
        DataType: NodeId
        Value: "/Types/EventTypes/BaseEventType/MouseEvent/MouseClickEvent"
      - Name: MethodsToCall
        Type: BaseObjectType
        Children:
        - Name: MethodContainer1
          Type: BaseObjectType
          Children:
          - Name: ns=3;ObjectPointer
            Type: NodePointer
            DataType: NodeId
            Children:
            - Name: Kind
              Type: PropertyType
              DataType: NodeId
              Value: "/Types/ObjectTypes/BaseObjectType"
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "../../../../LoginButtonLogic@NodeId"
              Children:
              - Name: Mode
                Type: BaseVariableType
                DataType: DynamicLinkMode
                ModellingRule: Optional
                Value: 2
          - Name: ns=3;Method
            Type: BaseDataVariableType
            DataType: String
            Value: "PerformLogin"
          - Name: InputArguments
            Type: BaseObjectType
            Children:
            - Name: username
              Type: BaseDataVariableType
              DataType: String
              Children:
              - Name: DynamicLink
                Type: DynamicLink
                DataType: NodePath
                Value: "../../../../../../Username/Text"
                Children:
                - Name: Mode
                  Type: BaseVariableType
                  DataType: DynamicLinkMode
                  ModellingRule: Optional
                  Value: 2
            - Name: password
              Type: BaseDataVariableType
              DataType: String
              Children:
              - Name: DynamicLink
                Type: DynamicLink
                DataType: NodePath
                Value: "../../../../../../Password/Text"
                Children:
                - Name: Mode
                  Type: BaseVariableType
                  DataType: DynamicLinkMode
                  ModellingRule: Optional
                  Value: 2
      - Name: EventArguments
        Type: MouseClickEvent
        Children:
        - Name: EventId
          Type: PropertyType
          DataType: ByteString
        - Name: EventType
          Type: PropertyType
          DataType: NodeId
        - Name: SourceNode
          Type: PropertyType
          DataType: NodeId
        - Name: SourceName
          Type: PropertyType
          DataType: String
        - Name: Time
          Type: PropertyType
          DataType: UtcTime
        - Name: ReceiveTime
          Type: PropertyType
          DataType: UtcTime
        - Name: Message
          Type: PropertyType
          DataType: LocalizedText
        - Name: Severity
          Type: PropertyType
          DataType: UInt16
    - Name: HorizontalAlignment
      Type: BaseVariableType
      DataType: HorizontalAlignment
      ModellingRule: Optional
      Value: 2
    - Name: Height
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 30.0
    - Name: LeftMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
    - Name: RightMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
  - Name: LoginFormOutputMessage
    Type: Label
    Children:
    - Name: TopMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 170.0
    - Name: HorizontalAlignment
      Type: BaseVariableType
      DataType: HorizontalAlignment
      ModellingRule: Optional
      Value: 2
    - Name: Message
      Type: BaseDataVariableType
      DataType: String
      Children:
      - Name: KeyValueConverter1
        Type: ValueMapConverter
        Children:
        - Name: Source
          Type: BaseDataVariableType
          DataType: BaseDataType
          ReferenceType: HasSource
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "../../../LoginResultCode"
        - Name: ns=3;Pairs
```


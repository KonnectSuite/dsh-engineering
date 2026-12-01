# Nodes/UI/LoginForm/LoginFormComponents/LoginFormComponents.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/LoginForm/LoginFormComponents/LoginFormComponents.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (FolderType)
- Nodes: 388
- Most common types: BaseDataVariableType 108, BaseVariableType 97, PropertyType 49, DynamicLink 23, ValueMapPair 22, BaseObjectType 20, Label 12, NodePointer 8
- Part 2 of 6: the file continues in the next page.

```yaml
          Type: BaseObjectType
          ModellingRule: None
          Children:
          - Name: Pair
            Type: ValueMapPair
            ModellingRule: None
            Children:
            - Name: Key
              Type: BaseDataVariableType
              DataType: UInt32
              ModellingRule: None
            - Name: Value
              Type: BaseDataVariableType
              DataType: LocalizedText
              ModellingRule: None
              Value: {"NamespaceIndex":22,"TextId":"LoginFormLoginSuccessful"}
          - Name: Pair1
            Type: ValueMapPair
            ModellingRule: None
            Children:
            - Name: Key
              Type: BaseDataVariableType
              DataType: UInt32
              ModellingRule: None
              Value: 1
            - Name: Value
              Type: BaseDataVariableType
              DataType: LocalizedText
              ModellingRule: None
              Value: {"NamespaceIndex":22,"TextId":"LoginFormAuthenticationFailed"}
          - Name: Pair2
            Type: ValueMapPair
            ModellingRule: None
            Children:
            - Name: Key
              Type: BaseDataVariableType
              DataType: UInt32
              ModellingRule: None
              Value: 2
            - Name: Value
              Type: BaseDataVariableType
              DataType: LocalizedText
              ModellingRule: None
              Value: {"NamespaceIndex":22,"TextId":"LoginFormPasswordExpired"}
          - Name: Pair3
            Type: ValueMapPair
            ModellingRule: None
            Children:
            - Name: Key
              Type: BaseDataVariableType
              DataType: UInt32
              ModellingRule: None
              Value: 3
            - Name: Value
              Type: BaseDataVariableType
              DataType: LocalizedText
              ModellingRule: None
              Value: {"NamespaceIndex":22,"TextId":"LoginFormAuthenticationFailed"}
          - Name: Pair4
            Type: ValueMapPair
            ModellingRule: None
            Children:
            - Name: Key
              Type: BaseDataVariableType
              DataType: UInt32
              ModellingRule: None
              Value: 4
            - Name: Value
              Type: BaseDataVariableType
              DataType: LocalizedText
              ModellingRule: None
              Value: {"NamespaceIndex":22,"TextId":"LoginFormAuthenticationFailed"}
          - Name: Pair5
            Type: ValueMapPair
            ModellingRule: None
            Children:
            - Name: Key
              Type: BaseDataVariableType
              DataType: UInt32
              ModellingRule: None
              Value: 5
            - Name: Value
              Type: BaseDataVariableType
              DataType: LocalizedText
              ModellingRule: None
              Value: {"NamespaceIndex":22,"TextId":"LoginFormAuthenticationFailed"}
          - Name: Pair6
            Type: ValueMapPair
            ModellingRule: None
            Children:
            - Name: Key
              Type: BaseDataVariableType
              DataType: UInt32
              ModellingRule: None
              Value: 6
            - Name: Value
              Type: BaseDataVariableType
              DataType: LocalizedText
              ModellingRule: None
              Value: {"NamespaceIndex":22,"TextId":"LoginFormAuthenticationFailed"}
    - Name: LoginResultCode
      Type: BaseDataVariableType
      DataType: Int32
    - Name: Text
      Type: BaseDataVariableType
      DataType: LocalizedText
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../Message"
    - Name: LoginFormOutputMessageLogic
      Type: NetLogic
      Children:
      - Class: Method
        Name: SetOutputMessage
        Children:
        - Name: ns=0;InputArguments
          Type: BaseVariableType
          DataType: Argument
          ReferenceType: HasProperty
          ValueRank: OneDimension
          ArrayDimensions: [0]
          Value: [{"TypeId":{"Id":296},"Body":{"Name":"resultCode","DataType":{"Id":6},"ValueRank":-1,"ArrayDimensions":[],"Description":{"NamespaceIndex":-1,"LocaleId":"","Text":""}}}]
    - Name: LeftMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
    - Name: RightMargin
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
  - Name: Users
    Type: Alias
    DataType: NodeId
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/FolderType"
  - Name: PasswordExpiredDialogType
    Type: Alias
    DataType: NodeId
    Value: "/Objects/SMT_Demo/UI/LoginForm/LoginFormComponents/LoginPasswordExpiredDialog"
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/BaseUIObject/Item/Container/Dialog"
- Name: LoginPasswordExpiredDialog
  Supertype: Dialog
  ReferenceType: HasComponent
  Children:
  - Class: Reference
    Target: ns=5;i=519
    Direction: Forward
  - Name: Width
    Type: BaseVariableType
    DataType: Size
    ModellingRule: Optional
    Value: 300.0
  - Name: Height
    Type: BaseVariableType
    DataType: Size
    ModellingRule: Optional
    Value: 300.0
  - Name: Background
    Type: Rectangle
    Children:
    - Name: Width
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 50.0
    - Name: Height
      Type: BaseVariableType
      DataType: Size
      ModellingRule: Optional
      Value: 50.0
    - Name: FillColor
      Type: BaseDataVariableType
      DataType: Color
      ModellingRule: Optional
      Value: "#dcdcdc"
    - Name: HorizontalAlignment
      Type: BaseVariableType
      DataType: HorizontalAlignment
      ModellingRule: Optional
      Value: 3
    - Name: VerticalAlignment
      Type: BaseVariableType
      DataType: VerticalAlignment
      ModellingRule: Optional
      Value: 3
    - Name: Label1
      Type: Label
      Children:
      - Name: Text
        Type: BaseDataVariableType
        DataType: LocalizedText
        ModellingRule: Optional
        Value: {"NamespaceIndex":22,"TextId":"Your password is expired. Please enter a new one"}
      - Name: HorizontalAlignment
        Type: BaseVariableType
        DataType: HorizontalAlignment
        ModellingRule: Optional
        Value: 2
      - Name: TopMargin
        Type: BaseVariableType
        DataType: Size
        ModellingRule: Optional
        Value: 5.0
      - Name: TextColor
        Type: BaseDataVariableType
        DataType: Color
        ModellingRule: Optional
        Value: "#ff0000"
      - Name: Width
        Type: BaseVariableType
        DataType: Size
        ModellingRule: Optional
        Value: 249.0
      - Name: TextHorizontalAlignment
        Type: BaseVariableType
        DataType: TextHorizontalAlignment
        ModellingRule: Optional
        Value: 1
      - Name: WordWrap
        Type: BaseDataVariableType
        DataType: Boolean
        ModellingRule: Optional
        Value: true
    - Name: LoginChangePasswordForm1
      Type: LoginChangePasswordForm
      Children:
      - Name: Label1
        Type: Label
      - Name: OldPassword
        Type: TextBox
        Children:
        - Name: Text
          Type: BaseDataVariableType
          DataType: LocalizedText
        - Name: ValueChangeBehaviour
          Type: BaseDataVariableType
          DataType: ValueChangeBehaviour
          ModellingRule: Optional
          Value: 1
      - Name: Label2
        Type: Label
      - Name: NewPassword
        Type: TextBox
        Children:
        - Name: Text
          Type: BaseDataVariableType
          DataType: LocalizedText
        - Name: ValueChangeBehaviour
          Type: BaseDataVariableType
          DataType: ValueChangeBehaviour
          ModellingRule: Optional
          Value: 1
      - Name: Label3
        Type: Label
      - Name: ConfirmPassword
        Type: TextBox
        Children:
        - Name: Text
          Type: BaseDataVariableType
          DataType: LocalizedText
        - Name: ValueChangeBehaviour
          Type: BaseDataVariableType
          DataType: ValueChangeBehaviour
          ModellingRule: Optional
          Value: 1
      - Name: ChangePasswordButton
        Type: Button
        Children:
        - Name: LoginChangePasswordButtonLogic
          Type: NetLogic
          Children:
          - Class: Reference
            Target: g=f1305c0ed1577b7b4e4d535c1be4762a
            Direction: Forward
        - Name: MouseClickEventHandler1
          Type: EventHandler
          Children:
          - Name: ListenEventType
            Type: PropertyType
            DataType: NodeId
            Value: "/Types/EventTypes/BaseEventType/MouseEvent/MouseClickEvent"
          - Name: MethodsToCall
            Type: BaseObjectType
```


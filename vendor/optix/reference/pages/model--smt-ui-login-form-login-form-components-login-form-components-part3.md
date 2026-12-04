# Nodes/UI/LoginForm/LoginFormComponents/LoginFormComponents.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/LoginForm/LoginFormComponents/LoginFormComponents.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (FolderType)
- Nodes: 388
- Most common types: BaseDataVariableType 108, BaseVariableType 97, PropertyType 49, DynamicLink 23, ValueMapPair 22, BaseObjectType 20, Label 12, NodePointer 8
- Part 3 of 6: the file continues in the next page.

```yaml
            Children:
            - Name: MethodContainer1
              Type: BaseObjectType
              Children:
              - Name: ObjectPointer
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
                  Value: "../../../../LoginChangePasswordButtonLogic@NodeId"
                  Children:
                  - Name: Mode
                    Type: BaseVariableType
                    DataType: DynamicLinkMode
                    ModellingRule: Optional
                    Value: 2
              - Name: Method
                Type: BaseDataVariableType
                DataType: String
                Value: "PerformChangePassword"
              - Name: InputArguments
                Type: BaseObjectType
                Children:
                - Name: oldPassword
                  Type: BaseDataVariableType
                  DataType: String
                  Children:
                  - Name: DynamicLink
                    Type: DynamicLink
                    DataType: NodePath
                    Value: "../../../../../../OldPassword/Text"
                - Name: newPassword
                  Type: BaseDataVariableType
                  DataType: String
                  Children:
                  - Name: DynamicLink
                    Type: DynamicLink
                    DataType: NodePath
                    Value: "../../../../../../NewPassword/Text"
                - Name: confirmPassword
                  Type: BaseDataVariableType
                  DataType: String
                  Children:
                  - Name: DynamicLink
                    Type: DynamicLink
                    DataType: NodePath
                    Value: "../../../../../../ConfirmPassword/Text"
              - Name: OutputArguments
                Type: BaseObjectType
                Children:
                - Name: resultCode
                  Type: BaseDataVariableType
                  DataType: Int32
            - Name: MethodContainer2
              Type: BaseObjectType
              Children:
              - Name: ObjectPointer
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
                  Value: "../../../../../ChangePasswordFormOutputMessage/LoginChangePasswordFormOutputMessageLogic@NodeId"
              - Name: Method
                Type: BaseDataVariableType
                DataType: String
                Value: "SetOutputMessage"
              - Name: InputArguments
                Type: BaseObjectType
                Children:
                - Name: message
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
                        Value: "../../../../../MethodContainer1/OutputArguments/resultCode"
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
      - Name: ChangePasswordFormOutputMessage
        Type: Label
        Children:
        - Name: Text
          Type: BaseDataVariableType
          DataType: LocalizedText
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "../Message"
        - Name: LoginChangePasswordFormOutputMessageLogic
          Type: NetLogic
          Children:
          - Class: Method
            Name: SetOutputMessage
            Children:
            - Name: InputArguments
              Type: BaseVariableType
              DataType: Argument
              ReferenceType: HasProperty
              ValueRank: OneDimension
              ArrayDimensions: [0]
              Value: [{"TypeId":{"Id":296},"Body":{"Name":"resultCode","DataType":{"Id":6},"ValueRank":-1,"ArrayDimensions":[],"Description":{"NamespaceIndex":-1,"LocaleId":"","Text":""}}}]
          - Class: Reference
            Target: g=8d121d16e13586721932c7ced9f9b1d5
            Direction: Forward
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
                Value: "../../../ChangePasswordResultCode"
            - Name: ns=3;Pairs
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
                  Value: 1
                - Name: Value
                  Type: BaseDataVariableType
                  DataType: LocalizedText
                  ModellingRule: None
                  Value: {"NamespaceIndex":22,"TextId":"LoginChangePasswordFormWrongOldPassword"}
              - Name: Pair1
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
                  Value: {"NamespaceIndex":22,"TextId":"LoginChangePasswordFormPasswordAlreadyUsed"}
              - Name: Pair2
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
                  Value: {"NamespaceIndex":22,"TextId":"LoginChangePasswordFormPasswordChangedTooRecently"}
              - Name: Pair3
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
                  Value: {"NamespaceIndex":22,"TextId":"LoginChangePasswordFormPasswordTooShort"}
              - Name: Pair4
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
```


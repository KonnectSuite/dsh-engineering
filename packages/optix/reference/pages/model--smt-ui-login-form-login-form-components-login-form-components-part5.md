# Nodes/UI/LoginForm/LoginFormComponents/LoginFormComponents.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/LoginForm/LoginFormComponents/LoginFormComponents.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (FolderType)
- Nodes: 388
- Most common types: BaseDataVariableType 108, BaseVariableType 97, PropertyType 49, DynamicLink 23, ValueMapPair 22, BaseObjectType 20, Label 12, NodePointer 8
- Part 5 of 6: the file continues in the next page.

```yaml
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
                Children:
                - Name: Mode
                  Type: BaseVariableType
                  DataType: DynamicLinkMode
                  ModellingRule: Optional
                  Value: 2
            - Name: newPassword
              Type: BaseDataVariableType
              DataType: String
              Children:
              - Name: DynamicLink
                Type: DynamicLink
                DataType: NodePath
                Value: "../../../../../../NewPassword/Text"
                Children:
                - Name: Mode
                  Type: BaseVariableType
                  DataType: DynamicLinkMode
                  ModellingRule: Optional
                  Value: 2
            - Name: confirmPassword
              Type: BaseDataVariableType
              DataType: String
              Children:
              - Name: DynamicLink
                Type: DynamicLink
                DataType: NodePath
                Value: "../../../../../../ConfirmPassword/Text"
                Children:
                - Name: Mode
                  Type: BaseVariableType
                  DataType: DynamicLinkMode
                  ModellingRule: Optional
                  Value: 2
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
              Children:
              - Name: Mode
                Type: BaseVariableType
                DataType: DynamicLinkMode
                ModellingRule: Optional
                Value: 2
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
                    - Name: Value
                      Type: BaseDataVariableType
                      DataType: String
                      ModellingRule: None
                      Value: "Password changed successfully"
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
                      DataType: String
                      ModellingRule: None
                      Value: "Wrong old password"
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
                      DataType: String
                      ModellingRule: None
                      Value: "Password already used"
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
                      DataType: String
                      ModellingRule: None
                      Value: "Password changed too recently"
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
                      DataType: String
                      ModellingRule: None
                      Value: "Password too short"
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
                      DataType: String
                      ModellingRule: None
                      Value: "User not found"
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
                      DataType: String
                      ModellingRule: None
                      Value: "Unsupported operation"
                  - Name: Pair7
                    Type: ValueMapPair
                    ModellingRule: None
                    Children:
                    - Name: Key
                      Type: BaseDataVariableType
                      DataType: UInt32
                      ModellingRule: None
                      Value: 7
                    - Name: Value
                      Type: BaseDataVariableType
                      DataType: String
                      ModellingRule: None
                      Value: "Passwords do not match"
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
```


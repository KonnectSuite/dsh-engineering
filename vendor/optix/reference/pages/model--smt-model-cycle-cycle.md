# Nodes/Model/Cycle/Cycle.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/Model/Cycle/Cycle.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (FolderType)
- Nodes: 65
- Most common types: BaseDataVariableType 17, PropertyType 13, BaseVariableType 10, BaseObjectType 9, DynamicLink 8, NodePointer 4, EventHandler 1, VariableTransitionEvent 1

```yaml
Name: Cycle
Type: FolderType
Children:
- Name: Start
  Type: BaseDataVariableType
  DataType: Boolean
  Value: true
- File: LiveData/LiveData.yaml
- Name: StartTransitioned
  Type: VariableTransitionEventDispatcher
  Children:
  - Name: Value
    Type: BaseVariableType
    DataType: Double
    Value: 1.0
  - Name: Transition
    Type: BaseVariableType
    DataType: VariableTransition
  - Name: VariableNodePath
    Type: BaseVariableType
    DataType: NodePath
    Value: "../Start"
  - Name: VariableTransitionEventHandler1
    Type: EventHandler
    Children:
    - Name: ListenEventType
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/EventTypes/BaseEventType/VariableConditionEvent/VariableTransitionEvent"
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
            Value: "../../../../../../../../Commands/VariableCommands@NodeId"
            Children:
            - Name: Mode
              Type: BaseVariableType
              DataType: DynamicLinkMode
              Value: 2
        - Name: ns=3;Method
          Type: BaseDataVariableType
          DataType: String
          Value: "Set"
        - Name: InputArguments
          Type: BaseObjectType
          Children:
          - Name: VariableToModify
            Type: BaseDataVariableType
            DataType: VariablePointer
            Description: {"NamespaceIndex":3,"TextId":"SetVariableToModifyDescription"}
            Value: "/Objects/SMT_Demo/Model/Cycle/LiveData/ReelCounter1"
          - Name: Value
            Type: BaseDataVariableType
            DataType: Int32
            Description: {"NamespaceIndex":3,"TextId":"SetValueDescription"}
            Children:
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "../../../../../../LiveData/ReelCounter1/EURange/High"
          - Name: ArrayIndex
            Type: BaseDataVariableType
            DataType: UInt32
            Description: {"NamespaceIndex":3,"TextId":"SetArrayIndexDescription"}
            ValueRank: ScalarOrOneDimension
      - Name: MethodContainer2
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
            Value: "../../../../../../../../Commands/VariableCommands@NodeId"
            Children:
            - Name: Mode
              Type: BaseVariableType
              DataType: DynamicLinkMode
              Value: 2
        - Name: ns=3;Method
          Type: BaseDataVariableType
          DataType: String
          Value: "Set"
        - Name: InputArguments
          Type: BaseObjectType
          Children:
          - Name: VariableToModify
            Type: BaseDataVariableType
            DataType: VariablePointer
            Description: {"NamespaceIndex":3,"TextId":"SetVariableToModifyDescription"}
            Value: "/Objects/SMT_Demo/Model/Cycle/LiveData/ReelCounter2"
          - Name: Value
            Type: BaseDataVariableType
            DataType: Int32
            Description: {"NamespaceIndex":3,"TextId":"SetValueDescription"}
            Children:
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "../../../../../../LiveData/ReelCounter2/EURange/High"
          - Name: ArrayIndex
            Type: BaseDataVariableType
            DataType: UInt32
            Description: {"NamespaceIndex":3,"TextId":"SetArrayIndexDescription"}
            ValueRank: ScalarOrOneDimension
      - Name: MethodContainer3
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
            Value: "../../../../../../../../Commands/VariableCommands@NodeId"
            Children:
            - Name: Mode
              Type: BaseVariableType
              DataType: DynamicLinkMode
              Value: 2
        - Name: ns=3;Method
          Type: BaseDataVariableType
          DataType: String
          Value: "Set"
        - Name: InputArguments
          Type: BaseObjectType
          Children:
          - Name: VariableToModify
            Type: BaseDataVariableType
            DataType: VariablePointer
            Description: {"NamespaceIndex":3,"TextId":"SetVariableToModifyDescription"}
            Value: "/Objects/SMT_Demo/Model/Cycle/LiveData/ReelCounter3"
          - Name: Value
            Type: BaseDataVariableType
            DataType: Int32
            Description: {"NamespaceIndex":3,"TextId":"SetValueDescription"}
            Children:
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "../../../../../../LiveData/ReelCounter3/EURange/High"
          - Name: ArrayIndex
            Type: BaseDataVariableType
            DataType: UInt32
            Description: {"NamespaceIndex":3,"TextId":"SetArrayIndexDescription"}
            ValueRank: ScalarOrOneDimension
      - Name: MethodContainer4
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
            Value: "../../../../../../../../Commands/VariableCommands@NodeId"
            Children:
            - Name: Mode
              Type: BaseVariableType
              DataType: DynamicLinkMode
              Value: 2
        - Name: ns=3;Method
          Type: BaseDataVariableType
          DataType: String
          Value: "Set"
        - Name: InputArguments
          Type: BaseObjectType
          Children:
          - Name: VariableToModify
            Type: BaseDataVariableType
            DataType: VariablePointer
            Description: {"NamespaceIndex":3,"TextId":"SetVariableToModifyDescription"}
            Value: "/Objects/SMT_Demo/Model/Cycle/LiveData/ReelCounter4"
          - Name: Value
            Type: BaseDataVariableType
            DataType: Int32
            Description: {"NamespaceIndex":3,"TextId":"SetValueDescription"}
            Children:
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "../../../../../../LiveData/ReelCounter4/EURange/High"
          - Name: ArrayIndex
            Type: BaseDataVariableType
            DataType: UInt32
            Description: {"NamespaceIndex":3,"TextId":"SetArrayIndexDescription"}
            ValueRank: ScalarOrOneDimension
    - Name: EventArguments
      Type: VariableTransitionEvent
      Children:
      - Name: VariableNodeId
        Type: BaseVariableType
        DataType: NodeId
      - Name: NewValue
        Type: BaseVariableType
        DataType: BaseDataType
      - Name: OldValue
        Type: BaseVariableType
        DataType: BaseDataType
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
```


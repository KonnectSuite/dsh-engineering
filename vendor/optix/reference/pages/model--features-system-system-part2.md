# Nodes/System/System.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/System/System.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (SystemCategoryFolder)
- Nodes: 120
- Most common types: BaseDataVariableType 71, PropertyType 13, BaseObjectType 10, NodePointer 4, PropertyGroup 4, BaseVariableType 3, DynamicLink 3, EventHandler 1
- Part 2 of 2: the file continues in the next page.

```yaml
            DataType: UInt32
            ValueRank: ScalarOrOneDimension
      - Name: MethodContainerFTRemoteAccessWidgetSupervisorId
        Type: BaseObjectType
        Children:
        - Name: ObjectPointer
          Type: NodePointer
          DataType: NodeId
          Value: "/Objects/Commands/VariableCommands"
          Children:
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
        - Name: Method
          Type: BaseDataVariableType
          DataType: String
          Value: "Set"
        - Name: InputArguments
          Type: BaseObjectType
          Children:
          - Name: VariableToModify
            Type: BaseDataVariableType
            DataType: VariablePointer
            Value: "/Objects/FeaturesDemo2/System/FTRemoteAccess/FTRemoteAccessWidgetSupervisorId"
          - Name: Value
            Type: BaseDataVariableType
            DataType: ByteString
            Children:
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "/Objects/FeaturesDemo2/System/FTRemoteAccess/RemoteConnectionRequestEventHandler/EventArguments/SupervisorId"
              Children:
              - Name: Mode
                Type: BaseVariableType
                DataType: DynamicLinkMode
                Value: 2
          - Name: ArrayIndex
            Type: BaseDataVariableType
            DataType: UInt32
            ValueRank: ScalarOrOneDimension
      - Name: MethodContainerFTRemoteAccessWidgetConnectionPending
        Type: BaseObjectType
        Children:
        - Name: ObjectPointer
          Type: NodePointer
          DataType: NodeId
          Value: "/Objects/Commands/VariableCommands"
          Children:
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
        - Name: Method
          Type: BaseDataVariableType
          DataType: String
          Value: "Set"
        - Name: InputArguments
          Type: BaseObjectType
          Children:
          - Name: VariableToModify
            Type: BaseDataVariableType
            DataType: VariablePointer
            Value: "/Objects/FeaturesDemo2/System/FTRemoteAccess/FTRemoteAccessWidgetConnectionPending"
          - Name: Value
            Type: BaseDataVariableType
            DataType: Boolean
            Value: true
          - Name: ArrayIndex
            Type: BaseDataVariableType
            DataType: UInt32
            ValueRank: ScalarOrOneDimension
    - Name: EventArguments
      Type: RemoteConnectionRequestEvent
      Children:
      - Name: SupervisorId
        Type: BaseDataVariableType
        DataType: ByteString
      - Name: Username
        Type: BaseDataVariableType
        DataType: String
      - Name: IpAddress
        Type: BaseDataVariableType
        DataType: String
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
  - Name: FTRemoteAccessWidgetUsername
    Type: BaseDataVariableType
    DataType: String
  - Name: FTRemoteAccessWidgetIPAddress
    Type: BaseDataVariableType
    DataType: String
  - Name: FTRemoteAccessWidgetSupervisorId
    Type: BaseDataVariableType
    DataType: ByteString
  - Name: FTRemoteAccessWidgetConnectionPending
    Type: BaseDataVariableType
    DataType: Boolean
```


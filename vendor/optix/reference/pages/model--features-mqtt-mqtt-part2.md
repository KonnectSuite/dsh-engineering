# Nodes/MQTT/MQTT.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/MQTT/MQTT.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (MQTTCategoryFolder)
- Nodes: 117
- Most common types: BaseDataVariableType 62, PropertyType 24, NodePointer 6, BaseVariableType 3, DynamicLink 3, Alias 2, BaseObjectType 2, MQTTClient 2
- Part 2 of 2: the file continues in the next page.

```yaml
    - Name: DataLogger
      Type: NodePointer
      DataType: NodeId
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
        Value: "/Types/ObjectTypes/BaseObjectType/DataLogger"
      - Name: ItemKind
        Type: PropertyType
        DataType: NodeId
        Value: "/Types/VariableTypes/BaseVariableType/BaseDataVariableType/VariableToLog"
    - Name: PollingPeriod
      Type: PropertyType
      DataType: Duration
      Value: "0:00:00:00.3330000"
    - Name: SFEnabled
      Type: BaseDataVariableType
      DataType: Boolean
    - Name: SFBufferMaxSize
      Type: BaseDataVariableType
      DataType: UInt32
      Value: 1000
    - Name: SFBufferOverwrite
      Type: BaseDataVariableType
      DataType: Boolean
    - Name: SFBufferUsage
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: SFBufferOverflow
      Type: BaseDataVariableType
      DataType: Boolean
      AccessLevel: Read
  - Name: MQTTSubscriber
    Type: MQTTSubscriber
    Children:
    - Name: Subscriptions
      Type: BaseObjectType
      Children:
      - Name: DefaultJSONSubscription1
        Type: Subscription
        ReferenceType: HasOrderedComponent
        Children:
        - Name: Folder
          Type: NodePointer
          DataType: NodeId
          Value: "/Objects/FeaturesDemo2/Model/Data/MQTT/Subscriber"
          Children:
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
            Value: "/Types/ObjectTypes/BaseObjectType/FolderType"
        - Name: Topic
          Type: BaseDataVariableType
          DataType: String
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "../../../../MQTTPublisher/Topic"
            Children:
            - Name: Mode
              Type: BaseVariableType
              DataType: DynamicLinkMode
              Value: 2
        - Name: QoS
          Type: BaseDataVariableType
          DataType: QoSLevelEnum
          Value: 1
    - Class: Reference
      Target: ns=37;i=47
      Direction: Forward
  - Name: Username
    Type: BaseDataVariableType
    DataType: String
    Value: "MQTTUser"
  - Name: WillMessageEnabled
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: WillTopic
    Type: BaseDataVariableType
    DataType: String
  - Name: WillPayload
    Type: BaseDataVariableType
    DataType: String
  - Name: WillQoS
    Type: BaseDataVariableType
    DataType: QoSLevelEnum
  - Name: WillRetain
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: WillDelayInterval
    Type: BaseDataVariableType
    DataType: Duration
```


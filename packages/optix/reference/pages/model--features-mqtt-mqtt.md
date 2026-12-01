# Nodes/MQTT/MQTT.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/MQTT/MQTT.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (MQTTCategoryFolder)
- Nodes: 117
- Most common types: BaseDataVariableType 62, PropertyType 24, NodePointer 6, BaseVariableType 3, DynamicLink 3, Alias 2, BaseObjectType 2, MQTTClient 2
- Part 1 of 2: the file continues in the next page.

```yaml
Name: MQTT
Type: MQTTCategoryFolder
Children:
- Name: Mosquitto_MQTTClient
  Type: MQTTClient
  Children:
  - Name: BrokerAddress
    Type: PropertyType
    DataType: String
    Value: "test.mosquitto.org"
  - Name: BrokerPort
    Type: PropertyType
    DataType: UInt16
    Value: 8883
  - Name: ClientId
    Type: PropertyType
    DataType: String
    Value: "FTOptix-1"
  - Name: Status
    Type: BaseDataVariableType
    DataType: StatusEnum
    ReferenceType: HasProperty
    AccessLevel: Read
  - Name: UserIdentityType
    Type: BaseDataVariableType
    DataType: UserIdentityTypeEnum
  - Name: SSLTLSEnabled
    Type: BaseDataVariableType
    DataType: Boolean
    Value: true
  - Name: ValidateBrokerCertificate
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Reference
    Target: ns=37;i=12
    Direction: Forward
  - Class: Reference
    Target: ns=37;i=44
    Direction: Forward
  - Name: MQTTSubscriber
    Type: MQTTSubscriber
    Children:
    - Name: Subscriptions
      Type: BaseObjectType
      Children:
      - Name: PlainTextSubscription1
        Type: SubscriptionPlainText
        ReferenceType: HasOrderedComponent
        Children:
        - Name: Variable
          Type: NodePointer
          DataType: NodeId
          Value: "/Objects/FeaturesDemo2/Model/Data/MQTT/IncomingMessage"
          Children:
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
            Value: "/Types/VariableTypes/BaseVariableType/BaseDataVariableType"
        - Name: Topic
          Type: BaseDataVariableType
          DataType: String
          Value: "/FTOptixFeaturesDemo2/Chat"
        - Name: QoS
          Type: BaseDataVariableType
          DataType: QoSLevelEnum
          Value: 1
    - Class: Reference
      Target: ns=37;i=47
      Direction: Forward
  - Name: MQTTPublisher
    Type: MQTTPublisher
    Children:
    - Name: SamplingMode
      Type: PropertyType
      DataType: ns=37;SamplingModeEnum
    - Name: Folder
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Model/Data/MQTT/Publisher"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
        Value: "/Types/ObjectTypes/BaseObjectType/FolderType"
      - Name: ItemKind
        Type: PropertyType
        DataType: NodeId
        Value: "/Objects/FeaturesDemo2/Model/Data/MQTT/MessagesHistory"
    - Name: Topic
      Type: BaseDataVariableType
      DataType: String
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../MQTTSubscriber/Subscriptions/PlainTextSubscription1/Topic"
        Children:
        - Name: Mode
          Type: BaseVariableType
          DataType: DynamicLinkMode
          Value: 2
    - Name: QoS
      Type: BaseDataVariableType
      DataType: QoSLevelEnum
      Children:
      - Name: DynamicLink
        Type: DynamicLink
        DataType: NodePath
        Value: "../../MQTTSubscriber/Subscriptions/PlainTextSubscription1/QoS"
        Children:
        - Name: Mode
          Type: BaseVariableType
          DataType: DynamicLinkMode
          Value: 2
    - Name: Retain
      Type: BaseDataVariableType
      DataType: Boolean
    - Name: PFEnabled
      Type: PropertyType
      DataType: Boolean
    - Name: PayloadUpdateTimestamp
      Type: BaseDataVariableType
      DataType: DateTime
      ReferenceType: HasProperty
      AccessLevel: Read
    - Name: Item
      Type: Alias
      DataType: NodeId
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
        Value: "/Objects/FeaturesDemo2/Model/Data/MQTT/MessagesHistory"
    - Name: DataSource
      Type: BaseDataVariableType
      DataType: DataSourceEnum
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
- Name: Optix_MQTTBroker
  Type: MQTTBroker
  Children:
  - Name: ListenerPort
    Type: BaseDataVariableType
    DataType: UInt16
    Value: 8883
  - Name: MaxConnections
    Type: BaseDataVariableType
    DataType: UInt32
    Value: 25
  - Name: MaxQoS
    Type: BaseDataVariableType
    DataType: MaxQoSEnum
    Value: 2
  - Name: MaxInflightMessages
    Type: BaseDataVariableType
    DataType: UInt32
    Value: 20
  - Name: MaxQueuedMessages
    Type: BaseDataVariableType
    DataType: UInt32
    Value: 1000
  - Name: MessageSizeLimit
    Type: BaseDataVariableType
    DataType: UInt32
  - Name: RetainAvailable
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: DataPersistence
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: PersistentClientExpiration
    Type: BaseDataVariableType
    DataType: String
  - Name: AutosaveOnChanges
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: AutosaveInterval
    Type: BaseDataVariableType
    DataType: UInt32
    Value: 20
  - Name: AnonymousAuthentication
    Type: BaseDataVariableType
    DataType: Boolean
    Value: true
  - Name: RequireClientCertificate
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: CACertificateFile
    Type: BaseDataVariableType
    DataType: ResourceUri
  - Name: CertificateFile
    Type: BaseDataVariableType
    DataType: ResourceUri
  - Name: CertificateKeyFile
    Type: BaseDataVariableType
    DataType: ResourceUri
  - Name: Running
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
- Name: Optix_MQTTClient
  Type: MQTTClient
  Children:
  - Name: BrokerAddress
    Type: PropertyType
    DataType: String
    Value: "localhost"
  - Name: BrokerPort
    Type: PropertyType
    DataType: UInt16
    Value: 8883
  - Name: ClientId
    Type: PropertyType
    DataType: String
    Value: "FTOptix-Variables"
  - Name: Status
    Type: BaseDataVariableType
    DataType: StatusEnum
    ReferenceType: HasProperty
    AccessLevel: Read
  - Name: UserIdentityType
    Type: BaseDataVariableType
    DataType: UserIdentityTypeEnum
  - Name: SSLTLSEnabled
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: ValidateBrokerCertificate
    Type: BaseDataVariableType
    DataType: Boolean
  - Class: Reference
    Target: ns=37;i=12
    Direction: Forward
  - Class: Reference
    Target: ns=37;i=44
    Direction: Forward
  - Name: MQTTPublisher
    Type: MQTTPublisher
    Children:
    - Name: SamplingMode
      Type: PropertyType
      DataType: ns=37;SamplingModeEnum
      Value: 1
    - Name: Folder
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Model/Data/MQTT/Publisher"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
        Value: "/Types/ObjectTypes/BaseObjectType/FolderType"
      - Name: ItemKind
        Type: PropertyType
        DataType: NodeId
        Value: "/Objects/FeaturesDemo2/Model/Data/MQTT/Publisher/Sin"
    - Name: Topic
      Type: BaseDataVariableType
      DataType: String
      Value: "/FTOptixFeaturesDemo2/Variables"
    - Name: QoS
      Type: BaseDataVariableType
      DataType: QoSLevelEnum
      Value: 1
    - Name: Retain
      Type: BaseDataVariableType
      DataType: Boolean
    - Name: PFEnabled
      Type: PropertyType
      DataType: Boolean
    - Name: PayloadUpdateTimestamp
      Type: BaseDataVariableType
      DataType: DateTime
      ReferenceType: HasProperty
      AccessLevel: Read
    - Name: Item
      Type: Alias
      DataType: NodeId
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
        Value: "/Objects/FeaturesDemo2/Model/Data/MQTT/Publisher/Sin"
    - Name: SamplingPeriod
      Type: PropertyType
      DataType: Duration
      Value: "0:00:00:00.3330000"
    - Name: DataSource
      Type: BaseDataVariableType
      DataType: DataSourceEnum
```


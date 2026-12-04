# Nodes/Retentivity/Retentivity.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Retentivity/Retentivity.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (RetentivityCategoryFolder)
- Nodes: 50
- Most common types: PropertyType 19, NodePointer 11, BaseDataVariableType 10, BaseObjectType 5, RetentivityStorage 5

```yaml
Name: Retentivity
Type: RetentivityCategoryFolder
Children:
- Name: SecurityRetentivityStorage
  Type: RetentivityStorage
  Children:
  - Name: Nodes
    Type: BaseObjectType
    Children:
    - Name: Node1
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Security"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
        Value: 2
  - Name: WriteDelay
    Type: BaseDataVariableType
    DataType: Duration
    ReferenceType: HasProperty
  - Name: DeltaObserverEnabled
    Type: BaseDataVariableType
    DataType: Boolean
    ReferenceType: HasProperty
    Value: true
- Name: Dictionary
  Type: RetentivityStorage
  Children:
  - Name: Nodes
    Type: BaseObjectType
    Children:
    - Name: Node1
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Translations/LocalizationDictionary"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
        Value: 2
  - Name: WriteDelay
    Type: BaseDataVariableType
    DataType: Duration
    ReferenceType: HasProperty
  - Name: DeltaObserverEnabled
    Type: BaseDataVariableType
    DataType: Boolean
    ReferenceType: HasProperty
    Value: true
- Name: ObjectsDragging1
  Type: RetentivityStorage
  Children:
  - Name: Nodes
    Type: BaseObjectType
    Children:
    - Name: Node1
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Model/MarginsForRetentivity/Card1LeftMargin"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
    - Name: Node2
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Model/MarginsForRetentivity/Card1ToptMargin"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
    - Name: Node3
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Retentivity/ObjectsDragging1/DeltaObserverEnabled"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
        Value: 2
  - Name: WriteDelay
    Type: BaseDataVariableType
    DataType: Duration
    ReferenceType: HasProperty
  - Name: DeltaObserverEnabled
    Type: BaseDataVariableType
    DataType: Boolean
    ReferenceType: HasProperty
    Value: true
- Name: ObjectsDragging2
  Type: RetentivityStorage
  Children:
  - Name: Nodes
    Type: BaseObjectType
    Children:
    - Name: Node1
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Model/MarginsForRetentivity/Card2LeftMargin"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
    - Name: Node2
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Model/MarginsForRetentivity/Card2TopMargin"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
    - Name: Node3
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Retentivity/ObjectsDragging2/DeltaObserverEnabled"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
        Value: 2
  - Name: WriteDelay
    Type: BaseDataVariableType
    DataType: Duration
    ReferenceType: HasProperty
  - Name: DeltaObserverEnabled
    Type: BaseDataVariableType
    DataType: Boolean
    ReferenceType: HasProperty
    Value: true
- Name: MqttStorage
  Type: RetentivityStorage
  Children:
  - Name: Nodes
    Type: BaseObjectType
    Children:
    - Name: Node1
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/MQTT/Mosquitto_MQTTClient/ClientId"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
        Value: 2
    - Name: Node2
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Model/Data/MQTT/IncomingMessage"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
        Value: 2
    - Name: Node3
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/FeaturesDemo2/Model/Data/MQTT/MessagesHistory"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
        Value: 2
  - Name: WriteDelay
    Type: BaseDataVariableType
    DataType: Duration
    ReferenceType: HasProperty
  - Name: DeltaObserverEnabled
    Type: BaseDataVariableType
    DataType: Boolean
    ReferenceType: HasProperty
    Value: true
```


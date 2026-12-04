# Nodes/Retentivity/Retentivity.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/Retentivity/Retentivity.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (RetentivityCategoryFolder)
- Nodes: 32
- Most common types: PropertyType 16, NodePointer 8, BaseDataVariableType 4, BaseObjectType 2, RetentivityStorage 2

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
      Value: "/Objects/SMT_Demo/Security"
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
- Name: MQTTRetentivityStorage
  Type: RetentivityStorage
  Children:
  - Name: Nodes
    Type: BaseObjectType
    Children:
    - Name: Node1
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/SMT_Demo/Model/BrokerSettings/Address"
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
      Value: "/Objects/SMT_Demo/Model/BrokerSettings/Port"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
        Value: 2
      - Name: Node1
        Type: NodePointer
        DataType: NodeId
        Value: "/Objects/SMT_Demo/Model/BrokerSettings/Address"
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
      Value: "/Objects/SMT_Demo/Model/BrokerSettings/EnablePublisher"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
        Value: 2
      - Name: Node1
        Type: NodePointer
        DataType: NodeId
        Value: "/Objects/SMT_Demo/Model/BrokerSettings/Address"
        Children:
        - Name: Kind
          Type: PropertyType
          DataType: NodeId
        - Name: NodeClass
          Type: PropertyType
          DataType: NodePointerNodeClass
          Value: 2
    - Name: Node4
      Type: NodePointer
      DataType: NodeId
      Value: "/Objects/SMT_Demo/Model/BrokerSettings/EnableSubscriber"
      Children:
      - Name: Kind
        Type: PropertyType
        DataType: NodeId
      - Name: NodeClass
        Type: PropertyType
        DataType: NodePointerNodeClass
        Value: 2
      - Name: Node1
        Type: NodePointer
        DataType: NodeId
        Value: "/Objects/SMT_Demo/Model/BrokerSettings/Address"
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
    Value: "0:00:00:01.0000000"
  - Name: DeltaObserverEnabled
    Type: BaseDataVariableType
    DataType: Boolean
    ReferenceType: HasProperty
    Value: true
```


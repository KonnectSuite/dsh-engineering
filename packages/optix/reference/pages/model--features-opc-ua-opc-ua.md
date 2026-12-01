# Nodes/OPC-UA/OPC-UA.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/OPC-UA/OPC-UA.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (OPCUACategoryFolder)
- Nodes: 17
- Most common types: PropertyType 7, BaseDataVariableType 3, BaseObjectType 3, NodePointer 2, NodesToPublishConfigurationEntry 1, OPCUAServer 1

```yaml
Name: 'OPC-UA'
Type: OPCUACategoryFolder
Children:
- Name: OPCUAServer
  Type: OPCUAServer
  Children:
  - Name: EndpointURL
    Type: PropertyType
    DataType: ResourceUri
    Value: "opc.tcp://0.0.0.0:59100"
  - Name: NodesToPublish
    Type: BaseObjectType
    Children:
    - Name: Configuration1
      Type: NodesToPublishConfigurationEntry
      Children:
      - Name: Nodes
        Type: BaseObjectType
        Children:
        - Name: Node1
          Type: NodePointer
          DataType: NodeId
          Value: "/Objects/FeaturesDemo2"
          Children:
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
          - Name: NodeClass
            Type: PropertyType
            DataType: NodePointerNodeClass
            Value: 2
      - Name: Users
        Type: BaseObjectType
        Children:
        - Name: User1
          Type: NodePointer
          DataType: NodeId
          Value: "/Objects/Users/Anonymous"
          Children:
          - Name: Kind
            Type: PropertyType
            DataType: NodeId
            Value: "/Types/ObjectTypes/BaseObjectType/UserType"
          - Name: NodeClass
            Type: PropertyType
            DataType: NodePointerNodeClass
      - Name: PublishDynamicConfiguration
        Type: BaseDataVariableType
        DataType: Boolean
        Value: true
  - Name: MinimumMessageSecurityMode
    Type: PropertyType
    DataType: MessageSecurityModeEnum
  - Name: MinimumSecurityPolicy
    Type: PropertyType
    DataType: SecurityPolicyEnum
  - Name: MaxNumberOfConnections
    Type: BaseDataVariableType
    DataType: UInt32
    Value: 3
  - Name: CertificateIsExpired
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
```


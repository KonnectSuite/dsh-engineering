# Nodes/OPC-UA/OPC-UA.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/OPC-UA/OPC-UA.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (OPCUACategoryFolder)
- Nodes: 7
- Most common types: PropertyType 3, BaseDataVariableType 2, BaseObjectType 1, OPCUAServer 1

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
    Value: "opc.tcp://localhost:59100"
  - Name: NodesToPublish
    Type: BaseObjectType
  - Name: MinimumMessageSecurityMode
    Type: PropertyType
    DataType: MessageSecurityModeEnum
  - Name: MinimumSecurityPolicy
    Type: PropertyType
    DataType: SecurityPolicyEnum
  - Name: MaxNumberOfConnections
    Type: BaseDataVariableType
    DataType: UInt32
    Value: 2
  - Name: UseNodePathInNodeIds
    Type: BaseDataVariableType
    DataType: Boolean
    Value: true
```


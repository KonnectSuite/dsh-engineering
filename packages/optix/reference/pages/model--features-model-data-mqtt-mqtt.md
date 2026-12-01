# Nodes/Model/Data/MQTT/MQTT.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/Data/MQTT/MQTT.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 4
- Most common types: BaseDataVariableType 2

```yaml
Name: MQTT
Type: FolderType
Children:
- Name: MessagesHistory
  Type: BaseDataVariableType
  DataType: String
  ValueRank: OneDimension
  ArrayDimensions: [15]
- Name: IncomingMessage
  Type: BaseDataVariableType
  DataType: String
- File: Publisher/Publisher.yaml
- File: Subscriber/Subscriber.yaml
```


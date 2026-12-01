# Nodes/System/System.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/System/System.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (SystemCategoryFolder)
- Nodes: 120
- Most common types: BaseDataVariableType 71, PropertyType 13, BaseObjectType 10, NodePointer 4, PropertyGroup 4, BaseVariableType 3, DynamicLink 3, EventHandler 1
- Part 1 of 2: the file continues in the next page.

```yaml
Name: System
Type: SystemCategoryFolder
Children:
- Name: System
  Type: System
  Children:
  - Name: NetworkInterfaces
    Type: BaseObjectType
  - Name: DateAndTime
    Type: PropertyGroup
    Children:
    - Name: SynchronizationMode
      Type: BaseDataVariableType
      DataType: TimeSynchronizationModeEnum
    - Name: RemoteNTPServer
      Type: BaseDataVariableType
      DataType: String
    - Name: DateTime
      Type: BaseDataVariableType
      DataType: DateTime
    - Name: TimeZone
      Type: BaseDataVariableType
      DataType: String
    - Name: LocalNTPServerInterfaces
      Type: BaseDataVariableType
      DataType: String
      ValueRank: OneDimension
      ArrayDimensions: [0]
  - Name: Device
    Type: PropertyGroup
    Children:
    - Name: CatalogNumber
      Type: BaseDataVariableType
      DataType: String
      AccessLevel: Read
    - Name: CPUFrequency
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: CPUTemperature
      Type: BaseDataVariableType
      DataType: Int32
      AccessLevel: Read
    - Name: CPUUtilization
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: EthernetNetworkCount
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: EthernetPortCount
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: FirmwareDate
      Type: BaseDataVariableType
      DataType: DateTime
      AccessLevel: Read
    - Name: FirmwareVersion
      Type: BaseDataVariableType
      DataType: String
      AccessLevel: Read
    - Name: HardwareProductCode
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: HardwareProductType
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: HardwareVersion
      Type: BaseDataVariableType
      DataType: String
      AccessLevel: Read
    - Name: HardwareSeries
      Type: BaseDataVariableType
      DataType: String
      AccessLevel: Read
    - Name: Hostname
      Type: BaseDataVariableType
      DataType: String
    - Name: LastApplicationUpdateTime
      Type: BaseDataVariableType
      DataType: DateTime
      AccessLevel: Read
    - Name: LastBootupTime
      Type: BaseDataVariableType
      DataType: DateTime
      AccessLevel: Read
    - Name: OSVersion
      Type: BaseDataVariableType
      DataType: String
      AccessLevel: Read
    - Name: ProductName
      Type: BaseDataVariableType
      DataType: String
      AccessLevel: Read
    - Name: ProtectionModeEnabled
      Type: BaseDataVariableType
      DataType: Boolean
    - Name: SystemManagerVersion
      Type: BaseDataVariableType
      DataType: String
      AccessLevel: Read
    - Name: TotalOnTime
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: FreeMemory
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: TotalMemory
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: UsedMemory
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: FreeStorage
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: TotalStorage
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: UsedStorage
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
  - Name: Display
    Type: PropertyGroup
    Children:
    - Name: Brightness
      Type: BaseDataVariableType
      DataType: UInt32
      Value: 10
    - Name: HorizontalResolution
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: VerticalResolution
      Type: BaseDataVariableType
      DataType: UInt32
      AccessLevel: Read
    - Name: Scale
      Type: BaseDataVariableType
      DataType: UInt32
      Value: 100
    - Name: Orientation
      Type: BaseDataVariableType
      DataType: DisplayOrientationEnum
  - Name: Application
    Type: PropertyGroup
    Children:
    - Name: FastBlink
      Type: BaseDataVariableType
      DataType: Boolean
      AccessLevel: Read
    - Name: MediumBlink
      Type: BaseDataVariableType
      DataType: Boolean
      AccessLevel: Read
    - Name: SlowBlink
      Type: BaseDataVariableType
      DataType: Boolean
      AccessLevel: Read
  - Class: Reference
    Target: ns=35;i=17
    Direction: Forward
  - Name: RebootRequired
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Class: Reference
    Target: ns=35;i=100
    Direction: Forward
- Name: FTRemoteAccess
  Type: FTRemoteAccess
  Children:
  - Name: RuntimeVersion
    Type: BaseDataVariableType
    DataType: String
    AccessLevel: Read
  - Name: ServerConnection
    Type: BaseDataVariableType
    DataType: ServerConnectionEnum
    AccessLevel: Read
  - Name: RegisteredToDomain
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Name: AssistanceRequestMode
    Type: BaseDataVariableType
    DataType: AssistanceRequestModeEnum
    AccessLevel: Read
  - Name: AssistanceRequested
    Type: BaseDataVariableType
    DataType: Boolean
    AccessLevel: Read
  - Name: RemoteConnectionCount
    Type: BaseDataVariableType
    DataType: UInt32
    AccessLevel: Read
  - Name: AnonymousId
    Type: BaseDataVariableType
    DataType: String
    AccessLevel: Read
  - Name: AnonymousPassword
    Type: BaseDataVariableType
    DataType: String
    AccessLevel: Read
  - Class: Reference
    Target: ns=35;i=71
    Direction: Forward
  - Class: Reference
    Target: ns=35;i=73
    Direction: Forward
  - Class: Reference
    Target: ns=35;i=75
    Direction: Forward
  - Class: Reference
    Target: ns=35;i=78
    Direction: Forward
  - Class: Reference
    Target: ns=35;i=99
    Direction: Forward
  - Class: Reference
    Target: ns=35;i=90
    Direction: Forward
  - Name: RemoteConnectionRequestEventHandler
    Type: EventHandler
    Children:
    - Name: ListenEventType
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/EventTypes/BaseEventType/RemoteConnectionRequestEvent"
    - Name: MethodsToCall
      Type: BaseObjectType
      Children:
      - Name: MethodContainerFTRemoteAccessWidgetUsername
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
            Value: "/Objects/FeaturesDemo2/System/FTRemoteAccess/FTRemoteAccessWidgetUsername"
          - Name: Value
            Type: BaseDataVariableType
            DataType: String
            Children:
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "/Objects/FeaturesDemo2/System/FTRemoteAccess/RemoteConnectionRequestEventHandler/EventArguments/Username"
              Children:
              - Name: Mode
                Type: BaseVariableType
                DataType: DynamicLinkMode
                Value: 2
          - Name: ArrayIndex
            Type: BaseDataVariableType
            DataType: UInt32
            ValueRank: ScalarOrOneDimension
      - Name: MethodContainerFTRemoteAccessWidgetIPAddress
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
            Value: "/Objects/FeaturesDemo2/System/FTRemoteAccess/FTRemoteAccessWidgetIPAddress"
          - Name: Value
            Type: BaseDataVariableType
            DataType: String
            Children:
            - Name: DynamicLink
              Type: DynamicLink
              DataType: NodePath
              Value: "/Objects/FeaturesDemo2/System/FTRemoteAccess/RemoteConnectionRequestEventHandler/EventArguments/IpAddress"
              Children:
              - Name: Mode
                Type: BaseVariableType
                DataType: DynamicLinkMode
                Value: 2
          - Name: ArrayIndex
            Type: BaseDataVariableType
```


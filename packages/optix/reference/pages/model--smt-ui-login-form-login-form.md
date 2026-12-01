# Nodes/UI/LoginForm/LoginForm.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/UI/LoginForm/LoginForm.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (FolderType)
- Nodes: 18
- Most common types: BaseDataVariableType 4, NodePointer 3, PropertyType 3, BaseVariableType 2, DynamicLink 2, ConditionalConverter 1, PanelLoader 1

```yaml
Name: LoginForm
Type: FolderType
Children:
- Name: LoginForm
  Supertype: PanelLoader
  ReferenceType: HasComponent
  Children:
  - Name: Panel
    Type: NodePointer
    DataType: NodeId
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/BaseUIObject/Item/Container"
    - Name: ConditionalConverter1
      Type: ConditionalConverter
      Children:
      - Name: Condition
        Type: BaseDataVariableType
        DataType: Boolean
        ReferenceType: HasSource
        Children:
        - Name: DynamicLink
          Type: DynamicLink
          DataType: NodePath
          Value: "{Session}/LoggedIn"
      - Name: TrueValue
        Type: BaseDataVariableType
        DataType: NodeId
        ReferenceType: HasParameter
        ModellingRule: Optional
        Value: "/Objects/SMT_Demo/UI/LoginForm/LoginFormComponents/Logout"
      - Name: FalseValue
        Type: BaseDataVariableType
        DataType: NodeId
        ReferenceType: HasParameter
        ModellingRule: Optional
        Value: "/Objects/SMT_Demo/UI/LoginForm/LoginFormComponents/Login"
  - Name: CurrentPanel
    Type: NodePointer
    DataType: NodeId
    AccessLevel: Read
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/BaseUIObject/Item"
  - Class: Reference
    Target: ns=5;i=478
    Direction: Forward
  - Name: Width
    Type: BaseVariableType
    DataType: Size
    ModellingRule: Optional
    Value: 200.0
  - Name: Height
    Type: BaseVariableType
    DataType: Size
    ModellingRule: Optional
    Value: 200.0
  - Name: Users
    Type: NodePointer
    DataType: NodeId
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/FolderType"
  - Name: PanelAliasNode
    Type: BaseDataVariableType
    DataType: NodeId
    ValueRank: ScalarOrOneDimension
    Children:
    - Name: DynamicLink
      Type: DynamicLink
      DataType: NodePath
      Value: "../Users@NodeId"
- File: LoginFormComponents/LoginFormComponents.yaml
```


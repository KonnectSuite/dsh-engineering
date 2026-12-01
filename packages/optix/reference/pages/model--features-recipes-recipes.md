# Nodes/Recipes/Recipes.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Recipes/Recipes.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (RecipesCategoryFolder)
- Nodes: 26
- Most common types: BaseDataVariableType 7, BaseObjectType 2, NodePointer 2, PropertyType 2, RecipeSchema 1

```yaml
Name: Recipes
Type: RecipesCategoryFolder
Children:
- Name: RecipeSchema
  Type: RecipeSchema
  Children:
  - Name: Root
    Type: BaseObjectType
    Children:
    - Name: Component1
      Type: BaseDataVariableType
      DataType: Int32
    - Name: Component2
      Type: BaseDataVariableType
      DataType: Boolean
    - Name: Component3
      Type: BaseDataVariableType
      DataType: Int32
      ValueRank: OneDimension
      ArrayDimensions: [3]
  - Class: Reference
    Target: ns=29;i=27
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=33
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=31
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=44
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=35
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=37
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=76
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=53
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=62
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=55
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=58
    Direction: Forward
  - Class: Reference
    Target: ns=29;i=60
    Direction: Forward
  - Name: Store
    Type: NodePointer
    DataType: NodeId
    Value: "/Objects/FeaturesDemo2/DataStores/EmbeddedDatabase"
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
      Value: "/Types/ObjectTypes/BaseObjectType/Store"
  - Name: TableName
    Type: BaseDataVariableType
    DataType: String
    Value: "Recipes"
  - Name: TargetNode
    Type: NodePointer
    DataType: NodeId
    Value: "/Objects/FeaturesDemo2/Model/Data/Recipes"
    Children:
    - Name: Kind
      Type: PropertyType
      DataType: NodeId
  - Name: EditModel
    Type: BaseObjectType
    Children:
    - Name: Component1
      Type: BaseDataVariableType
      DataType: Int32
    - Name: Component2
      Type: BaseDataVariableType
      DataType: Boolean
    - Name: Component3
      Type: BaseDataVariableType
      DataType: Int32
      ValueRank: OneDimension
      ArrayDimensions: [3]
```


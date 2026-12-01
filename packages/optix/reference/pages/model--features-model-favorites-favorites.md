# Nodes/Model/Favorites/Favorites.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Model/Favorites/Favorites.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (FolderType)
- Nodes: 7
- Most common types: BaseDataVariableType 6, BaseObjectType 1

```yaml
Name: Favorites
Type: FolderType
Children:
- Name: FavoriteTab
  Supertype: BaseObjectType
  Children:
  - Name: Tile_Title
    Type: BaseDataVariableType
    DataType: String
  - Name: Tile_Subtitle
    Type: BaseDataVariableType
    DataType: String
  - Name: Tile_Icon
    Type: BaseDataVariableType
    DataType: ResourceUri
  - Name: Tile_Open_Panel
    Type: BaseDataVariableType
    DataType: NodeId
  - Name: Tile_Favorite
    Type: BaseDataVariableType
    DataType: Boolean
  - Name: Tile_Description
    Type: BaseDataVariableType
    DataType: String
```


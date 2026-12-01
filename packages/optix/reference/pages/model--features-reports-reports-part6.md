# Nodes/Reports/Reports.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Reports/Reports.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (ReportsCategoryFolder)
- Nodes: 706
- Most common types: BaseDataVariableType 405, EUInformationType 65, BaseVariableType 50, BaseObjectType 40, DynamicLink 19, PropertyType 13, ButtonStyle 12, ReportLabel 11
- Part 6 of 9: the file continues in the next page.

```yaml
          Type: BaseDataVariableType
          DataType: LocalizedText
          Children:
          - Name: DynamicLink
            Type: DynamicLink
            DataType: NodePath
            Value: "../../../DataloggerDatagrid/Query"
        - Name: TextHorizontalAlignment
          Type: BaseVariableType
          DataType: TextHorizontalAlignment
          Value: 1
        - Name: BottomMargin
          Type: BaseDataVariableType
          DataType: Size
          Value: 5.0
          Children:
          - Name: EngineeringUnits
            Type: EUInformationType
            DataType: EUInformation
            Children:
            - Name: UnitId
              Type: BaseDataVariableType
              DataType: Int32
              AccessLevel: Read
              Value: 5066068
            - Name: DisplayName
              Type: BaseDataVariableType
              DataType: LocalizedText
            - Name: Description
              Type: BaseDataVariableType
              DataType: LocalizedText
    - Name: DataloggerDatagrid
      Type: DataGridSection
      Children:
      - Class: Reference
        Target: ns=3;i=504
        Direction: Forward
      - Name: Columns
        Type: BaseObjectType
        Children:
        - Name: LocalTimestamp
          Type: ReportDataGridColumn
          Children:
          - Name: Width
            Type: BaseDataVariableType
            DataType: Size
            Value: -1.0
            Children:
            - Name: EngineeringUnits
              Type: EUInformationType
              DataType: EUInformation
              Children:
              - Name: UnitId
                Type: BaseDataVariableType
                DataType: Int32
                AccessLevel: Read
                Value: 5066068
              - Name: DisplayName
                Type: BaseDataVariableType
                DataType: LocalizedText
              - Name: Description
                Type: BaseDataVariableType
                DataType: LocalizedText
          - Name: Title
            Type: BaseDataVariableType
            DataType: LocalizedText
            Value: {"NamespaceIndex":8,"TextId":"LocalTimestamp"}
          - Name: HeaderAlignment
            Type: BaseDataVariableType
            DataType: TextHorizontalAlignment
          - Name: ContentAlignment
            Type: BaseVariableType
            DataType: HorizontalAlignment
          - Name: OrderBy
            Type: BaseDataVariableType
            DataType: NodePath
            Value: "{Item}/LocalTimestamp"
          - Name: DataItemTemplate
            Type: ReportDataGridLabelItemTemplate
            Children:
            - Name: Text
              Type: BaseDataVariableType
              DataType: LocalizedText
              Children:
              - Name: DynamicLink
                Type: DynamicLink
                DataType: NodePath
                Value: "{Item}/LocalTimestamp"
          - Name: Visible
            Type: BaseDataVariableType
            DataType: Boolean
            Value: true
        - Name: Variable1
          Type: ReportDataGridColumn
          Children:
          - Name: Width
            Type: BaseDataVariableType
            DataType: Size
            Value: -1.0
            Children:
            - Name: EngineeringUnits
              Type: EUInformationType
              DataType: EUInformation
              Children:
              - Name: UnitId
                Type: BaseDataVariableType
                DataType: Int32
                AccessLevel: Read
                Value: 5066068
              - Name: DisplayName
                Type: BaseDataVariableType
                DataType: LocalizedText
              - Name: Description
                Type: BaseDataVariableType
                DataType: LocalizedText
          - Name: Title
            Type: BaseDataVariableType
            DataType: LocalizedText
            Value: {"NamespaceIndex":8,"TextId":"Variable1"}
          - Name: HeaderAlignment
            Type: BaseDataVariableType
            DataType: TextHorizontalAlignment
          - Name: ContentAlignment
            Type: BaseVariableType
            DataType: HorizontalAlignment
          - Name: OrderBy
            Type: BaseDataVariableType
            DataType: NodePath
            Value: "{Item}/dataloggerVariable1"
          - Name: DataItemTemplate
            Type: ReportDataGridLabelItemTemplate
            Children:
            - Name: Text
              Type: BaseDataVariableType
              DataType: LocalizedText
              Children:
              - Name: DynamicLink
                Type: DynamicLink
                DataType: NodePath
                Value: "{Item}/dataloggerVariable1"
          - Name: Visible
            Type: BaseDataVariableType
            DataType: Boolean
            Value: true
        - Name: Variable2
          Type: ReportDataGridColumn
          Children:
          - Name: Width
            Type: BaseDataVariableType
            DataType: Size
            Value: -1.0
            Children:
            - Name: EngineeringUnits
              Type: EUInformationType
              DataType: EUInformation
              Children:
              - Name: UnitId
                Type: BaseDataVariableType
                DataType: Int32
                AccessLevel: Read
                Value: 5066068
              - Name: DisplayName
                Type: BaseDataVariableType
                DataType: LocalizedText
              - Name: Description
                Type: BaseDataVariableType
                DataType: LocalizedText
          - Name: Title
            Type: BaseDataVariableType
            DataType: LocalizedText
            Value: {"NamespaceIndex":8,"TextId":"Variable2"}
          - Name: HeaderAlignment
            Type: BaseDataVariableType
            DataType: TextHorizontalAlignment
          - Name: ContentAlignment
            Type: BaseVariableType
            DataType: HorizontalAlignment
          - Name: OrderBy
            Type: BaseDataVariableType
            DataType: NodePath
            Value: "{Item}/dataloggerVariable2"
          - Name: DataItemTemplate
            Type: ReportDataGridLabelItemTemplate
            Children:
            - Name: Text
              Type: BaseDataVariableType
              DataType: LocalizedText
              Children:
              - Name: DynamicLink
                Type: DynamicLink
                DataType: NodePath
                Value: "{Item}/dataloggerVariable2"
          - Name: Visible
            Type: BaseDataVariableType
            DataType: Boolean
            Value: true
        - Name: Variable3
          Type: ReportDataGridColumn
          Children:
          - Name: Width
            Type: BaseDataVariableType
            DataType: Size
            Value: -1.0
            Children:
            - Name: EngineeringUnits
              Type: EUInformationType
              DataType: EUInformation
              Children:
              - Name: UnitId
                Type: BaseDataVariableType
                DataType: Int32
                AccessLevel: Read
                Value: 5066068
              - Name: DisplayName
                Type: BaseDataVariableType
                DataType: LocalizedText
              - Name: Description
                Type: BaseDataVariableType
                DataType: LocalizedText
          - Name: Title
            Type: BaseDataVariableType
            DataType: LocalizedText
            Value: {"NamespaceIndex":8,"TextId":"Variable3"}
          - Name: HeaderAlignment
            Type: BaseDataVariableType
            DataType: TextHorizontalAlignment
          - Name: ContentAlignment
            Type: BaseVariableType
            DataType: HorizontalAlignment
          - Name: OrderBy
            Type: BaseDataVariableType
            DataType: NodePath
            Value: "{Item}/dataloggerVariable3"
          - Name: DataItemTemplate
            Type: ReportDataGridLabelItemTemplate
            Children:
            - Name: Text
              Type: BaseDataVariableType
              DataType: LocalizedText
              Children:
              - Name: DynamicLink
                Type: DynamicLink
                DataType: NodePath
                Value: "{Item}/dataloggerVariable3"
          - Name: Visible
            Type: BaseDataVariableType
            DataType: Boolean
            Value: true
      - Name: SelectedItem
        Type: NodePointer
        DataType: NodeId
        AccessLevel: Read
        Children:
        - Name: Kind
          Type: PropertyType
          DataType: NodeId
      - Name: Model
        Type: NodePointer
        DataType: NodeId
        Value: "/Objects/FeaturesDemo2/DataStores/EmbeddedDatabase"
        Children:
        - Name: ItemKind
          Type: PropertyType
          DataType: NodeId
        - Name: Kind
          Type: PropertyType
          DataType: NodeId
      - Name: Query
```


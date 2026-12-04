# Nodes/Security/Users/Users.yaml (subsystem)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `Nodes/Security/Users/Users.yaml`
- Archive sha256 `b77694d76a629ed0...`


- Root: `(file)` (UsersCategoryFolder)
- Nodes: 13
- Most common types: BaseVariableType 7, HasGroup 3, UserType 3

```yaml
Name: Users
Type: UsersCategoryFolder
Children:
- Name: User1
  Type: UserType
  Children:
  - Name: LocaleId
    Type: BaseVariableType
    DataType: LocaleId
    ReferenceType: HasProperty
    Value: "en-US"
  - Name: Language
    Type: BaseVariableType
    DataType: LocaleId
    ReferenceType: HasProperty
    Value: "en-US"
  - Name: MeasurementSystem
    Type: BaseVariableType
    DataType: MeasurementSystem
    ReferenceType: HasProperty
    Value: 2
  - Class: Reference
    Type: HasGroup
    Target: g=5ce9aedbc7399f84f7c65e6ac6fe2925
- Name: User2
  Type: UserType
  Children:
  - Name: LocaleId
    Type: BaseVariableType
    DataType: LocaleId
    ReferenceType: HasProperty
    Value: "it-IT"
  - Name: MeasurementSystem
    Type: BaseVariableType
    DataType: MeasurementSystem
    ReferenceType: HasProperty
    Value: 1
  - Class: Reference
    Type: HasGroup
    Target: g=97307deb5a49c20130b48aa83ff22737
- Name: User3
  Type: UserType
  Children:
  - Name: LocaleId
    Type: BaseVariableType
    DataType: LocaleId
    ReferenceType: HasProperty
    Value: "zh-CN"
  - Name: MeasurementSystem
    Type: BaseVariableType
    DataType: MeasurementSystem
    ReferenceType: HasProperty
    Value: 3
  - Class: Reference
    Type: HasGroup
    Target: g=089d20a7e18048e663c48aa3407555a0
```


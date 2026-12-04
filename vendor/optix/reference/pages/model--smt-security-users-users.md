# Nodes/Security/Users/Users.yaml (subsystem)

- Demo: `SMT_Demo` (FactoryTalk-Optix/SMT_Demo@main, MIT)
- Source: `Nodes/Security/Users/Users.yaml`
- Archive sha256 `465bcd090e0a1ba1...`


- Root: `(file)` (UsersCategoryFolder)
- Nodes: 6
- Most common types: HasGroup 3, UserType 2, BaseVariableType 1

```yaml
Name: Users
Type: UsersCategoryFolder
Children:
- Name: John Doe
  Type: UserType
  Children:
  - Name: LocaleId
    Type: BaseVariableType
    DataType: LocaleId
    ReferenceType: HasProperty
    Value: "en-US"
  - Class: Reference
    Type: HasGroup
    Target: g=01de93685200e61065bfd639bf96f272
  - Class: Reference
    Type: HasGroup
    Target: g=15c7458fb4568edc6ae458475e4811d0
- Name: Mario Rossi
  Type: UserType
  Children:
  - Class: Reference
    Type: HasGroup
    Target: g=15c7458fb4568edc6ae458475e4811d0
```


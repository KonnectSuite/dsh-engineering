# ResetDefaultStyle (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/ResetDefaultStyle.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `ResetDefaultStyle : BaseNetLogic`
- Export methods: none
- Lifecycle overrides: `Start`, `Stop`

```csharp
#region Using directives
using FTOptix.HMIProject;
using FTOptix.NativeUI;
using FTOptix.NetLogic;
using FTOptix.UI;
using UAManagedCore;
using FTOptix.MQTTClient;
using FTOptix.MQTTBroker;
#endregion

public class ResetDefaultStyle : BaseNetLogic
{
    public override void Start()
    {
        // Insert code to be executed when the user-defined logic is started
        styleSheetVariable = InformationModel.GetVariable(LogicObject.GetVariable("CurrentStylesheet").Value);
        startingStylesheet = styleSheetVariable.Value;
    }

    public override void Stop()
    {
        // Insert code to be executed when the user-defined logic is stopped
        styleSheetVariable.Value = startingStylesheet;
    }

    NodeId startingStylesheet;
    IUAVariable styleSheetVariable;
}
```


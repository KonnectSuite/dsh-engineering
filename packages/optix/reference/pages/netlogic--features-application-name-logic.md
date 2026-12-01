# ApplicationNameLogic (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/ApplicationNameLogic.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `ApplicationNameLogic : BaseNetLogic`
- Export methods: none
- Lifecycle overrides: `Start`, `Stop`

```csharp
#region Using directives
using FTOptix.HMIProject;
using FTOptix.NetLogic;
using FTOptix.UI;
using FTOptix.MQTTClient;
using FTOptix.MQTTBroker;
#endregion

public class ApplicationNameLogic : BaseNetLogic
{
    public override void Start()
    {
        var label = Owner as Label;
        label.Text = Project.Current.BrowseName;
    }

    public override void Stop()
    {
        // Method intentionally left empty.
    }
}
```


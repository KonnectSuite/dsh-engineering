# ExportCsvFileDates (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/ExportCsvFileDates.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `ExportCsvFileDates : BaseNetLogic`
- Export methods: none
- Lifecycle overrides: `Start`, `Stop`

```csharp
#region Using directives
using System;
using FTOptix.HMIProject;
using FTOptix.NetLogic;
using UAManagedCore;
using FTOptix.MQTTClient;
using FTOptix.MQTTBroker;
#endregion

public class ExportCsvFileDates : BaseNetLogic
{
    public override void Start()
    {
        // Insert code to be executed when the user-defined logic is started
        Project.Current.GetVariable("NetLogic/DataLoggerExporter/From").Value = DateTime.Now.AddDays(-1);
        Project.Current.GetVariable("NetLogic/DataLoggerExporter/To").Value = DateTime.Now;
    }

    public override void Stop()
    {
        // Insert code to be executed when the user-defined logic is stopped
    }
}
```


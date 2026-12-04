# MyValveTypeBehavior (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/MyValveTypeBehavior.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `MyValveTypeBehavior : BaseNetBehavior`
- Export methods: `CloseValve`, `OpenValve`
- Lifecycle overrides: `Start`, `Stop`

```csharp
#region Using directives
using System;
using UAManagedCore;
using OpcUa = UAManagedCore.OpcUa;
using FTOptix.UI;
using FTOptix.HMIProject;
using FTOptix.WebUI;
using FTOptix.NetLogic;
using FTOptix.NativeUI;
using FTOptix.CoreBase;
using FTOptix.Alarm;
using FTOptix.Recipe;
using FTOptix.DataLogger;
using FTOptix.EventLogger;
using FTOptix.SQLiteStore;
using FTOptix.Store;
using FTOptix.Report;
using FTOptix.OPCUAServer;
using FTOptix.System;
using FTOptix.Retentivity;
using FTOptix.MQTTClient;
using FTOptix.MQTTBroker;
using FTOptix.UI;
using FTOptix.Core;
#endregion

[CustomBehavior]
public class MyValveTypeBehavior : BaseNetBehavior
{
    public override void Start()
    {
        // Insert code to be executed when the user-defined behavior is started
    }

    public override void Stop()
    {
        // Insert code to be executed when the user-defined behavior is stopped
    }

    [ExportMethod]
    public void OpenValve()
    {
        Node.Status = true;
    }

    [ExportMethod]
    public void CloseValve()
    {
        Node.Status = false;
    }

    #region Auto-generated code, do not edit!
    protected new MyValveType Node => (MyValveType)base.Node;
#endregion
}
```


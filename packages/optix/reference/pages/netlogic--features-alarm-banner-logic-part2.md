# AlarmBannerLogic (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/AlarmBannerLogic.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `AlarmBannerLogic : BaseNetLogic`
- Export methods: `NextAlarm`, `PreviousAlarm`
- Lifecycle overrides: `Start`, `Stop`
- Part 2 of 2: the class continues in the next page.

```csharp
    private void DisplayNextAlarm()
    {
        if (skipFirstCallBack)
        {
            skipFirstCallBack = false;
            return;
        }

        int nextIndex = currentIndex + 1 >= retaiendAlarms.Count ? 0 : currentIndex + 1;
        SetCurrentIndex(nextIndex);
        UpdateCurrentDisplayedAlarm();
    }

    private void SetCurrentIndex(int index) => currentIndex = index;

    private void UpdateCurrentDisplayedAlarm()
    {
        if (retaiendAlarms.Count == 0)
        {
            currentDisplayedAlarm.Value = NodeId.Empty;
            currentDisplayedAlarmIndex.Value = 0;
            return;
        }

        currentDisplayedAlarmIndex.Value = currentIndex;
        currentDisplayedAlarm.Value = retaiendAlarms[currentIndex];
    }

    private void UpdateRetainedAlarmsCount() => retainedAlarmsCount.Value = retaiendAlarms.Count;

    private void InitializeRetainedAlarmList(IUANode localizedAlarmsContainer)
    {
        foreach (var localizedAlarm in localizedAlarmsContainer.Children)
            retaiendAlarms.Add(localizedAlarm.NodeId);
    }

    private PeriodicTask rotationTask;
    private readonly IUAVariable currentDisplayedAlarm;
    private readonly IUAVariable currentDisplayedAlarmIndex;
    private readonly IUAVariable rotationTime;
    private readonly IUAVariable retainedAlarmsCount;
    private readonly IUANode logicNode;
    private bool skipFirstCallBack = false;
    private int currentIndex = 0;
    private readonly List<NodeId> retaiendAlarms;
    private readonly object retainedAlarmsLock;

    #region IDisposable Support
    private bool disposedValue = false;

    protected virtual void Dispose(bool disposing)
    {
        if (disposedValue)
            return;

        if (disposing)
        {
            Reset();
            rotationTask.Dispose();
        }

        disposedValue = true;
    }

    public void Dispose() => Dispose(true);
    #endregion
}
```


# FolderBarLogic (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/FolderBarLogic.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `FolderBarLogic : BaseNetLogic`
- Export methods: none
- Lifecycle overrides: `Start`, `Stop`
- Part 2 of 2: the class continues in the next page.

```csharp
                AddLocation(driveName,
                    ResourceUri.FromAbsoluteFilePath(driveName),
                    $"WindowsDrive_{driveName}",
                    driveName);
            }
        }
    }

    private void UpdateSystemDrives()
    {
        if (!accessFullFilesystemVariable.Value)
            return;

        // If a disk (external hard drive or network drive) is removed, it is not retrieved by DriveInfo.GetDrives()
        var initialConnectedSystemDrives = currentlyConnectedSystemDrives;
        InitializeSystemDrives();

        if (initialConnectedSystemDrives.Count == currentlyConnectedSystemDrives.Count)
            return;

        if (initialConnectedSystemDrives.Count < currentlyConnectedSystemDrives.Count)
        {
            var connectedDrives = currentlyConnectedSystemDrives.Except(initialConnectedSystemDrives).ToList();
            foreach (string drive in connectedDrives)
                Log.Info("FolderBarLogic", $"Drive {drive} has been connected");
        }

        // Check if a system drive in locations is no longer attached
        if (initialConnectedSystemDrives.Count > currentlyConnectedSystemDrives.Count)
        {
            var disconnectedDrives = initialConnectedSystemDrives.Except(currentlyConnectedSystemDrives).ToList();
            foreach (string drive in disconnectedDrives)
            {
                var driveNode = locationsObject.Find(drive);
                if (driveNode != null)
                {
                    Log.Info("FolderBarLogic", $"Drive {drive} has been disconnected");
                    locationsObject.Remove(driveNode);

                    // Fallback to %PROJECTDIR% is currently selected drive is disconnected
                    var selectedComboBoxValue = new ResourceUri((string)locationsComboBox.SelectedValue);
                    string currentlySelectedDriveRoot = PlatformConfigurationHelper.GetWindowsDrivePathRoot(selectedComboBoxValue);
                    if (currentlySelectedDriveRoot == drive)
                        locationsComboBox.SelectedValue = resourceUriHelper.GetDefaultResourceUriAsString();
                }
            }
        }
    }

    private void InitializeLinuxRootFolder()
    {
        // Non supported platforms was already filtered out
        // Only Debian is supported
        string linuxRootBrowseName = PlatformConfigurationHelper.GetGenericLinuxBaseBrowseNameFolder();
        string linuxRootResourceUri = ResourceUri.FromAbsoluteFilePath(PlatformConfigurationHelper.GetGenericLinuxBaseFolderPath());
        AddLocation(linuxRootBrowseName,
            linuxRootResourceUri,
            "LinuxRoot",
            linuxRootBrowseName);
    }

    private void InitializeUsbDevices()
    {
        uint connectedUsbDevices = 0;
        for (uint i = 1; i <= maxConnectedUsbDevices; ++i)
        {
            string usbLocationBrowseName = $"USB{i}";
            var usbResourceUri = new ResourceUri($"%{usbLocationBrowseName}%");
            var usbDeviceNode = locationsObject.GetVariable(usbLocationBrowseName);
            if (!resourceUriHelper.IsResourceUriValid(usbResourceUri))
            {
                // USB<i> location is invalid but it exists
                if (usbDeviceNode != null)
                    locationsObject.Remove(usbDeviceNode);

                break;
            }

            connectedUsbDevices++;

            // USB<i> location is valid and it already exists
            if (usbDeviceNode != null)
                continue;

            string usbName;
            if (Environment.OSVersion.Platform != PlatformID.Unix)
                usbName = $"USB {i} ({Path.GetPathRoot(usbResourceUri.Uri)})";
            else
                usbName = $"USB {i}";

            AddLocation($"USB{i}",
                usbResourceUri,
                "ComboBoxFileSelectorUSBDisplayName",
                usbName);
        }

        currentlyConnectedUsbDevices = connectedUsbDevices;
    }

    private void UpdateUsbDevices()
    {
        uint initialConnectedUsbDevices = currentlyConnectedUsbDevices;
        InitializeUsbDevices();

        if (currentlyConnectedUsbDevices == initialConnectedUsbDevices)
            return;

        bool usbConnected = currentlyConnectedUsbDevices > initialConnectedUsbDevices;
        string usbStatus = usbConnected ? "connected" : "disconnected";
        Log.Info("FolderBarLogic", $"USB mass storage device has been {usbStatus}");

        var selectedComboBoxValue = new ResourceUri((string)locationsComboBox.SelectedValue);
        if (selectedComboBoxValue.UriType != UriType.USBRelative)
            return;

        // If a USB stick device is currently selected and USB devices changes it is now invalid.
        // 1. Disconnection of a USB
        // E.g. USB1 and USB2 are detected at start. Then USB1 is disconnected. USB2 is promoted by QStudio as USB1:
        // if we are browsing USB1 the current view and path values are outdated (because USB1 is a different device now);
        // if we are browsing USB2 the current view and path values are outdated (because USB2 does not exist anymore)
        // 2. Connection of a USB
        // E.g. USB1 is connected at start. USB2 is connected later. It is not guaranteed that the enumeration preserves the order.
        // It depends on the physical port: if USB2 physical port is enumerated before USB1 physical port, then values are invalid.
        // We must fallback to %PROJECTDIR%
        locationsComboBox.SelectedValue = resourceUriHelper.GetDefaultResourceUriAsString();
    }

    private void AddLocation(string locationVariableBrowseName,
        string locationVariableValue,
        string locationVariableDisplayName,
        string locationVariableDisplayNameValue)
    {
        var locationVariable = InformationModel.MakeVariable(locationVariableBrowseName, FTOptix.Core.DataTypes.ResourceUri);
        locationVariable.Value = locationVariableValue;

        string localeIds = Session.User.LocaleId;
        if (string.IsNullOrEmpty(localeIds))
            Log.Error("FolderBarLogic", "No locales found for the current user");

        //foreach (var localeId in localeIds)
        locationVariable.DisplayName = new LocalizedText(locationVariableDisplayName, locationVariableDisplayNameValue, localeIds);

        locationsObject.Add(locationVariable);
    }

    private void InitializeComboBoxAndTextBox(ResourceUri startFolderPathResourceUri)
    {
        locationsComboBox.SelectedValue = resourceUriHelper.GetBaseLocationPathFromLocationsObject(startFolderPathResourceUri);
        SetTextBoxValue(resourceUriHelper.GetRelativePathToLocationFromResourceUri(startFolderPathResourceUri));
    }

    private void SetTextBoxValue(string text)
    {
        lastTexboxValidText = text;
        relativePathTextBox.Text = lastTexboxValidText;
    }

    private IUAVariable pathVariable;

    // FolderBar variables
    private TextBox relativePathTextBox;
    private ComboBox locationsComboBox;
    private IUAObject locationsObject;

    private IUAVariable accessFullFilesystemVariable;
    private IUAVariable accessNetworkDrivesVariable;
    private bool isFreeNavigationSupportedForCurrentPlatform;

    private PeriodicTask periodicTaskUsbUpdater;
    private PeriodicTask periodicTaskSystemDrivesUpdater;

    private readonly uint maxConnectedUsbDevices = 5;

    private readonly int usbCheckMillisecondsPeriod = 5000;
    private uint currentlyConnectedUsbDevices = 0;
    private List<string> currentlyConnectedSystemDrives;

    private string lastTexboxValidText = "";
    private ResourceUriHelper resourceUriHelper;
}
```


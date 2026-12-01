# FolderBarLogic (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/FolderBarLogic.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `FolderBarLogic : BaseNetLogic`
- Export methods: none
- Lifecycle overrides: `Start`, `Stop`
- Part 1 of 2: the class continues in the next page.

```csharp
#region Using directives
using System;
using UAManagedCore;
using FTOptix.NetLogic;
using FTOptix.UI;
using FTOptix.HMIProject;
using FTOptix.Core;
using System.IO;
using System.Collections.Generic;
using System.Linq;
#endregion

using FeaturesDemo2;
using FTOptix.MQTTClient;
using FTOptix.MQTTBroker;

public class FolderBarLogic : BaseNetLogic
{
    public override void Start()
    {
        isFreeNavigationSupportedForCurrentPlatform = PlatformConfigurationHelper.IsFreeNavigationSupported();

        // Path variables
        pathVariable = LogicObject.GetVariable("Path");
        if (pathVariable == null)
            throw new CoreConfigurationException("Path variable not found in FilesystemBrowserLogic");

        // FolderBar variables
        locationsComboBox = (ComboBox)Owner.GetObject("Locations");
        if (locationsComboBox == null)
            throw new CoreConfigurationException("Locations combo box not found");

        relativePathTextBox = (TextBox)Owner.GetObject("RelativePath");
        if (relativePathTextBox == null)
            throw new CoreConfigurationException("RelativePath textbox not found");

        accessFullFilesystemVariable = Owner.Owner.GetVariable("AccessFullFilesystem");
        if (accessFullFilesystemVariable == null)
            throw new CoreConfigurationException("AccessFullFilesystem variable not found");

        if (accessFullFilesystemVariable.Value && !isFreeNavigationSupportedForCurrentPlatform)
            return;

        accessNetworkDrivesVariable = Owner.Owner.GetVariable("AccessNetworkDrives");
        if (accessNetworkDrivesVariable == null)
            throw new CoreConfigurationException("AccessNetworkDrives variable not found");

        // In case of invalid path the fallback is %PROJECTDIR%
        var startFolderPathResourceUri = new ResourceUri(pathVariable.Value);

        resourceUriHelper = new ResourceUriHelper(LogicObject.NodeId.NamespaceIndex);
        if (!resourceUriHelper.IsFolderPathAllowed(startFolderPathResourceUri, accessFullFilesystemVariable.Value, accessNetworkDrivesVariable.Value))
        {
            startFolderPathResourceUri = resourceUriHelper.GetDefaultResourceUri();
            pathVariable.Value = startFolderPathResourceUri;
        }

        locationsObject = Owner.Owner.GetObject("Locations");
        if (locationsObject == null)
            throw new CoreConfigurationException("Locations object not found");

        InitalizeLocationsObject();
        resourceUriHelper.LocationsObject = locationsObject;

        InitializeComboBoxAndTextBox(startFolderPathResourceUri);

        pathVariable.VariableChange += PathVariable_VariableChange;
        locationsComboBox.SelectedValueVariable.VariableChange += SelectedValueComboBox_VariableChange;
        relativePathTextBox.OnUserTextChanged += RelativePathTextBox_UserTextChanged;

        periodicTaskUsbUpdater = new PeriodicTask(UpdateUsbDevices, usbCheckMillisecondsPeriod, LogicObject);
        periodicTaskUsbUpdater.Start();

        if (Environment.OSVersion.Platform != PlatformID.Unix)
        {
            periodicTaskSystemDrivesUpdater = new PeriodicTask(UpdateSystemDrives, usbCheckMillisecondsPeriod, LogicObject);
            periodicTaskSystemDrivesUpdater.Start();
        }
    }

    public override void Stop()
    {
        pathVariable.VariableChange -= PathVariable_VariableChange;
        locationsComboBox.SelectedValueVariable.VariableChange -= SelectedValueComboBox_VariableChange;
        relativePathTextBox.OnUserTextChanged -= RelativePathTextBox_UserTextChanged;
        periodicTaskUsbUpdater.Cancel();
        if (Environment.OSVersion.Platform != PlatformID.Unix)
        {
            periodicTaskSystemDrivesUpdater.Cancel();
        }
    }

    private void SelectedValueComboBox_VariableChange(object sender, VariableChangeEventArgs e)
    {
        // Clear RelativePath Textbox and update the current path (a new browse is made)
        SetTextBoxValue(string.Empty);
        pathVariable.Value = new ResourceUri(e.NewValue);
    }

    private void RelativePathTextBox_UserTextChanged(object sender, UserTextChangedEvent e)
    {
        string updatedRelativePathString = e.NewText.Text;

        if (updatedRelativePathString.Contains(".."))
        {
            Log.Error("FolderBarLogic", $"Input is incorrect: '..' is not supported");
            SetTextBoxValue(lastTexboxValidText);
            return;
        }

        if (Path.IsPathRooted(updatedRelativePathString))
        {
            Log.Error("FolderBarLogic", "Input is incorrect: cannot insert a full path");
            SetTextBoxValue(lastTexboxValidText);
            return;
        }

        // Update pathVariable value with the text inserted into the textbox
        string qstudioBasePath = (string)locationsComboBox.SelectedValue;

        bool endsWithSlash = qstudioBasePath.EndsWith('/') || qstudioBasePath.EndsWith('\\');
        if (!endsWithSlash && !string.IsNullOrEmpty(updatedRelativePathString))
            qstudioBasePath += "/";

        string updatedPathResourceUriString = qstudioBasePath + updatedRelativePathString;
        var updatedResourceUri = new ResourceUri(updatedPathResourceUriString);
        if (!resourceUriHelper.IsResourceUriValid(updatedResourceUri))
        {
            Log.Error("FolderBarLogic", $"Input is incorrect: folder path {updatedPathResourceUriString} does not exist");
            SetTextBoxValue(lastTexboxValidText);
            return;
        }

        pathVariable.Value = qstudioBasePath + updatedRelativePathString;

    }

    private void PathVariable_VariableChange(object sender, VariableChangeEventArgs e)
    {
        var updatedPathResourceUri = new ResourceUri(e.NewValue);

        // Update the textbox with the relative path to the current selected location
        try
        {
            SetTextBoxValue(resourceUriHelper.GetRelativePathToLocationFromResourceUri(updatedPathResourceUri));
        }
        catch (Exception exception)
        {
            Log.Error("FolderBarLogic", $"Unable to set value on textbox. Path '{e.NewValue.Value}' not found: {exception.Message}");
            return;
        }
    }

    private void InitalizeLocationsObject()
    {
        // Set the namespace prefix to %APPLICATIONDIR% and %PROJECTDIR%
        AddNamespacePrefixToStandardLocations();

        // Detect fixed drives
        if (accessFullFilesystemVariable.Value)
        {
            if (Environment.OSVersion.Platform != PlatformID.Unix)
                InitializeSystemDrives();
            else
                InitializeLinuxRootFolder();
        }

        // Detect connected USB devices
        InitializeUsbDevices();
    }

    private void AddNamespacePrefixToStandardLocations()
    {
        foreach (var location in locationsObject.Children.OfType<IUAVariable>())
            location.Value = resourceUriHelper.AddNamespacePrefixToQRuntimeFolder((string)location.Value.Value);
    }

    private void InitializeSystemDrives()
    {
        if (!accessFullFilesystemVariable.Value)
            return;

        DriveInfo[] drives;
        try
        {
            drives = DriveInfo.GetDrives();
        }
        catch (Exception exception)
        {
            Log.Error("FolderBarLogic", $"Unable to get the list of system drives: {exception.Message}");
            return;
        }

        currentlyConnectedSystemDrives = new List<string>();
        foreach (var drive in drives)
        {
            string driveName = drive.RootDirectory.FullName;
            var systemDriveNode = locationsObject.GetVariable(driveName);
            bool systemdriveNodeAlreadyExists = systemDriveNode != null;

            bool isFixedDrive = drive.DriveType == DriveType.Fixed;
            bool isNetworkDrive = drive.DriveType == DriveType.Network;

            // A network drive is valid only if AccessFullFilesystem and AccessNetworkDrives are true
            if (isNetworkDrive && !accessNetworkDrivesVariable.Value)
                continue;

            // Check if network drives are reachable
            if (isNetworkDrive && !PlatformConfigurationHelper.IsWindowsNetworkDriveAccessible(driveName))
                continue;

            // Drive is reachable
            if (isFixedDrive || isNetworkDrive)
            {
                // Assumption: in the small periodic task update period (e.g. 5secs) there is collision of system drive names.
                // For example in that period we assume that this case is not possible:
                // D:/ is removed and then a different disk is inserted with the same drive name D:/
                currentlyConnectedSystemDrives.Add(driveName);
                if (systemdriveNodeAlreadyExists)
                    continue;

```


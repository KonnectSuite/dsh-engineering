# FilesystemBrowserLogic (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/FilesystemBrowserLogic.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `FilesystemBrowserLogic : BaseNetLogic`
- Export methods: none
- Lifecycle overrides: `Start`, `Stop`
- Part 1 of 3: the class continues in the next page.

```csharp
#region StandardUsing
using System;
using FTOptix.HMIProject;
using UAManagedCore;
using FTOptix.NetLogic;
using FTOptix.Core;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using System.Diagnostics;
#endregion

using FeaturesDemo2;
using FTOptix.MQTTClient;
using FTOptix.MQTTBroker;

public class FilesystemBrowserLogic : BaseNetLogic
{
    public override void Start()
    {
        pathVariable = LogicObject.GetVariable("Path");
        if (pathVariable == null)
            throw new CoreConfigurationException("Path variable not found in FilesystemBrowserLogic");

        filterVariable = Owner.GetVariable("ExtensionFilter");
        if (filterVariable == null)
            throw new CoreConfigurationException("ExtensionFilter variable not found in FilesystemBrowserLogic");

        accessFullFilesystemVariable = Owner.GetVariable("AccessFullFilesystem");
        if (accessFullFilesystemVariable == null)
            throw new CoreConfigurationException("AccessFullFilesystem variable not found");

        if (accessFullFilesystemVariable.Value && !PlatformConfigurationHelper.IsFreeNavigationSupported())
            throw new CoreConfigurationException($"Current system does not support full filesystem access");

        showHiddenFilesVariable = Owner.GetVariable("ShowHiddenFiles");
        if (showHiddenFilesVariable == null)
            throw new CoreConfigurationException("ShowHiddenFiles variable not found");

        accessNetworkDrivesVariable = Owner.GetVariable("AccessNetworkDrives");
        if (accessNetworkDrivesVariable == null)
            throw new CoreConfigurationException("AccessNetworkDrives variable not found");

        // In case of invalid path the fallback is %PROJECTDIR%
        var startFolderPathResourceUri = new ResourceUri(pathVariable.Value);

        resourceUriHelper = new ResourceUriHelper(LogicObject.NodeId.NamespaceIndex);
        if (!resourceUriHelper.IsFolderPathAllowed(startFolderPathResourceUri, accessFullFilesystemVariable.Value, accessNetworkDrivesVariable.Value))
        {
            Log.Error("FilesystemBrowserLogic", $"Path variable '{pathVariable.Value.Value}' is invalid. Falling back to '%PROJECTDIR%\\'");
            startFolderPathResourceUri = resourceUriHelper.GetDefaultResourceUri();
            pathVariable.Value = startFolderPathResourceUri;
        }

        Browse(startFolderPathResourceUri);

        pathVariable.VariableChange += PathVariable_VariableChange;
    }

    public override void Stop() => pathVariable.VariableChange -= PathVariable_VariableChange;

    private void PathVariable_VariableChange(object sender, VariableChangeEventArgs e)
    {
        var updatedPathResourceUri = new ResourceUri(e.NewValue);
        if (!resourceUriHelper.IsFolderPathAllowed(updatedPathResourceUri, accessFullFilesystemVariable.Value, accessNetworkDrivesVariable.Value))
        {
            Log.Error("FilesystemBrowserLogic", $"Cannot browse to {updatedPathResourceUri} since this path is not allowed in current configuration");
            return;
        }

        Browse(updatedPathResourceUri);
    }

    private void Browse(ResourceUri resourceUri)
    {
        string path = resourceUri.Uri;

        if (path == string.Empty)
        {
            Log.Warning("FilesystemBrowserLogic", "Path variable is empty");
            return;
        }

        if (!Directory.Exists(path))
        {
            Log.Warning("FilesystemBrowserLogic", $"Path '{path}' does not exist");
            return;
        }

        var currentDirectory = new DirectoryInfo(@path);
        var filesList = LogicObject.GetObject("FilesList");
        if (filesList == null)
            return;

        // Clean files list
        filesList.Children.ToList().ForEach((entry) => entry.Delete());

        // Create back entry
        if (BackEntryMustBeAdded(resourceUri))
        {
            var backEntry = InformationModel.MakeObject<FileEntry>("back");
            backEntry.FileName = "..";
            backEntry.IsDirectory = true;
            filesList.Add(backEntry);
        }

        string extensions = filterVariable.Value;
        var extensionsList = extensions.Split(';').ToList();

        var directories = currentDirectory.GetFileSystemInfos().Where(entry => entry is DirectoryInfo &&
                                                                                FileHasToBeListed(entry));
        foreach (var dir in directories)
        {
            var fileSystemEntry = CreateFilesystemEntry(dir, true);
            filesList.Add(fileSystemEntry);
        }

        var files = currentDirectory.GetFileSystemInfos().Where(entry => entry is FileInfo &&
                                                                         FileHasToBeListed(entry));
        foreach (var file in files)
        {
            if (!AllFilesFilterSelected(extensionsList) && FileHasToBeFiltered(extensionsList, file))
                continue;

            var fileSystemEntry = CreateFilesystemEntry(file, false);
            filesList.Add(fileSystemEntry);
        }

        return;
    }

    // See https://docs.microsoft.com/it-it/dotnet/api/system.io.fileattributes?view=netcore-2.1 for additional information on FileAttributes values
    // Junction points must be filtered out on Windows and system files must be filtered out
    private bool FileHasToBeListed(FileSystemInfo fileSystemInfo)
    {
        bool showHiddenFiles = showHiddenFilesVariable.Value;
        return !fileSystemInfo.Attributes.HasFlag(FileAttributes.ReparsePoint) &&
               !fileSystemInfo.Attributes.HasFlag(FileAttributes.System) &&
               (showHiddenFiles || !fileSystemInfo.Attributes.HasFlag(FileAttributes.Hidden));
    }

    private bool BackEntryMustBeAdded(ResourceUri resourceUri)
    {
        switch (resourceUri.UriType)
        {
            case UriType.ApplicationRelative:
                return !string.IsNullOrEmpty(resourceUri.ApplicationRelativePath);
            case UriType.ProjectRelative:
                return !string.IsNullOrEmpty(resourceUri.ProjectRelativePath);
            case UriType.USBRelative:
                return !string.IsNullOrEmpty(resourceUri.USBRelativePath);
            case UriType.AbsoluteFilePath:
                string path = resourceUri.Uri;
                return !PlatformConfigurationHelper.IsWindowsDriveBaseFolder(path) &&
                    !PlatformConfigurationHelper.IsGenericLinuxRoot(path);
        }

        return false;
    }

    private FileEntry CreateFilesystemEntry(FileSystemInfo entry, bool isDirectory)
    {
        var fileSystemEntry = InformationModel.MakeObject<FileEntry>(entry.Name);
        fileSystemEntry.FileName = entry.Name;
        fileSystemEntry.IsDirectory = isDirectory;
        if (!isDirectory)
        {
            var file = entry as FileInfo;
            fileSystemEntry.Size = (ulong)Math.Round(file.Length / 1000.0);
        }

        return fileSystemEntry;
    }

    private bool FileHasToBeFiltered(List<string> extensionsList, FileSystemInfo file) => !extensionsList.Contains($"*{file.Extension}");

    // All files are shown if the filter is empty or "*.*" is present in the filter list
    private bool AllFilesFilterSelected(List<string> extensionsList) => extensionsList.Contains("*.*") || (extensionsList.Count == 1 && extensionsList.Contains(string.Empty));

    private IUAVariable pathVariable;
    private IUAVariable filterVariable;
    private IUAVariable accessFullFilesystemVariable;
    private IUAVariable accessNetworkDrivesVariable;
    private IUAVariable showHiddenFilesVariable;
    private ResourceUriHelper resourceUriHelper;
}

namespace FeaturesDemo2
{
    public class ResourceUriHelper
    {
        public ResourceUriHelper(int namespaceIndex) => this.namespaceIndex = namespaceIndex;
        private IUAObject locationsObject;

        public IUAObject LocationsObject
        {
            set
            {
                if (locationsObject != value)
                    locationsObject = value;
            }
        }

        public string AddNamespacePrefixToQRuntimeFolder(string resourceUriString)
        {
            if (resourceUriString.StartsWith("%APPLICATIONDIR") || resourceUriString.StartsWith("%PROJECTDIR"))
                resourceUriString = $"ns={namespaceIndex};{resourceUriString}";

            return resourceUriString;
        }

        public bool IsResourceUriValid(ResourceUri resourceUri)
        {
            // Check that the start folder resource uri can be resolved (i.e. non existing USB device or mispelled path)
            string resolvedPath;
            try
            {
                resolvedPath = resourceUri.Uri;
            }
            catch (Exception)
            {
                return false;
            }

            if (!Directory.Exists(resolvedPath))
                return false;

            return true;
        }

```


# FilesystemBrowserLogic (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/FilesystemBrowserLogic.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `FilesystemBrowserLogic : BaseNetLogic`
- Export methods: none
- Lifecycle overrides: `Start`, `Stop`
- Part 2 of 3: the class continues in the next page.

```csharp
        public bool IsResourceUriRelative(ResourceUri resourceUri)
        {
            return resourceUri.UriType == UriType.ApplicationRelative ||
                resourceUri.UriType == UriType.ProjectRelative ||
                resourceUri.UriType == UriType.USBRelative;
        }

        public bool IsFolderPathAllowed(ResourceUri startFolderPathResourceUri,
                                        bool accessFullFilesystem,
                                        bool accessNetworkDrives)
        {
            if (IsResourceUriRelative(startFolderPathResourceUri))
                return IsResourceUriValid(startFolderPathResourceUri);

            if (Environment.OSVersion.Platform == PlatformID.Unix)
            {
                return PlatformConfigurationHelper.IsFreeNavigationSupported() &&
                    accessFullFilesystem &&
                    IsResourceUriValid(startFolderPathResourceUri);
            }

            // Here we have a Windows full path
            var drivePathRoot = new FileInfo(Path.GetPathRoot(startFolderPathResourceUri.Uri));
            var drive = new DriveInfo(drivePathRoot.FullName);

            bool isNetworkDrive = drive.DriveType == DriveType.Network;
            if (accessFullFilesystem && !isNetworkDrive)
                return IsResourceUriValid(startFolderPathResourceUri);

            bool isAccessibleNetworkDrive = isNetworkDrive && PlatformConfigurationHelper.IsWindowsNetworkDriveAccessible(startFolderPathResourceUri.Uri);
            if (accessFullFilesystem && isAccessibleNetworkDrive)
                return accessNetworkDrives && IsResourceUriValid(startFolderPathResourceUri);

            return false;
        }

        public ResourceUri GetDefaultResourceUri() => new ResourceUri($"ns={namespaceIndex};%PROJECTDIR%\\");

        public string GetDefaultResourceUriAsString() => $"ns={namespaceIndex};%PROJECTDIR%\\";

        public string GetRelativePathToLocationFromResourceUri(ResourceUri resourceUri)
        {
            string relativeFolderPath;
            switch (resourceUri.UriType)
            {
                case UriType.ApplicationRelative:
                    relativeFolderPath = resourceUri.ApplicationRelativePath;
                    break;
                case UriType.ProjectRelative:
                    relativeFolderPath = resourceUri.ProjectRelativePath;
                    break;
                case UriType.USBRelative:
                    relativeFolderPath = resourceUri.USBRelativePath;
                    break;
                case UriType.AbsoluteFilePath:
                    string baseLocation = GetBaseLocationPathFromLocationsObject(resourceUri);

                    // If a location exists, its value must be correct because it was created by this widget at startup
                    string resolvedBaseLocationPath = new ResourceUri(baseLocation).Uri;
                    relativeFolderPath = GetRelativePathToLocationFromAbsoluteSystemPath(resolvedBaseLocationPath, resourceUri.Uri);
                    break;
                default:
                    throw new CoreConfigurationException($"UriType '{resourceUri.UriType}' not expected");
            }

            return relativeFolderPath;
        }

        // Convert the updated full path (e.g. D:\\MyFolder\\SubFolder) to a string following QStudio conventions:
        // location base path + relative path that location (e.g. %USB1%/MyFolder\\SubFolder)
        // A string with this format can then be parsed back into a ResourceUri with the corresponding UriType
        public string GetQStudioFormattedPath(ResourceUri oldResourceUri,
            string updatedPath)
        {
            string baseLocationPath = GetBaseLocationPathFromLocationsObject(oldResourceUri);
            string relativePathToLocation;

            if (oldResourceUri.UriType == UriType.AbsoluteFilePath)
                relativePathToLocation = GetRelativePathToLocationFromAbsoluteSystemPath(baseLocationPath, updatedPath);
            else
                relativePathToLocation = GetRelativePathToLocationFromRelativeSystemPath(baseLocationPath, oldResourceUri.UriType, updatedPath);

            bool endsWithSlash = baseLocationPath.EndsWith('/') || baseLocationPath.EndsWith('\\');
            if (!endsWithSlash && !string.IsNullOrEmpty(relativePathToLocation))
                baseLocationPath += "/";

            return baseLocationPath + relativePathToLocation;
        }

        public string GetBaseLocationPathFromLocationsObject(ResourceUri resourceUri)
        {
            if (locationsObject == null)
                throw new CoreConfigurationException("Object Locations is not initialized");

            var baseLocation = locationsObject.GetVariable(GetBaseLocationBrowseName(resourceUri));
            if (baseLocation == null)
                throw new CoreConfigurationException($"Locations object is malformed");

            return baseLocation.Value;
        }

        private string GetRelativePathToLocationFromAbsoluteSystemPath(string baseLocationPath, string systemPath)
        {
            // Get the base location from the current resource uri value
            string resolvedBaseLocationPath = new ResourceUri(baseLocationPath).Uri;
            if (systemPath == resolvedBaseLocationPath)
                return string.Empty;

            return systemPath[resolvedBaseLocationPath.Length..];
        }

        private string GetRelativePathToLocationFromRelativeSystemPath(string baseLocationPath, UriType uriType, string newFullPath)
        {
            // Extract the relative path from %APPLICATIONDIR%, %PROJECTDIR%, %USB<n>% by removing the computed baseLocationPath.
            // E.g. On Windows with 'D:\\MyFolder\\SubFolder' removing '%USB1%/'=='D:\\' results in 'MyFolder\\SubFolder'.
            // E.g. On Unix with '/storage/usb1/MyFolder/SubFolder' removing '%USB1%/'=='/storage/usb1' results in '/MyFolder/SubFolder'.
            var resolvedBaseLocationPathUri = new ResourceUri(baseLocationPath);
            string resultRelativePath = newFullPath[resolvedBaseLocationPathUri.Uri.Length..];

            if (string.IsNullOrEmpty(resultRelativePath))
                return string.Empty;

            // On Unix the initial "/" must be removed always.
            // A Unix USB path has to be managed as a normal filesyestem path:
            // i.e. /storage/usb1/MyFolder has "/myFolder" as resultedRelativePath, so "/" has to be removed
            if (Environment.OSVersion.Platform == PlatformID.Unix)
                return resultRelativePath[1..];

            // On Windows in case of %APPLICATIONDIR%, %PROJECTDIR% the initial "/" of resultRelativePath must be removed.
            // Windows USB path starts with <Drive>:/ so in that case the initial character has not to be removed:
            // i.e. D:/MyFolder has "MyFolder" has resultedRelativePath, so nothing has to be removed
            if (uriType != UriType.USBRelative)
                return resultRelativePath[1..];

            return resultRelativePath;
        }

        private string GetBaseLocationBrowseName(ResourceUri resourceUri)
        {
            switch (resourceUri.UriType)
            {
                case UriType.ApplicationRelative:
                    return "APPLICATION_DIR";
                case UriType.ProjectRelative:
                    return "PROJECT_DIR";
                case UriType.USBRelative:
                    return $"USB{resourceUri.USBNumber}";
                case UriType.AbsoluteFilePath:
                    if (Environment.OSVersion.Platform == PlatformID.Unix) // Only Debian is supported
                        return PlatformConfigurationHelper.GetGenericLinuxBaseBrowseNameFolder();
                    else // Windows
                        return PlatformConfigurationHelper.GetWindowsDrivePathRoot(resourceUri);
                default:
                    return null;
            }
        }

        private readonly int namespaceIndex;
    }

    internal static class PlatformConfigurationHelper
    {
        public static string GetGenericLinuxBaseBrowseNameFolder() => "root";

        public static string GetGenericLinuxBaseFolderPath() => "/";

        public static bool IsWindowsDriveBaseFolder(string path) => Path.GetPathRoot(path) == path;

        public static bool IsGenericLinuxRoot(string path) => path == "/";

        public static string GetWindowsDrivePathRoot(ResourceUri resourceUri)
        {
            string rootPath;
            try
            {
                var pathInfo = new FileInfo(resourceUri.Uri);
                rootPath = Path.GetPathRoot(pathInfo.FullName);
            }
            catch (Exception exception)
            {
                throw new Exception($"Unable to get root path of '{resourceUri.Uri}': {exception.Message}");
            }

            return rootPath;
        }

```


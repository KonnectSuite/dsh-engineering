# FilesystemBrowserLogic (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/FilesystemBrowserLogic.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `FilesystemBrowserLogic : BaseNetLogic`
- Export methods: none
- Lifecycle overrides: `Start`, `Stop`
- Part 3 of 3: the class continues in the next page.

```csharp
        public static bool IsFreeNavigationSupported()
        {
            if (Environment.OSVersion.Platform != PlatformID.Unix)
                return true;

            string architecture;
            try
            {
                architecture = LaunchProcess("uname", "-m");
            }
            catch (Exception exception)
            {
                Log.Error("PlatformConfigurationHelper", $"Unable to determine architecture: {exception.Message}");
                return false;
            }

            // On Yocto ARM ASEM devices it is not possible to browse the filesystem
            if (architecture.StartsWith("arm", StringComparison.InvariantCultureIgnoreCase))
                return false;

            return true;
        }

        public static bool IsWindowsNetworkDriveAccessible(string filePath)
        {
            string pathRoot = Path.GetPathRoot(filePath);
            string pathRootLetter = pathRoot.TrimEnd(new char[] { '\\' });

            string output;
            try
            {
                output = LaunchProcess("net", "use");
            }
            catch (Exception exception)
            {
                Log.Error("PlatformConfigurationHelper", $"Unable to determine connected network drives: {exception.Message}");
                return false;
            }

            foreach (string line in output.Split('\n'))
            {
                if (line.Contains(pathRootLetter) && line.Contains("OK"))
                    return true;
            }

            return false;
        }

        private static string LaunchProcess(string processName, string parameter)
        {
            string output;
            var processStartInfo = new ProcessStartInfo
            {
                FileName = processName,
                UseShellExecute = false,
                Arguments = parameter,
                RedirectStandardOutput = true,
                CreateNoWindow = true
            };
            var process = Process.Start(processStartInfo);
            output = process.StandardOutput.ReadToEnd().Trim();
            process.WaitForExit();
            process.Close();

            return output;
        }
    }
}
```


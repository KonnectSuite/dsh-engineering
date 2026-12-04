#Requires -Version 5.1
<#
  Installs the .NET 8 SDK for the current user, without winget and without an
  administrator prompt.

  Why this exists: the toolchain report can only offer "winget install" when
  App Installer is present. A machine without the Store - a plant PC, a
  locked-down engineering VM - has no install path at all, so the panel has to
  show a paragraph and hope. Microsoft publishes dotnet-install.ps1 for exactly
  that case: it downloads the SDK, unpacks it under %LOCALAPPDATA% and needs no
  elevation.

  What it changes, and nothing else:
    - the SDK tree under -InstallDir (default %LOCALAPPDATA%\Microsoft\dotnet)
    - the user-scope PATH entry that makes `dotnet` resolvable afterwards

  Safe to run twice: an SDK 8 already on PATH, or an install already under
  -InstallDir, is reported and the script exits without touching anything.

  -DryRun prints the plan and exits 0.
#>
[CmdletBinding()]
param(
    [string]$InstallDir = (Join-Path $env:LOCALAPPDATA 'Microsoft\dotnet'),
    [string]$Channel = '8.0',
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$source = 'https://dot.net/v1/dotnet-install.ps1'
$dotnetExe = Join-Path $InstallDir 'dotnet.exe'

function Write-Line([string]$text) { Write-Output $text }

function Test-Sdk8OnPath {
    $dotnet = Get-Command dotnet -ErrorAction SilentlyContinue
    if (-not $dotnet) { return $false }
    try {
        $sdks = & $dotnet.Source --list-sdks 2>$null
        return [bool]($sdks | Where-Object { $_ -match '^8\.' })
    } catch {
        return $false
    }
}

# A machine-wide SDK (Program Files\dotnet) or one this script installed earlier
# counts too: asking PATH alone re-installs a second copy, which is what happened
# on 2026-11-30 when a host process had no dotnet on PATH.
function Find-Sdk8Here {
    $roots = @()
    if ($env:ProgramFiles) { $roots += (Join-Path $env:ProgramFiles 'dotnet') }
    if (${env:ProgramFiles(x86)}) { $roots += (Join-Path ${env:ProgramFiles(x86)} 'dotnet') }
    if ($env:DOTNET_ROOT) { $roots += $env:DOTNET_ROOT }
    foreach ($root in $roots) {
        $exe = Join-Path $root 'dotnet.exe'
        if (-not (Test-Path $exe)) { continue }
        try {
            $sdks = & $exe --list-sdks 2>$null
            if ($sdks | Where-Object { $_ -match '^8\.' }) { return $exe }
        } catch { }
    }
    return ''
}

if (Test-Path $dotnetExe) {
    Write-Line "OK: an SDK is already installed at $dotnetExe; nothing to do."
    try { Write-Line (& $dotnetExe --list-sdks 2>$null) } catch { }
    exit 0
}

if (Test-Sdk8OnPath) {
    $dotnet = Get-Command dotnet
    Write-Line "OK: SDK 8 is already on this machine at $($dotnet.Source); nothing to do."
    try { Write-Line (& $dotnet.Source --list-sdks 2>$null) } catch { }
    exit 0
}

$existing = Find-Sdk8Here
if ($existing -ne '') {
    Write-Line "OK: SDK 8 is already installed at $existing; nothing to do."
    try { Write-Line (& $existing --list-sdks 2>$null) } catch { }
    exit 0
}

# Only print the plan when there is something to do: a run that finds an SDK
# should say so first, not describe a download it will not make.
Write-Line "Installing the .NET SDK $Channel for the current user."
Write-Line "  source:  $source"
Write-Line "  target:  $InstallDir"
Write-Line "  writes:  the SDK tree, and a user-scope PATH entry pointing at it"
Write-Line "  needs:   network access to dot.net and the Microsoft download CDN"

if ($DryRun) {
    Write-Line "DRY RUN: would download $source, then run it with -Channel $Channel -InstallDir $InstallDir -NoPath."
    exit 0
}

$script = Join-Path $env:TEMP ('dotnet-install-' + [guid]::NewGuid().ToString('N') + '.ps1')
try {
    Write-Line "Downloading dotnet-install.ps1 ..."
    Invoke-WebRequest -Uri $source -OutFile $script -UseBasicParsing -TimeoutSec 300
    if ((Get-Item $script).Length -lt 1024) {
        throw "the downloaded dotnet-install.ps1 is too small to be the real script"
    }

    Write-Line "Downloading and unpacking the SDK (this takes a few minutes) ..."
    & powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $script -Channel $Channel -InstallDir $InstallDir -NoPath
    if ($LASTEXITCODE -ne 0) {
        throw "dotnet-install.ps1 exited with $LASTEXITCODE"
    }
} finally {
    Remove-Item $script -Force -ErrorAction SilentlyContinue
}

if (-not (Test-Path $dotnetExe)) {
    Write-Line "FAIL: the install finished but $dotnetExe is missing."
    exit 1
}

# PATH is how every consumer finds the SDK afterwards: `dotnet --list-sdks` in
# the toolchain probe, Studio's own MSBuild lookup, and an engineer's shell. The
# entry is appended once and only when absent, so a second run is a no-op.
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
if ($null -eq $userPath) { $userPath = '' }
$entries = @($userPath -split ';' | Where-Object { $_ -ne '' })
if ($entries -notcontains $InstallDir) {
    $next = if ($userPath.TrimEnd(';') -eq '') { $InstallDir } else { $userPath.TrimEnd(';') + ';' + $InstallDir }
    [Environment]::SetEnvironmentVariable('Path', $next, 'User')
    Write-Line "Added $InstallDir to the user PATH (new shells see it; this process does not)."
}

$env:Path = $env:Path + ';' + $InstallDir
Write-Line "OK: .NET SDK $Channel installed at $InstallDir."
try { Write-Line (& $dotnetExe --list-sdks 2>$null) } catch { }
exit 0
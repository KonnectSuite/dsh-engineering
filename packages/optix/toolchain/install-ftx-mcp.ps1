#Requires -Version 5.1
<#
  Installs the ftx-mcp companion service from PyPI into a private virtual
  environment, registers its scheduled task, starts it and waits for /health.

  Why this exists: the plugin talks to the Studio bridge on :8768 and does not
  need Python for anything else, but trusted CDP capture, save automation and
  native input go through the companion service. Before this script the only
  way to get it was the upstream checkout plus its own setup.ps1, which needs
  winget and a git clone; a machine the engineer cannot provision had no path.

  What it changes, and nothing else:
    - a virtual environment and the package under -Root
      (default %LOCALAPPDATA%\ftx-mcp)
    - one scheduled task (-TaskName, default ftx-mcp) with NO trigger, so the
      service never starts at boot; the plugin starts it on the first bridge
      call, and an engineer can start it from the options page
    - a marker file -Root\.arya-install.json recording what this script made,
      which is what uninstall-ftx-mcp.ps1 requires before it deletes anything

  It does not install Python. When no interpreter of 3.10 or newer is found the
  script fails with the two commands that would install one, because silently
  downloading an interpreter is a decision the operator has to make.

  -DryRun prints the plan and exits 0.
#>
[CmdletBinding()]
param(
    [string]$Root = (Join-Path $env:LOCALAPPDATA 'ftx-mcp'),
    [string]$Version = '1.0.9',
    [string]$TaskName = 'ftx-mcp',
    [string]$Python = '',
    [int]$HealthPort = 8765,
    [switch]$NoStart,
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

# A host process can carry PYTHONHOME/PYTHONPATH from its own bundled runtime;
# inherited by any python.exe this script starts, they make the interpreter look
# for its standard library in the wrong tree and it dies with
# "No module named 'encodings'". Clear them for this process only.
foreach ($name in @('PYTHONHOME', 'PYTHONPATH', 'PYTHONSTARTUP', 'PYTHONEXECUTABLE')) {
    if (Test-Path -Path "Env:$name") { Remove-Item -Path "Env:$name" -ErrorAction SilentlyContinue }
}

$venvDir = Join-Path $Root '.venv'
$venvPython = Join-Path $venvDir 'Scripts\python.exe'
$marker = Join-Path $Root '.arya-install.json'
$package = "ftx-mcp[visual]==$Version"

function Write-Line([string]$text) { Write-Output $text }

# Interpreter discovery, inline rather than in a helper: this script is read by
# engineers as an install record, and a function whose return value PowerShell
# coerces is one more thing to distrust. `--version` rather than `-c`, because
# an inline code string has to survive two levels of quoting and the failure
# mode is a silent empty line.
$pythonCandidates = @()
if ($Python -ne '') { $pythonCandidates += $Python }
$pythonCandidates += @('py -3.13', 'py -3.12', 'py -3.11', 'py -3', 'python')

$pythonPath = ''
$pythonPrefix = @()
$pythonVersion = ''
foreach ($candidate in $pythonCandidates) {
    $words = @($candidate.Split(' ', [System.StringSplitOptions]::RemoveEmptyEntries))
    $exe = $words[0]
    $found = Get-Command $exe -ErrorAction SilentlyContinue
    if (-not $found) { continue }
    $prefix = @()
    if ($words.Count -gt 1) { $prefix = $words[1..($words.Count - 1)] }
    $probeArgs = @($prefix) + @('--version')
    # A missing interpreter writes to stderr; under ErrorActionPreference Stop a
    # native stderr record terminates the script, so judge on the output only.
    $line = ''
    try {
        $raw = @(& $found.Source @probeArgs 2>$null)
        $joined = ($raw | Out-String).Trim()
        if ($joined -match 'Python\s+(\d+)\.(\d+)') { $line = "$($Matches[1]).$($Matches[2])" }
    } catch {
        $line = ''
    }
    if ($line -eq '') { continue }
    $major = [int]($line.Split('.')[0])
    $minor = [int]($line.Split('.')[1])
    if ($major -ne 3 -or $minor -lt 10) { continue }
    $pythonPath = $found.Source
    $pythonPrefix = $prefix
    $pythonVersion = $line
    break
}
Write-Line "Installing the ftx-mcp companion service $Version for the current user."
Write-Line "  package: $package (from PyPI)"
Write-Line "  root:    $Root"
Write-Line "  task:    $TaskName (no trigger; started by this script and by the plugin on first use)"
Write-Line "  probe:   http://127.0.0.1:$HealthPort/health"
Write-Line "  writes:  a virtual environment, the package, one scheduled task, a marker file"

if ($pythonPath -eq '') {
    Write-Line "FAIL: no Python 3.10+ found. Install one of these first, then run this again:"
    Write-Line "  winget install --id Python.Python.3.12 -e"
    Write-Line "  https://www.python.org/downloads/windows/ (tick 'Add python.exe to PATH')"
    exit 1
}
Write-Line "Python: $pythonPath $pythonVersion"

if ($DryRun) {
    $ending = 'start it and wait for /health'
    if ($NoStart) { $ending = 'leave it stopped until the first bridge call' }
    Write-Line "DRY RUN: would create $venvDir, pip install $package, register task '$TaskName', then $ending."
    exit 0
}

if (-not (Test-Path $venvDir)) {
    Write-Line "Creating the virtual environment ..."
    $createArgs = @($pythonPrefix) + @('-m', 'venv', $venvDir)
    & $pythonPath @createArgs
    if ($LASTEXITCODE -ne 0) { throw "python -m venv exited with $LASTEXITCODE" }
} else {
    Write-Line "Reusing the virtual environment at $venvDir."
}

# Already at the pinned version? Then this run is a repair, not an install: skip
# the network entirely and go straight to the task and the start.
$reported = (& $venvPython -c "import service;print(getattr(service, '__version__', 'unknown'))" 2>$null | Select-Object -First 1)
if ([string]$reported -eq [string]$Version) {
    Write-Line "ftx-mcp $reported is already installed in $venvDir; not downloading again."
} else {
    Write-Line "Installing $package ..."
    & $venvPython -m pip install --disable-pip-version-check --upgrade $package
    if ($LASTEXITCODE -ne 0) { throw "pip install exited with $LASTEXITCODE" }
    $reported = (& $venvPython -c "import service;print(getattr(service, '__version__', 'unknown'))" 2>$null | Select-Object -First 1)
    Write-Line "Installed service version: $reported"
}

# Register the task the same way upstream does: interactivity is required (the
# service drives the desktop session for capture and save automation), and the
# limit is unlimited so the Task Scheduler default of 72 hours cannot kill a
# service that is meant to stay up all week.
Write-Line "Registering the scheduled task '$TaskName' ..."
$existingTask = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
if ($existingTask) {
    Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
}

$action = New-ScheduledTaskAction -Execute $venvPython -Argument '-m service --hide-console' -WorkingDirectory $Root
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) -ExecutionTimeLimit (New-TimeSpan -Seconds 0)
$principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $TaskName -Action $action -Settings $settings -Principal $principal | Out-Null

$record = [ordered]@{
    service = 'ftx-mcp'
    version = $Version
    root = $Root
    python = $pythonPath
    task = $TaskName
    installed_at = (Get-Date).ToUniversalTime().ToString('o')
    installed_by = 'arya-optix-toolchain'
}
# UTF-8 without a BOM: the reader is Node, and a BOM in JSON is a parse error.
$json = $record | ConvertTo-Json
$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($marker, $json, $utf8)

if ($NoStart) {
    Write-Line "OK: installed and registered; not started (-NoStart). Start it from the options page or with 'Start-ScheduledTask -TaskName $TaskName'."
    exit 0
}

Write-Line "Starting the service ..."
Start-ScheduledTask -TaskName $TaskName

$deadline = (Get-Date).AddSeconds(45)
$version = $null
while ((Get-Date) -lt $deadline) {
    Start-Sleep -Seconds 1
    try {
        $response = Invoke-WebRequest -Uri "http://127.0.0.1:$HealthPort/health" -UseBasicParsing -TimeoutSec 3
        if ($response.StatusCode -eq 200) {
            $body = $response.Content | ConvertFrom-Json
            $version = $body.version
            break
        }
    } catch {
        continue
    }
}

if ($null -eq $version) {
    Write-Line "FAIL: the task was registered and started, but /health did not answer within 45 s."
    Write-Line "Check 'Get-ScheduledTaskInfo -TaskName $TaskName' and the service log under $Root\state."
    exit 1
}

Write-Line "OK: ftx-mcp $version is answering http://127.0.0.1:$HealthPort/health"
exit 0
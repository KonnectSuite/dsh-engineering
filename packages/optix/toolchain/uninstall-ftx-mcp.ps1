#Requires -Version 5.1
<#
  Removes what install-ftx-mcp.ps1 installed: the scheduled task, the private
  virtual environment and the marker.

  The guard matters more than the work. A dashboard that deletes
  %LOCALAPPDATA%\ftx-mcp without asking destroys the state directory of a
  service the engineer installed by hand, so this script refuses unless the
  marker file install-ftx-mcp.ps1 wrote is present, or -Force is passed.

  -KeepState leaves the service's state directory (unless it lives inside the
  install root, which it does by default) so logs and tokens survive a
  reinstall. -DryRun prints the plan and exits 0.
#>
[CmdletBinding()]
param(
    [string]$Root = (Join-Path $env:LOCALAPPDATA 'ftx-mcp'),
    [string]$TaskName = 'ftx-mcp',
    [switch]$KeepState,
    [switch]$Force,
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

$marker = Join-Path $Root '.arya-install.json'
$stateDir = Join-Path $Root 'state'

function Write-Line([string]$text) { Write-Output $text }

Write-Line "Removing the ftx-mcp companion service installed by this bundle."
Write-Line "  root:  $Root"
Write-Line "  task:  $TaskName"
Write-Line "  state: $(if ($KeepState) { 'kept' } else { 'removed unless it is the install root' })"

if (-not (Test-Path $marker) -and -not $Force) {
    Write-Line "FAIL: $marker is missing, so this tree was not installed by install-ftx-mcp.ps1."
    Write-Line "Nothing was deleted. Use -Force only when you accept deleting an install you made by hand."
    exit 1
}

if ($DryRun) {
    Write-Line "DRY RUN: would stop and unregister task '$TaskName', then delete $Root$(if ($KeepState) { ' except its state directory' } else { '' })."
    exit 0
}

$task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
if ($task) {
    Write-Line "Stopping and unregistering '$TaskName' ..."
    Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
} else {
    Write-Line "No scheduled task named '$TaskName'."
}

# The plugin's start-on-use also starts the CDP chrome task when it is
# registered; it belongs to this install too, but only remove it when this
# bundle registered it.
$chromeTask = Get-ScheduledTask -TaskName 'ftx-mcp-chrome-cdp' -ErrorAction SilentlyContinue
if ($chromeTask -and (Test-Path $marker)) {
    Write-Line "Unregistering the CDP chrome task 'ftx-mcp-chrome-cdp' ..."
    Stop-ScheduledTask -TaskName 'ftx-mcp-chrome-cdp' -ErrorAction SilentlyContinue
    Unregister-ScheduledTask -TaskName 'ftx-mcp-chrome-cdp' -Confirm:$false
}

if (Test-Path $Root) {
    if ($KeepState -and (Test-Path $stateDir)) {
        $holding = Join-Path $env:TEMP ('ftx-mcp-state-' + [guid]::NewGuid().ToString('N'))
        Write-Line "Keeping the state directory; moving it aside to $holding"
        New-Item -ItemType Directory -Path $holding -Force | Out-Null
        Move-Item -Path $stateDir -Destination (Join-Path $holding 'state')
        Remove-Item -Path $Root -Recurse -Force
        Write-Line "State kept at $holding"
    } else {
        Write-Line "Deleting $Root ..."
        Remove-Item -Path $Root -Recurse -Force
    }
}

Write-Line "OK: the companion service is removed."
exit 0
#Requires -Version 5.1
<#
  Installs Tesseract OCR for the current user, without winget and without an
  administrator prompt.

  Why this exists: the toolchain report can only offer "winget install" when App
  Installer is present, and the OCR tools (read_text, find_text, ocr) are the
  only way to read a canvas or a screenshot. UB Mannheim publishes a signed
  setup executable; this script downloads that exact file, checks its SHA-256
  and its signer, and runs the NSIS installer in silent per-user mode.

  What it changes, and nothing else:
    - the tree under -InstallDir (default %LOCALAPPDATA%\Programs\Tesseract-OCR)
    - nothing else: no PATH entry, no registry beyond what the installer writes
      for its own uninstaller

  The pinned artefact matters: a later 5.x build changes the English model and
  can change what find_text returns, so the report and the installer must agree
  on one version. Bump $version, $url and $sha256 together.

  -DryRun prints the plan and exits 0.
#>
[CmdletBinding()]
param(
    [string]$InstallDir = (Join-Path $env:LOCALAPPDATA 'Programs\Tesseract-OCR'),
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'

$version = '5.4.0.20240606'
$url = "https://github.com/UB-Mannheim/tesseract/releases/download/v$version/tesseract-ocr-w64-setup-$version.exe"
$sha256 = 'c885fff6998e0608ba4bb8ab51436e1c6775c2bafc2559a19b423e18678b60c9'
# The signer subject carries a diacritic ("Universitaet" spelled with an
# umlaut); matching the ASCII part of the DN keeps this file pure ASCII and
# still pins the organisation rather than the file name.
$signer = 'O=Universit'

function Write-Line([string]$text) { Write-Output $text }

function Find-Tesseract {
    $onPath = Get-Command tesseract -ErrorAction SilentlyContinue
    if ($onPath) { return $onPath.Source }
    foreach ($candidate in @(
        (Join-Path $InstallDir 'tesseract.exe'),
        'C:\Program Files\Tesseract-OCR\tesseract.exe',
        'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe',
        (Join-Path $env:LOCALAPPDATA 'Programs\Tesseract-OCR\tesseract.exe')
    )) {
        if (Test-Path $candidate) { return $candidate }
    }
    return $null
}

Write-Line "Installing Tesseract OCR $version for the current user."
Write-Line "  source:  $url"
Write-Line "  sha256:  $sha256"
Write-Line "  target:  $InstallDir"
Write-Line "  writes:  the OCR tree and its English model; nothing on PATH"
Write-Line "  needs:   network access to github.com"

$existing = Find-Tesseract
if ($existing) {
    Write-Line "OK: Tesseract is already on this machine at $existing; nothing to do."
    exit 0
}

if ($DryRun) {
    Write-Line "DRY RUN: would download the pinned setup executable, verify its SHA-256 and signer, then run it with /S /D=$InstallDir."
    exit 0
}

$exe = Join-Path $env:TEMP ('tesseract-setup-' + [guid]::NewGuid().ToString('N') + '.exe')
try {
    Write-Line "Downloading the installer (about 48 MB) ..."
    Invoke-WebRequest -Uri $url -OutFile $exe -UseBasicParsing -TimeoutSec 900

    $actual = (Get-FileHash -Path $exe -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($actual -ne $sha256) {
        throw "the download does not match the pinned SHA-256 (got $actual); refusing to run it"
    }

    # The pinned hash is the real gate. The signer check is a second opinion:
    # on a box whose trust store does not carry the Mannheim root the status
    # reads UnknownError, so judge the subject rather than the status.
    $signature = Get-AuthenticodeSignature -FilePath $exe
    $subject = if ($signature.SignerCertificate) { $signature.SignerCertificate.Subject } else { '' }
    if ($subject -eq '') {
        throw "the download carries no signature; refusing to run it"
    }
    if ($subject -notlike "*$signer*") {
        throw "the download is signed by '$subject', not '$signer'; refusing to run it"
    }
    Write-Line "Verified: hash matches, signer is $signer (status $($signature.Status))."

    Write-Line "Running the silent installer ..."
    # NSIS: /S silent, /D= target with no quotes and last on the line. A per-user
    # target keeps the install unelevated; a machine-wide target would prompt.
    $process = Start-Process -FilePath $exe -ArgumentList '/S', "/D=$InstallDir" -Wait -PassThru
    if ($process.ExitCode -ne 0) {
        throw "the installer exited with $($process.ExitCode)"
    }
} finally {
    Remove-Item $exe -Force -ErrorAction SilentlyContinue
}

$installed = Join-Path $InstallDir 'tesseract.exe'
if (-not (Test-Path $installed)) {
    Write-Line "FAIL: the installer finished but $installed is missing."
    Write-Line "Install it by hand from $url, then set ocrExecutable to the tesseract.exe it wrote."
    exit 1
}

Write-Line "OK: Tesseract installed at $installed"
Write-Line "Set the Optix setting 'OCR - Tesseract executable' to that path if it is not picked up automatically."
exit 0
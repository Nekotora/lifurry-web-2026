[CmdletBinding()]
param(
  [switch]$Admin,
  [switch]$NoInstall
)

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$ServerDir = Join-Path $Root "server"
$LogDir = Join-Path $Root "logs"

function Assert-Command {
  param([string]$Name)
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "$Name not found in PATH."
  }
}

function Ensure-Dependencies {
  param([string]$Path)
  $NodeModules = Join-Path $Path "node_modules"
  if (-not (Test-Path $NodeModules)) {
    Write-Host "Installing dependencies in $Path..."
    npm --prefix $Path install
  }
}

function Start-Npm {
  param(
    [string]$WorkingDirectory,
    [string[]]$NpmArgs,
    [string]$OutLog,
    [string]$ErrLog
  )
  $cmdArgs = @("/c", "npm") + $NpmArgs
  return Start-Process `
    -FilePath $env:ComSpec `
    -ArgumentList $cmdArgs `
    -WorkingDirectory $WorkingDirectory `
    -RedirectStandardOutput $OutLog `
    -RedirectStandardError $ErrLog `
    -NoNewWindow `
    -PassThru
}

Assert-Command "node"
Assert-Command "npm"

if (-not $NoInstall) {
  Ensure-Dependencies $Root
  Ensure-Dependencies $ServerDir
}

New-Item -ItemType Directory -Force $LogDir | Out-Null
$BackendLog = Join-Path $LogDir "backend.dev.log"
$BackendErr = Join-Path $LogDir "backend.dev.err.log"
$FrontendLog = Join-Path $LogDir "frontend.dev.log"
$FrontendErr = Join-Path $LogDir "frontend.dev.err.log"
$AdminLog = Join-Path $LogDir "admin.dev.log"
$AdminErr = Join-Path $LogDir "admin.dev.err.log"

Write-Host "Starting backend..."
$Backend = Start-Npm `
  -WorkingDirectory $ServerDir `
  -NpmArgs @("run","dev") `
  -OutLog $BackendLog `
  -ErrLog $BackendErr
Write-Host "Backend PID: $($Backend.Id)"

Write-Host "Starting frontend..."
$Frontend = Start-Npm `
  -WorkingDirectory $Root `
  -NpmArgs @("run","dev") `
  -OutLog $FrontendLog `
  -ErrLog $FrontendErr
Write-Host "Frontend PID: $($Frontend.Id)"

if ($Admin) {
  Write-Host "Starting admin..."
  $AdminProc = Start-Npm `
    -WorkingDirectory $Root `
    -NpmArgs @("run","dev:admin") `
    -OutLog $AdminLog `
    -ErrLog $AdminErr
  Write-Host "Admin PID: $($AdminProc.Id)"
}

Write-Host "Logs:"
Write-Host "  $BackendLog"
Write-Host "  $BackendErr"
Write-Host "  $FrontendLog"
Write-Host "  $FrontendErr"
if ($Admin) {
  Write-Host "  $AdminLog"
  Write-Host "  $AdminErr"
}

Write-Host "URLs:"
Write-Host "  Front: http://localhost:3000"
Write-Host "  Admin: http://localhost:7001"
Write-Host "  API: http://localhost:3001"

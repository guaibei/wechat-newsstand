# Windows installer for wechat-newsstand (DeepSeek Harness Native Cordis Plugin)
# Safe by design: never modifies user secrets or kills running apps automatically.
[CmdletBinding()]
param(
  [string]$DshCli = "",
  [string]$Profile = "desktop",
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = (Resolve-Path (Join-Path $ScriptDir "..")).Path.TrimEnd('\', '/')

function Resolve-DshCliPath {
  param([string]$ExplicitPath)

  if ($ExplicitPath) {
    if (Test-Path $ExplicitPath) {
      return (Resolve-Path $ExplicitPath).Path
    }
    throw "Specified -DshCli not found: $ExplicitPath"
  }

  $cmd = Get-Command dsh -ErrorAction SilentlyContinue
  if ($cmd -and $cmd.Source -and (Test-Path $cmd.Source)) {
    return (Resolve-Path $cmd.Source).Path
  }

  $candidates = @(
    (Join-Path $env:LOCALAPPDATA "Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd"),
    (Join-Path $env:ProgramFiles "DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd")
  )
  if (${env:ProgramFiles(x86)}) {
    $candidates += (Join-Path ${env:ProgramFiles(x86)} "DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd")
  }

  foreach ($candidate in $candidates) {
    if ($candidate -and (Test-Path $candidate)) {
      return (Resolve-Path $candidate).Path
    }
  }

  return $null
}

Write-Host "==> Preparing wechat-newsstand (海马体居委会) for DeepSeek Harness..." -ForegroundColor Cyan
Write-Host "    Repository: $RepoRoot" -ForegroundColor Gray
Write-Host "    Profile:    $Profile" -ForegroundColor Gray

# Friendly check for running DeepSeek Harness Desktop (never kills processes automatically)
$runningDsh = Get-Process -ErrorAction SilentlyContinue | Where-Object {
  $_.ProcessName -match '^(DeepSeek|dsh)' -or ($_.MainWindowTitle -and $_.MainWindowTitle -match 'DeepSeek Harness')
}
if ($runningDsh) {
  Write-Host ""
  Write-Host "[Notice] DeepSeek Harness Desktop appears to be running." -ForegroundColor Yellow
  Write-Host "         This script will NOT close it automatically." -ForegroundColor Yellow
  Write-Host "         If pnpm reports a file lock, or the sidebar entry does not appear after install," -ForegroundColor Yellow
  Write-Host "         please quit DeepSeek Harness Desktop completely (including tray) and re-run or relaunch." -ForegroundColor Yellow
  Write-Host ""
}

$AppHtmlPath = Join-Path $RepoRoot "dist\app.html"
$LibIndexPath = Join-Path $RepoRoot "lib\index.js"
$LibClientPath = Join-Path $RepoRoot "lib\client.js"

if (-not $SkipBuild) {
  $needsUi = -not (Test-Path $AppHtmlPath)
  $needsDsh = (-not (Test-Path $LibIndexPath)) -or (-not (Test-Path $LibClientPath))

  if ($needsUi -or $needsDsh) {
    Push-Location $RepoRoot
    try {
      if (-not (Test-Path (Join-Path $RepoRoot "node_modules"))) {
        Write-Host "==> Installing build dependencies..." -ForegroundColor Cyan
        npm install --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) {
          throw "npm install failed with exit code $LASTEXITCODE"
        }
      }

      if ($needsUi) {
        Write-Host "==> Building UI bundle (dist/app.html)..." -ForegroundColor Cyan
        npm run build:ui
        if ($LASTEXITCODE -ne 0) {
          throw "npm run build:ui failed with exit code $LASTEXITCODE"
        }
      }

      if ($needsDsh) {
        Write-Host "==> Building DSH Cordis bundles (lib/index.js + lib/client.js)..." -ForegroundColor Cyan
        node scripts/build-dsh.mjs
        if ($LASTEXITCODE -ne 0) {
          throw "node scripts/build-dsh.mjs failed with exit code $LASTEXITCODE"
        }
      }
    } finally {
      Pop-Location
    }
  }
}

$missingArtifacts = @()
foreach ($artifact in @($AppHtmlPath, $LibIndexPath, $LibClientPath)) {
  if (-not (Test-Path $artifact)) {
    $missingArtifacts += $artifact
  }
}
if ($missingArtifacts.Count -gt 0) {
  throw "Missing required build artifact(s): $($missingArtifacts -join ', '). Run 'npm run build' and 'node scripts/build-dsh.mjs' first."
}

$ResolvedDshCli = Resolve-DshCliPath -ExplicitPath $DshCli
if (-not $ResolvedDshCli) {
  Write-Host ""
  Write-Host "[!] Could not auto-detect the DeepSeek Harness CLI (dsh.cmd)." -ForegroundColor Yellow
  Write-Host "    Option 1: Pass -DshCli explicitly:" -ForegroundColor Gray
  Write-Host "              .\scripts\install-dsh.ps1 -DshCli 'C:\Path\To\resources\runtime\cli\bin\dsh.cmd'" -ForegroundColor Gray
  Write-Host "    Option 2: Install in-app via DeepSeek Harness -> Plugins -> Add local plugin:" -ForegroundColor Gray
  Write-Host "              file:$RepoRoot" -ForegroundColor Gray
  exit 1
}

$FileSpec = "file:$RepoRoot"
Write-Host "==> Registering plugin via DSH CLI..." -ForegroundColor Cyan
Write-Host "    CLI:  $ResolvedDshCli" -ForegroundColor Gray
Write-Host "    Spec: $FileSpec" -ForegroundColor Gray

$prevEap = $ErrorActionPreference
$ErrorActionPreference = "Continue"
try {
  & $ResolvedDshCli plugin --profile $Profile add $FileSpec
  $dshExit = $LASTEXITCODE
} finally {
  $ErrorActionPreference = $prevEap
}

if ($dshExit -ne 0) {
  Write-Host ""
  Write-Host "[!] DSH CLI exited with code $dshExit." -ForegroundColor Yellow
  Write-Host "    Troubleshooting tips:" -ForegroundColor Yellow
  Write-Host "    1. Quit DeepSeek Harness Desktop completely (including system tray) and re-run .\scripts\install-dsh.ps1" -ForegroundColor Gray
  Write-Host "    2. Or open DeepSeek Harness Desktop -> Plugins UI -> add local package:" -ForegroundColor Gray
  Write-Host "       $FileSpec" -ForegroundColor Gray
  exit $dshExit
}

Write-Host ""
Write-Host "Done! wechat-newsstand (海马体居委会) has been added to DSH profile '$Profile'." -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Relaunch DeepSeek Harness Desktop (if it was already open)." -ForegroundColor Gray
Write-Host "  2. Click '海马体居委会' directly in the Left Sidebar (zero-chat persistent panel)." -ForegroundColor Gray
Write-Host "  3. Inside any chat session, you can also open '海马体居委会' from the Right Sidebar tab guide." -ForegroundColor Gray

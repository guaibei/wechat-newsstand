# Windows one-command installer for wechat-newsstand (Antigravity MCP App Plugin)
$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = Resolve-Path (Join-Path $ScriptDir "..")
$TargetDir = Join-Path $env:USERPROFILE ".gemini\config\plugins\wechat-newsstand"

Write-Host "==> Installing wechat-newsstand to $TargetDir" -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null

$Items = @("plugin.json", "mcp_config.json", "package.json", "README.md", "LICENSE", "assets", "examples", "src", "scripts", "skills", "dist")
foreach ($item in $Items) {
  $srcPath = Join-Path $RepoRoot $item
  if (Test-Path $srcPath) {
    $dstPath = Join-Path $TargetDir $item
    # Remove existing item first so PowerShell never nests a folder inside itself (e.g. src\src)
    if (Test-Path $dstPath) {
      Remove-Item -Recurse -Force $dstPath
    }
    Copy-Item -Recurse -Force $srcPath $dstPath
  }
}

Push-Location $TargetDir
try {
  Write-Host "==> Installing production dependencies..." -ForegroundColor Cyan
  npm install --omit=dev --no-audit --no-fund
  if (-not (Test-Path (Join-Path $TargetDir "dist\app.html"))) {
    Write-Host "==> Building UI bundle..." -ForegroundColor Cyan
    npm install --no-audit --no-fund
    npm run build:ui
  }
} finally {
  Pop-Location
}

Write-Host ""
Write-Host "Done! Open Antigravity -> Plugins -> enable 'wechat-newsstand' (海马体居委会)." -ForegroundColor Green
Write-Host "Tip: Click '海马体居委会' in the left sidebar or side-pane '+' menu to open." -ForegroundColor Gray

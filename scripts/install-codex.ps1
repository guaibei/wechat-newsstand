# Windows installer for wechat-newsstand (Codex Plugin / MCP + Skill)
# Safe by design: never touches auth.json / mailbox secrets or kills running apps.
[CmdletBinding()]
param(
  [string]$CodexHome = "",
  [ValidateSet("plugin", "mcp")]
  [string]$Mode = "plugin",
  [string]$CodexCli = "",
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RepoRoot = (Resolve-Path (Join-Path $ScriptDir "..")).Path.TrimEnd('\', '/')

function Resolve-CodexHomeDir {
  param([string]$ExplicitHome)

  if ($ExplicitHome) {
    return $ExplicitHome
  }
  if ($env:CODEX_HOME) {
    return $env:CODEX_HOME
  }

  return Join-Path $env:USERPROFILE ".codex"
}

function Test-CodexPluginSupport {
  param([string]$CliPath)

  if (-not $CliPath) {
    return $false
  }

  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    $pluginHelp = & $CliPath plugin --help 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0 -or ($pluginHelp -notmatch '\badd\b')) {
      return $false
    }
    $mktHelp = & $CliPath plugin marketplace --help 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0 -or ($mktHelp -notmatch '\badd\b')) {
      return $false
    }
    return $true
  } catch {
    return $false
  } finally {
    $ErrorActionPreference = $prevEap
  }
}

function Resolve-CodexCliPath {
  param(
    [string]$ExplicitPath,
    [string]$CodexHomeDir,
    [switch]$PreferPluginSupport
  )

  if ($ExplicitPath) {
    if (Test-Path $ExplicitPath) {
      return (Resolve-Path $ExplicitPath).Path
    }
    throw "Specified -CodexCli not found: $ExplicitPath"
  }

  $candidates = New-Object System.Collections.Generic.List[string]

  $cmd = Get-Command codex -ErrorAction SilentlyContinue
  if ($cmd -and $cmd.Source -and (Test-Path $cmd.Source)) {
    $candidates.Add((Resolve-Path $cmd.Source).Path)
  }

  # Windows Store / MSIX Codex Desktop (preferred over older AppData bin caches)
  try {
    $appxPkgs = Get-AppxPackage -Name "OpenAI.Codex*" -ErrorAction SilentlyContinue
    if (-not $appxPkgs) {
      $appxPkgs = Get-AppxPackage -Name "*Codex*" -ErrorAction SilentlyContinue
    }
    if ($appxPkgs) {
      $sortedPkgs = $appxPkgs | Sort-Object -Property @{
        Expression = {
          try { [version]$_.Version } catch { [version]"0.0.0.0" }
        }
      } -Descending
      foreach ($pkg in $sortedPkgs) {
        if ($pkg.InstallLocation) {
          $resCli = Join-Path $pkg.InstallLocation "app\resources\codex.exe"
          if (Test-Path $resCli) {
            $candidates.Add((Resolve-Path $resCli).Path)
          }
        }
      }
    }
  } catch {
    # Get-AppxPackage may be unavailable in restricted environments
  }

  if ($CodexHomeDir) {
    $sandboxCli = Join-Path $CodexHomeDir ".sandbox-bin\codex.exe"
    if (Test-Path $sandboxCli) {
      $candidates.Add((Resolve-Path $sandboxCli).Path)
    }
  }

  foreach ($staticPath in @(
    (Join-Path $env:APPDATA "npm\codex.cmd"),
    (Join-Path $env:LOCALAPPDATA "Programs\Codex\codex.exe")
  )) {
    if ($staticPath -and (Test-Path $staticPath)) {
      $candidates.Add((Resolve-Path $staticPath).Path)
    }
  }

  $localOpenAiBin = Join-Path $env:LOCALAPPDATA "OpenAI\Codex\bin"
  if (Test-Path $localOpenAiBin) {
    $binExes = Get-ChildItem -Path $localOpenAiBin -Filter "codex.exe" -Recurse -ErrorAction SilentlyContinue |
      Sort-Object LastWriteTime -Descending
    foreach ($exe in $binExes) {
      $candidates.Add($exe.FullName)
    }
  }

  $unique = @($candidates | Select-Object -Unique)
  if ($unique.Count -eq 0) {
    return $null
  }

  if ($PreferPluginSupport) {
    foreach ($cand in $unique) {
      if (Test-CodexPluginSupport -CliPath $cand) {
        return $cand
      }
    }
  }

  return $unique[0]
}

function Copy-NewsstandSkill {
  param([string]$HomeDir)

  $srcSkill = Join-Path $RepoRoot "skills\wechat-newsstand\SKILL.md"
  if (-not (Test-Path $srcSkill)) {
    Write-Host "[Notice] Skill source not found at $srcSkill; skipping skill copy." -ForegroundColor Yellow
    return
  }

  $dstSkillDir = Join-Path $HomeDir "skills\wechat-newsstand"
  $dstSkill = Join-Path $dstSkillDir "SKILL.md"
  New-Item -ItemType Directory -Force -Path $dstSkillDir | Out-Null
  Copy-Item -Force $srcSkill $dstSkill
  Write-Host "==> Installed Codex skill: $dstSkill" -ForegroundColor Green
}

$ResolvedCodexHome = Resolve-CodexHomeDir -ExplicitHome $CodexHome
$env:CODEX_HOME = $ResolvedCodexHome
New-Item -ItemType Directory -Force -Path $ResolvedCodexHome | Out-Null

Write-Host "==> Installing wechat-newsstand (海马体居委会) for Codex..." -ForegroundColor Cyan
Write-Host "    Repository: $RepoRoot" -ForegroundColor Gray
Write-Host "    CODEX_HOME: $ResolvedCodexHome" -ForegroundColor Gray
Write-Host "    Requested:  $Mode" -ForegroundColor Gray

$AppHtmlPath = Join-Path $RepoRoot "dist\app.html"
$DistServerPath = Join-Path $RepoRoot "dist\server.mjs"
$BuildServerScript = Join-Path $RepoRoot "scripts\build-server.mjs"

if (-not $SkipBuild) {
  $needsUi = -not (Test-Path $AppHtmlPath)
  $needsServer = (-not (Test-Path $DistServerPath)) -and (Test-Path $BuildServerScript)

  if ($needsUi -or $needsServer) {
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

      if ($needsServer) {
        Write-Host "==> Building bundled MCP server (dist/server.mjs)..." -ForegroundColor Cyan
        node scripts/build-server.mjs
        if ($LASTEXITCODE -ne 0) {
          throw "node scripts/build-server.mjs failed with exit code $LASTEXITCODE"
        }
      }
    } finally {
      Pop-Location
    }
  }
}

$ServerEntry = $DistServerPath
if (-not (Test-Path $ServerEntry)) {
  $FallbackServer = Join-Path $RepoRoot "src\server.mjs"
  if (Test-Path $FallbackServer) {
    Write-Host "[Notice] dist/server.mjs not found; falling back to src/server.mjs." -ForegroundColor Yellow
    $ServerEntry = $FallbackServer
  } else {
    throw "Neither dist/server.mjs nor src/server.mjs was found under $RepoRoot."
  }
}

$ResolvedCodexCli = Resolve-CodexCliPath -ExplicitPath $CodexCli -CodexHomeDir $ResolvedCodexHome -PreferPluginSupport:($Mode -eq "plugin")
if ($ResolvedCodexCli) {
  Write-Host "    Codex CLI:  $ResolvedCodexCli" -ForegroundColor Gray
}
$EffectiveMode = $Mode

if ($EffectiveMode -eq "plugin") {
  $hasPluginManifest = (Test-Path (Join-Path $RepoRoot ".codex-plugin\plugin.json")) -and (Test-Path (Join-Path $RepoRoot ".agents\plugins\marketplace.json"))
  if (-not $ResolvedCodexCli) {
    Write-Host "[Notice] 'codex' CLI not found; falling back to MCP + Skill installation." -ForegroundColor Yellow
    $EffectiveMode = "mcp"
  } elseif (-not $hasPluginManifest) {
    Write-Host "[Notice] Codex plugin marketplace manifest not found in repo; falling back to MCP + Skill mode." -ForegroundColor Yellow
    $EffectiveMode = "mcp"
  } elseif (-not (Test-CodexPluginSupport -CliPath $ResolvedCodexCli)) {
    Write-Host "[Notice] Installed 'codex' CLI does not support 'plugin marketplace add' / 'plugin add'; falling back to MCP + Skill mode." -ForegroundColor Yellow
    $EffectiveMode = "mcp"
  }
}

if ($EffectiveMode -eq "plugin") {
  Write-Host "==> Registering local Codex plugin marketplace..." -ForegroundColor Cyan
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    & $ResolvedCodexCli plugin marketplace add $RepoRoot
    $mktExit = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prevEap
  }

  if ($mktExit -ne 0) {
    Write-Host "[Notice] 'codex plugin marketplace add' exited with code $mktExit; falling back to MCP + Skill registration..." -ForegroundColor Yellow
    $EffectiveMode = "mcp"
  } else {
    Write-Host "==> Installing and enabling Codex plugin 'wechat-newsstand@wechat-newsstand-marketplace'..." -ForegroundColor Cyan
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      & $ResolvedCodexCli plugin add wechat-newsstand@wechat-newsstand-marketplace
      $pluginExit = $LASTEXITCODE
    } finally {
      $ErrorActionPreference = $prevEap
    }

    if ($pluginExit -ne 0) {
      Write-Host "[Notice] 'codex plugin add' exited with code $pluginExit; falling back to MCP + Skill registration..." -ForegroundColor Yellow
      $EffectiveMode = "mcp"
    } else {
      Write-Host "==> Installed & enabled Codex plugin 'wechat-newsstand@wechat-newsstand-marketplace'" -ForegroundColor Green
    }
  }
}

if ($EffectiveMode -eq "mcp") {
  Copy-NewsstandSkill -HomeDir $ResolvedCodexHome

  if ($ResolvedCodexCli) {
    Write-Host "==> Registering MCP server via 'codex mcp add'..." -ForegroundColor Cyan
    $prevEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
      & $ResolvedCodexCli mcp add wechat-newsstand -- node $ServerEntry
      $mcpExit = $LASTEXITCODE
    } finally {
      $ErrorActionPreference = $prevEap
    }

    if ($mcpExit -ne 0) {
      Write-Host ""
      Write-Host "[Notice] 'codex mcp add' returned code $mcpExit (it may already be registered)." -ForegroundColor Yellow
      Write-Host "         To replace an existing entry, run:" -ForegroundColor Gray
      Write-Host "         codex mcp remove wechat-newsstand; codex mcp add wechat-newsstand -- node `"$ServerEntry`"" -ForegroundColor Gray
    } else {
      Write-Host "==> Registered MCP server 'wechat-newsstand' -> node $ServerEntry" -ForegroundColor Green
    }
  } else {
    $tomlServerPath = $ServerEntry.Replace('\', '\\')
    Write-Host ""
    Write-Host "[Notice] 'codex' CLI was not found on PATH." -ForegroundColor Yellow
    Write-Host "         Add the following block to $(Join-Path $ResolvedCodexHome 'config.toml') manually (no secrets modified):" -ForegroundColor Gray
    Write-Host ""
    Write-Host "[mcp_servers.wechat-newsstand]" -ForegroundColor White
    Write-Host 'command = "node"' -ForegroundColor White
    Write-Host "args = [`"$tomlServerPath`"]" -ForegroundColor White
    Write-Host ""
  }
}

Write-Host ""
Write-Host "Done! wechat-newsstand (海马体居委会) is ready for Codex." -ForegroundColor Green
Write-Host "2-Step Pin Tip:" -ForegroundColor Cyan
Write-Host "  1. Open Codex -> in the Left Sidebar click 'More' / 'Customize sidebar' and Pin '海马体居委会' (enable it in Plugins first if installed via marketplace)." -ForegroundColor Gray
Write-Host "  2. Or inside any conversation, click '+' in the Right Side Panel to open and dock '海马体居委会' alongside your chat." -ForegroundColor Gray

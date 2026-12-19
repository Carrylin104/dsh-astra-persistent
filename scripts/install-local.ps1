<#
.SYNOPSIS
  Build and install `dsh-astra-persistent` into your local DeepSeek Harness (DSH) profile.

.EXAMPLE
  .\scripts\install-local.ps1
  .\scripts\install-local.ps1 -Profile web
  .\scripts\install-local.ps1 -PatchOnly
#>
[CmdletBinding()]
param(
  [string]$Profile = "web",
  [switch]$PatchOnly,
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
$ProjectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path

Write-Host "[dsh-astra-persistent] Project root: $ProjectRoot" -ForegroundColor Cyan

if (-not $SkipBuild) {
  Write-Host "[dsh-astra-persistent] Building server & Web UI bundles..." -ForegroundColor Cyan
  & npm.cmd run --prefix $ProjectRoot build
  if ($LASTEXITCODE -ne 0) {
    throw "Build failed with exit code $LASTEXITCODE"
  }
}

$PatchFile = Join-Path $ProjectRoot "cordis.patch.yml"

if ($PatchOnly) {
  Write-Host ""
  Write-Host "Zero-install preview command:" -ForegroundColor Green
  Write-Host "  npx @deepseek-ai/dsh@latest web --patch `"$PatchFile`"" -ForegroundColor White
  exit 0
}

$dshCmd = Get-Command dsh -ErrorAction SilentlyContinue
$LinkSpec = "link:$ProjectRoot"

Write-Host "[dsh-astra-persistent] Installing into DSH profile '$Profile' via $LinkSpec ..." -ForegroundColor Cyan

if ($null -ne $dshCmd) {
  & dsh plugin --profile $Profile add $LinkSpec
} else {
  Write-Host "[dsh-astra-persistent] Global 'dsh' binary not found in PATH; using 'npx @deepseek-ai/dsh@latest'..." -ForegroundColor Yellow
  & npx.cmd -y @deepseek-ai/dsh@latest plugin --profile $Profile add $LinkSpec
}

if ($LASTEXITCODE -ne 0) {
  Write-Host ""
  Write-Host "Installation command exited with code $LASTEXITCODE." -ForegroundColor Yellow
  Write-Host "You can also test immediately without modifying your profile:" -ForegroundColor Cyan
  Write-Host "  npx @deepseek-ai/dsh@latest web --patch `"$PatchFile`"" -ForegroundColor White
  exit $LASTEXITCODE
}

Write-Host ""
Write-Host "[dsh-astra-persistent] Installed successfully!" -ForegroundColor Green
Write-Host "Start DSH Web UI with:" -ForegroundColor Cyan
Write-Host "  npx @deepseek-ai/dsh@latest web" -ForegroundColor White
Write-Host "Then click the violet '∞' button in the composer or run '/persistent start 1h <goal>'." -ForegroundColor Gray

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.IO.Compression.FileSystem

$manifest = Get-Content -Raw (Join-Path $PSScriptRoot 'manifest.json') | ConvertFrom-Json
$ver = $manifest.version
$dist = Join-Path $PSScriptRoot 'dist'
if (!(Test-Path $dist)) { New-Item -ItemType Directory -Path $dist | Out-Null }
$outZip = Join-Path $dist "cadence-v$ver.zip"
if (Test-Path $outZip) { Remove-Item $outZip -Force }

$stage = Join-Path $dist '_stage'
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Path $stage | Out-Null

$files = @('manifest.json', 'background.js', 'bg.js', 'palette.js', 'styles.js', 'content.js')
foreach ($f in $files) {
  Copy-Item (Join-Path $PSScriptRoot $f) (Join-Path $stage $f)
}
Copy-Item (Join-Path $PSScriptRoot 'icons') (Join-Path $stage 'icons') -Recurse

[System.IO.Compression.ZipFile]::CreateFromDirectory($stage, $outZip, [System.IO.Compression.CompressionLevel]::Optimal, $false)
Remove-Item $stage -Recurse -Force
Write-Host "Built Chrome Web Store package: $outZip"

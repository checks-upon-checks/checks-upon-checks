# Renders tools/share-image/<Name>.html to site/<Name>.png at 1200x630 with headless Chrome.
# Usage (from anywhere): pwsh -File tools/share-image/render.ps1 [-Name og-copywriting]
param([ValidateSet('og', 'og-copywriting')][string]$Name = 'og')
$ErrorActionPreference = 'Stop'
$here = $PSScriptRoot
$src = Join-Path $here "$Name.html"
$out = [IO.Path]::GetFullPath((Join-Path $here "..\..\site\$Name.png"))
$chrome = @(
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
  "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $chrome) { throw 'Chrome not found' }
$url = 'file:///' + ($src -replace '\\', '/')
$profile = Join-Path $env:TEMP ('og-render-' + [guid]::NewGuid())
& $chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
  --user-data-dir="$profile" --window-size=1200,630 --virtual-time-budget=3000 `
  --screenshot="$out" $url 2>$null | Out-Null
Remove-Item -Recurse -Force $profile -ErrorAction SilentlyContinue
# The wooden desk makes a heavy PNG, and some apps skip a heavy link preview: 256 colours bring it down.
if ($Name -eq 'og') {
  if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { throw 'ffmpeg not found: og.png is too heavy without it' }
  $small = "$out.small.png"
  & ffmpeg -v error -y -i $out -vf 'split[a][b];[a]palettegen=max_colors=256[p];[b][p]paletteuse=dither=none' $small
  Move-Item -Force $small $out
}
$f = Get-Item $out
"wrote $($f.FullName) ($($f.Length) bytes)"

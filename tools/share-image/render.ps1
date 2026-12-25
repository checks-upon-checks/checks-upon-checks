# Renders tools/share-image/<Name>.html to site/<Name>.png at 1200x630 with headless Chrome.
# The old picture is replaced only after every step has worked.
# Usage, from the repository root: pwsh -File tools/share-image/render.ps1 [-Name og-copywriting | og-home | og-design-pass]
param([ValidateSet('og', 'og-copywriting', 'og-home', 'og-design-pass')][string]$Name = 'og')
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
$id = [guid]::NewGuid()
$profile = Join-Path $env:TEMP "og-render-$id"
# Drawn beside the old picture, so the last step is a rename on the same drive.
$new = "$out.$id.new.png"
$small = "$out.$id.small.png"
try {
  & $chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
    --user-data-dir="$profile" --window-size=1200,630 --virtual-time-budget=3000 `
    --screenshot="$new" $url 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $new)) { throw "Chrome drew no picture; $Name.png is unchanged" }
  # The wooden desk makes a heavy PNG, and some apps skip a heavy link preview: 256 colours bring it down.
  if ($Name -ne 'og-copywriting') {
    if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { throw "ffmpeg not found; $Name.png is unchanged (too heavy without it)" }
    & ffmpeg -v error -y -i $new -vf 'split[a][b];[a]palettegen=max_colors=256[p];[b][p]paletteuse=dither=none' $small
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path $small)) { throw "ffmpeg failed; $Name.png is unchanged" }
    Move-Item -Force $small $new
  }
  Move-Item -Force $new $out
} finally {
  Remove-Item -Recurse -Force $profile, $new, $small -ErrorAction SilentlyContinue
}
$f = Get-Item $out
"wrote $($f.FullName) ($($f.Length) bytes)"

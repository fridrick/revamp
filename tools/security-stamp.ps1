# Security stamp: run from the site root AFTER every content edit, stamp.js and seo-stamp.ps1.
#   powershell -ExecutionPolicy Bypass -File tools/security-stamp.ps1
# For every page it (idempotently):
#   * replaces inline onerror handlers with data-fallback="remove" (inline handlers are blocked by the CSP)
#   * adds rel="noopener noreferrer" to target="_blank" links
#   * writes a <!-- fct-security --> block right after <head>: Content-Security-Policy meta with SHA-256
#     hashes of every inline script (no 'unsafe-inline' for scripts), referrer policy, and assets/fct-security.js
# Inline scripts change the hash when edited, so re-run this script after editing any inline <script>.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$enc = New-Object System.Text.UTF8Encoding($false)
$sha = [Security.Cryptography.SHA256]::Create()

$pages = @(Get-ChildItem -Path $root -Filter *.html -File) + @(Get-ChildItem -Path (Join-Path $root 'industries') -Filter *.html -File)
$report = @()
foreach ($f in $pages) {
  $raw = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8)
  $hasBom = [IO.File]::ReadAllBytes($f.FullName)[0] -eq 0xEF
  $html = $raw -replace [regex]::Escape([string][char]0xFEFF), ''
  $nested = $f.DirectoryName -ne $root
  $prefix = if ($nested) { '../' } else { '' }

  # remove any previous block
  $html = [regex]::Replace($html, '[ \t]*<!-- fct-security -->[\s\S]*?<!-- end-fct-security -->\r?\n?', '')

  # inline handlers / link hardening
  $html = $html.Replace(' onerror="this.remove()"', ' data-fallback="remove"')
  $html = [regex]::Replace($html, '<a\b([^>]*?)\btarget="_blank"([^>]*)>', {
    param($m)
    $all = $m.Value
    if ($all -match '\brel="') { if ($all -notmatch 'noopener') { $all = [regex]::Replace($all, '\brel="([^"]*)"', 'rel="$1 noopener noreferrer"') } }
    else { $all = $all.Substring(0, $all.Length - 1) + ' rel="noopener noreferrer">' }
    $all
  })

  # hashes of executable inline scripts (LF-normalised, as the HTML parser does)
  $hashes = New-Object System.Collections.Generic.List[string]
  foreach ($m in [regex]::Matches($html, '<script\b([^>]*)>([\s\S]*?)</script>')) {
    $attrs = $m.Groups[1].Value
    if ($attrs -match '\bsrc=') { continue }
    if ($attrs -match 'type="(?!module|text/javascript)[^"]*"') { continue }   # ld+json etc. are data, not executed
    $body = $m.Groups[2].Value -replace "`r`n", "`n" -replace "`r", "`n"
    if (-not $body.Trim()) { continue }
    $h = [Convert]::ToBase64String($sha.ComputeHash($enc.GetBytes($body)))
    $tok = "'sha256-$h'"
    if (-not $hashes.Contains($tok)) { $hashes.Add($tok) }
  }

  $hc = ($html -match "<form\b")
  $hcH = if ($hc) { " https://hcaptcha.com https://*.hcaptcha.com" } else { "" }
  $csp = @(
    "default-src 'self'",
    ("script-src 'self' " + ($hashes -join ' ') + $(if ($hc) { " https://web3forms.com" } else { "" }) + $hcH).Trim(),
    ("style-src 'self' 'unsafe-inline' https://fonts.googleapis.com" + $hcH),
    "font-src 'self' https://fonts.gstatic.com data:",
    ("img-src 'self' data: https://i.ytimg.com https://fridrickcybertech.com" + $(if ($html -match "assets\.zyrosite\.com") { " https://assets.zyrosite.com" } else { "" })),
    "connect-src 'self' https:",
    "form-action 'self' https:",
    "base-uri 'self'",
    "object-src 'none'",
    $(if ($hc) { "frame-src" + $hcH } else { "frame-src 'none'" }),
    "manifest-src 'self'",
    "media-src 'self'"
  ) -join '; '


  $block = "  <!-- fct-security -->`n  <meta http-equiv=`"Content-Security-Policy`" content=`"$csp`">`n  <meta name=`"referrer`" content=`"strict-origin-when-cross-origin`">`n  <script defer src=`"${prefix}assets/fct-security.js`"></script>`n  <script defer src=`"${prefix}assets/fct-dial.js`"></script>`n  <!-- end-fct-security -->`n"

  # insert after <head> (and after the 404 base script, which must stay first)
  $eb = [regex]::Match($html, '<head>\s*<script id="error-base">[\s\S]*?</script>')
  if ($eb.Success) { $at = $eb.Index + $eb.Length } else { $at = $html.IndexOf('<head>') + 6 }
  if ($at -lt 6) { Write-Host "NO <head>: $($f.Name)"; continue }
  $html = $html.Substring(0, $at) + "`n" + $block + $html.Substring($at)

  if ($hasBom) { $html = [char]0xFEFF + $html }
  [IO.File]::WriteAllText($f.FullName, $html, $enc)
  $report += ('{0,-36} inline-script-hashes={1}' -f ($f.FullName.Substring($root.Length + 1)), $hashes.Count)
}
$report

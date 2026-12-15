# Publishes blog posts.
# Put a content-only file in /posts (see posts/README.md), then run this script (or tools/publish-blog.bat).
# It generates: en/<name>.html (full page with header, footer, recent posts), assets/news-data.js
# (the index that drives News & Insights), news-insights.html and the sitemap entries.
# ASCII only in this file on purpose (Windows PowerShell 5.1 reads scripts as ANSI).
$ErrorActionPreference = 'Stop'
$root = (Get-Location).Path
if (-not (Test-Path "$root/webinars.html")) { throw 'Run this from the site root (the folder that contains index.html).' }
$enc = New-Object System.Text.UTF8Encoding($false)
$site = 'https://fridrickcybertech.com/'
function Esc($s) { [System.Net.WebUtility]::HtmlEncode($s) }
function Strip($s) { [System.Net.WebUtility]::HtmlDecode(([regex]::Replace($s, '<[^>]+>', ' ') -replace '\s+', ' ').Trim()) }

# Scope a blog's own <style> so it cannot restyle the site header/footer: every selector gets the prefix.
function Scope-Css($css, $scope) {
  $css = [regex]::Replace($css, '(?s)/\*.*?\*/', '')
  $out = New-Object System.Text.StringBuilder; $i = 0
  while ($i -lt $css.Length) {
    $j = $css.IndexOf([char]123, $i); if ($j -lt 0) { break }
    $sel = $css.Substring($i, $j - $i).Trim(); $d = 1; $k = $j + 1
    while ($k -lt $css.Length -and $d -gt 0) { $c = $css[$k]; if ($c -eq [char]123) { $d++ } elseif ($c -eq [char]125) { $d-- }; $k++ }
    $inner = $css.Substring($j + 1, $k - $j - 2); $i = $k
    if ($sel -match '^@(media|supports)') { [void]$out.Append($sel + '{' + (Scope-Css $inner $scope) + '}') }
    elseif ($sel.StartsWith('@')) { [void]$out.Append($sel + '{' + $inner + '}') }
    else {
      $parts = foreach ($s1 in ($sel -split ',')) { $s1 = $s1.Trim(); if (-not $s1) { continue }
        if ($s1 -match '^(html|body|:root)$') { $scope } elseif ($s1 -match '^(html|body|:root)\s+(.+)$') { "$scope " + $Matches[2] } else { "$scope $s1" } }
      $inner = [regex]::Replace($inner, 'font-family\s*:[^;}]*;?', '')   # the site uses one typeface
      [void]$out.Append(($parts -join ',') + '{' + $inner + '}')
    }
  }
  $out.ToString()
}
# Image paths: a bare file name means assets/blog/<name>
function Norm-Img($u) { if (-not $u -or $u -match '^(https?:|data:)') { return $u }; $u = $u -replace '^(\.\./|\./)+', ''; if ($u -notmatch '/') { $u = 'assets/blog/' + $u }; $u }
$script:imgHosts = @()

# ---- page shell taken from webinars.html (so header/footer always match the site)
$shell = [IO.File]::ReadAllText("$root/webinars.html", $enc).TrimStart([char]0xFEFF)
$hs = $shell.IndexOf('<header class="site-header"'); $he = $shell.IndexOf('</header>') + 9
$me = $shell.IndexOf('</main>') + 7
$headTop = $shell.Substring(0, $hs)
$headerHtml = $shell.Substring($hs, $he - $hs)
$tail = $shell.Substring($me)
function Fix-Paths($h, $p) { if (-not $p) { return $h }
  [regex]::Replace($h, '(href|src)="(?!https?:|#|mailto:|tel:|/|data:)([^"]*)"', { param($m) $m.Groups[1].Value + '="' + $p + $m.Groups[2].Value + '"' }) }

function Page($file, $prefix, $title, $desc, $canon, $isPost, $slug, $ogImage, $mainHtml, $ld, $current) {
  $title = $title.Replace('&', '&amp;')
  $h = $headTop
  if ($script:imgHosts.Count) { $h = $h.Replace('https://i.ytimg.com', 'https://i.ytimg.com ' + ($script:imgHosts -join ' ')) }
  $h = [regex]::Replace($h, '<title>.*?</title>', [System.Text.RegularExpressions.MatchEvaluator] { param($m) '<title>' + $title + '</title>' })
  $h = [regex]::Replace($h, '(<meta name="description" content=")[^"]*', { param($m) $m.Groups[1].Value + $desc })
  $h = $h.Replace('content="noindex,follow"', 'content="index,follow"')
  $h = $h.Replace('https://fridrickcybertech.com/webinars.html', $canon)
  $h = [regex]::Replace($h, '(og:title|twitter:title)" content="[^"]*', { param($m) $m.Groups[1].Value + '" content="' + $title })
  $h = [regex]::Replace($h, '(og:description|twitter:description)" content="[^"]*', { param($m) $m.Groups[1].Value + '" content="' + $desc })
  if ($ogImage) { $h = $h.Replace('https://fridrickcybertech.com/assets/og/fct-default.webp', $ogImage) }
  $h = $h.Replace('<meta property="og:type" content="website">', '<meta property="og:type" content="' + $(if ($isPost) { 'article' } else { 'website' }) + '">')
  $h = Fix-Paths $h $prefix
  $h = $h.Replace('</head>', '<link rel="stylesheet" href="' + $prefix + 'assets/news.css">' + "`n" + '<script type="application/ld+json">' + $ld + '</script>' + $script:pageStyle + "`n</head>")
  $h = $h.Replace('<body>', '<body class="ni-page"' + $(if ($isPost) { ' data-slug="' + $slug + '"' } else { '' }) + '>')
  $hd = $headerHtml -replace ' aria-current="page"', ''
  if ($current) { $hd = $hd.Replace('<a class="mm-item" href="news-insights.html"', '<a class="mm-item" href="news-insights.html" aria-current="page"') }
  $hd = Fix-Paths $hd $prefix
  $t = (Fix-Paths $tail $prefix) -replace ' aria-current="page"', ''
  $t = $t.Replace('</body>', '<script defer src="' + $prefix + 'assets/news-data.js"></script><script defer src="' + $prefix + 'assets/news.js"></script></body>')
  if ($script:pageScript) { $t = $t.Replace('</body>', '<script defer src="' + $prefix + $script:pageScript + '"></script></body>') }
  [IO.File]::WriteAllText("$root/$file", ($h + $hd + "`n  " + (Fix-Paths $mainHtml $prefix) + $t), $enc)
}

# ---- read posts
if (-not (Test-Path "$root/posts")) { New-Item -ItemType Directory "$root/posts" | Out-Null }
if (-not (Test-Path "$root/en")) { New-Item -ItemType Directory "$root/en" | Out-Null }
$posts = @()
foreach ($f in Get-ChildItem "$root/posts" -Filter *.html | Where-Object { $_.Name -notlike '_*' }) {
  $raw = [IO.File]::ReadAllText($f.FullName, $enc).TrimStart([char]0xFEFF)
  $meta = @{}
  $body = $raw
  $mm = [regex]::Match($raw, '^\s*<!--(.*?)-->', 'Singleline')
  if ($mm.Success) {
    foreach ($line in ($mm.Groups[1].Value -split "`n")) { if ($line -match '^\s*([a-zA-Z]+)\s*:\s*(.+?)\s*$') { $meta[$Matches[1].ToLower()] = $Matches[2] } }
    $body = $raw.Substring($mm.Index + $mm.Length)
  }
  $slug = ($f.BaseName.ToLower() -replace '[^a-z0-9]+', '-').Trim('-')
  # A full standalone page (with <html>/<body>, its own <style> and <script>) is also accepted
  $full = [bool]($body -match '(?is)<html[\s>]|<body[\s>]')
  $pStyle = ''; $pJs = ''; $cssImg = $null
  if ($full) {
    $doc = $body
    $t0 = [regex]::Match($doc, '(?is)<title>(.*?)</title>')
    if ($t0.Success -and -not $meta['title']) { $meta['title'] = [regex]::Replace((Strip $t0.Groups[1].Value), '\s*[|\-]\s*(Fridrick|FCT).*$', '', 'IgnoreCase') }
    $d0 = [regex]::Match($doc, '(?is)<meta\s+name="description"\s+content="([^"]*)"')
    if ($d0.Success -and -not $meta['summary']) { $meta['summary'] = [System.Net.WebUtility]::HtmlDecode($d0.Groups[1].Value) }
    $c0 = [regex]::Match($doc, '(?is)class="[^"]*(?:eyebrow|badge)[^"]*"[^>]*>(.*?)</')
    if ($c0.Success -and -not $meta['category']) { $meta['category'] = Strip $c0.Groups[1].Value }
    $m1 = [regex]::Match($doc, '(?is)property="article:published_time"\s+content="([^"]+)"'); if ($m1.Success -and -not $meta['date']) { $meta['date'] = $m1.Groups[1].Value }
    $css = ''; foreach ($sm in [regex]::Matches($doc, '(?is)<style[^>]*>(.*?)</style>')) { $css += $sm.Groups[1].Value + "`n" }
    if ($css) { $pStyle = '<style>' + (Scope-Css $css '.fct-post') + '</style>' }
    $cu = [regex]::Match($css, "url\(\s*['""]?([^'"")\s]+)['""]?\s*\)"); if ($cu.Success) { $cssImg = $cu.Groups[1].Value }
    foreach ($jm in [regex]::Matches($doc, '(?is)<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>(.*?)</script>')) { $pJs += $jm.Groups[1].Value + "`n" }
    $bm = [regex]::Match($doc, '(?is)<body[^>]*>(.*)</body>')
    $inner = $(if ($bm.Success) { $bm.Groups[1].Value } else { $doc })
    $inner = [regex]::Replace($inner, '(?is)<script\b.*?</script>', '')
    $inner = [regex]::Replace($inner, '(?is)<(/?)main\b', '<$1div')
    $inner = [regex]::Replace($inner, '(?is)(<img\b[^>]*?\ssrc=")([^"]+)(")', { param($m) $m.Groups[1].Value + (Norm-Img $m.Groups[2].Value) + $m.Groups[3].Value })
    $body = $inner
  }
  # title
  $title = $meta['title']
  $h1 = [regex]::Match($body, '<h1[^>]*>(.*?)</h1>', 'Singleline')
  if ($h1.Success -and $full -and -not $title) { $title = Strip $h1.Groups[1].Value }
  if ($h1.Success -and -not $full) { if (-not $title) { $title = Strip $h1.Groups[1].Value }; $body = $body.Remove($h1.Index, $h1.Length) }
  if (-not $title) { $title = (Get-Culture).TextInfo.ToTitleCase(($f.BaseName -replace '[-_]+', ' ')) }
  # image: front matter, else the first <img> in the body (lifted out of the body)
  $img = $meta['image']
  $alt = ''
  if ($full -and -not $img) { $im0 = [regex]::Match($body, '(?is)<img\s[^>]*?src="([^"]+)"'); if ($im0.Success) { $img = $im0.Groups[1].Value } elseif ($cssImg) { $img = $cssImg } }
  if (-not $img -and -not $full) {
    $im = [regex]::Match($body, '(<figure[^>]*>\s*)?<img\s[^>]*?src="([^"]+)"[^>]*>(\s*<figcaption[^>]*>(.*?)</figcaption>)?(\s*</figure>)?', 'Singleline')
    if ($im.Success) { $img = $im.Groups[2].Value; $alt = Strip $im.Groups[4].Value; $body = $body.Remove($im.Index, $im.Length) }
  }
  $img = Norm-Img $img
  # date: front matter, else the commit that added the file, else the file time
  $pub = $null
  if ($meta['date']) { $d = $meta['date']; if ($d -notmatch '(Z|[+-]\d\d:?\d\d)$') { $d += ' +05:30' }; $pub = [datetimeoffset]::Parse($d, [Globalization.CultureInfo]::InvariantCulture) }
  if (-not $pub) { try { $g = (& git log --diff-filter=A --format=%aI -- ("posts/" + $f.Name) 2>$null | Select-Object -Last 1); if ($g) { $pub = [datetimeoffset]::Parse($g) } } catch {} }
  if (-not $pub) { $pub = [datetimeoffset]$f.LastWriteTime }
  $pubIso = $pub.ToOffset([timespan]'05:30:00').ToString("yyyy-MM-dd'T'HH:mm:ssK")
  $words = ((Strip $body) -split ' ').Count
  $read = [math]::Max(1, [int][math]::Ceiling($words / 200))
  $sum = $meta['summary']
  if (-not $sum) { $p1 = [regex]::Match($body, '<p[^>]*>(.*?)</p>', 'Singleline'); if ($p1.Success) { $sum = Strip $p1.Groups[1].Value; if ($sum.Length -gt 170) { $sum = $sum.Substring(0, 170); $sum = $sum.Substring(0, $sum.LastIndexOf(' ')) + '...' } } }
  $cat = $(if ($meta['category']) { $meta['category'] } else { 'Insights' })
  $feat = 0; if ($meta['featured']) { [void][int]::TryParse($meta['featured'], [ref]$feat) }
  $posts += [pscustomobject]@{ slug = $slug; title = $title; sum = $sum; cat = $cat; pub = $pubIso; read = $read; img = $img; alt = $alt; feat = $feat; body = $body; full = $full; style = $pStyle; js = $pJs }
}
$posts = @($posts | Sort-Object pub -Descending)
# remote image hosts used by posts must be allowed by each page's Content-Security-Policy
$script:imgHosts = @($posts | ForEach-Object { ([string]$_.img + ' ' + $_.body) } | ForEach-Object { [regex]::Matches($_, '(?:src="|url\(\s*[''"]?|^)(https://[^/"''\s)]+)') } | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique)

# ---- article pages
$keep = @{}
foreach ($p in $posts) {
  $keep["$($p.slug).html"] = $true
  $dt = [datetimeoffset]::Parse($p.pub)
  $pretty = $dt.ToString('d MMM yyyy, h:mm tt', [Globalization.CultureInfo]'en-IN') + ' IST'
  $canon = $site + 'en/' + $p.slug + '.html'
  $imgAbs = $null; if ($p.img) { $imgAbs = $(if ($p.img -match '^https?:') { $p.img } else { $site + $p.img }) }
  $ldo = [ordered]@{ '@context' = 'https://schema.org'; '@type' = 'BlogPosting'; headline = $p.title; description = $p.sum; datePublished = $p.pub; dateModified = $p.pub; inLanguage = 'en-IN'; mainEntityOfPage = $canon
    author = @{ '@type' = 'Organization'; name = 'FRIDRICK CYBER TECH' }; publisher = @{ '@type' = 'Organization'; name = 'FRIDRICK CYBER TECH'; url = $site } }
  if ($imgAbs) { $ldo['image'] = $imgAbs }
  $ld = ($ldo | ConvertTo-Json -Compress -Depth 5)
  $fig = ''
  if ($p.img) {
    $src = $(if ($p.img -match '^https?:') { $p.img } else { '../' + $p.img })
    $cap = $(if ($p.alt) { '<figcaption>' + (Esc $p.alt) + '</figcaption>' } else { '' })
    $fig = '<figure class="ni-hero-img"><img src="' + $src + '" alt="' + (Esc $(if ($p.alt) { $p.alt } else { $p.title })) + '" loading="eager">' + $cap + '</figure>'
  }
  $script:pageStyle = ''; $script:pageScript = ''
  if ($p.full) {
    $script:pageStyle = $p.style
    if ($p.js.Trim()) { [IO.File]::WriteAllText("$root/assets/blog/$($p.slug).post.js", $p.js, $enc); $script:pageScript = "assets/blog/$($p.slug).post.js" }
    $main = @"
<main id="main">
    <div class="fct-post">
$($p.body)
    </div>
    <section class="ni-wrap ni-rel ni-rel--full" id="niRel" aria-labelledby="niRelH"><h2 class="ni-label" id="niRelH">Recent posts</h2><div class="ni-grid"></div><p style="margin-top:20px"><a href="news-insights.html" style="color:#0f6f6f;font-weight:600">View all articles</a></p></section>
  </main>
"@
  } else {
  $main = @"
<main id="main">
    <section class="rz-hero ni-rzhero" id="hero" aria-labelledby="rz-h"><div class="fx-wrap rz-grid" style="grid-template-columns:1fr"><div>
      <nav class="rz-crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="news-insights.html">News &amp; Insights</a><span aria-hidden="true">/</span><span>$(Esc $p.cat)</span></nav>
      <h1 class="rz-title" id="rz-h">$(Esc $p.title)</h1>
      <p class="rz-lead">$(Esc $p.sum)</p>
      <p class="ni-meta ni-meta--dk"><time datetime="$($p.pub)">$pretty</time> &middot; $($p.read) min read &middot; FRIDRICK CYBER TECH</p>
    </div></div></section>
    <article class="ni-wrap ni-post ni-artbody">
      $fig
      <div class="ni-prose">
$($p.body)
      </div>
      <aside class="ni-end"><strong>Working through this in your own business?</strong>Talk with an FCT advisor about how it applies to your review or board cycle. <a href="contact.html">Contact FCT</a></aside>
      <section class="ni-rel" id="niRel" aria-labelledby="niRelH"><h2 class="ni-label" id="niRelH">Recent posts</h2><div class="ni-grid"></div><p style="margin-top:20px"><a href="news-insights.html" style="color:#0f6f6f;font-weight:600">View all articles</a></p></section>
    </article>
  </main>
"@
  }
  Page "en/$($p.slug).html" '../' ($p.title + ' | FCT News & Insights') (Esc $p.sum) $canon $true $p.slug $imgAbs $main $ld $false
}
$script:pageStyle = ""; $script:pageScript = ""
foreach ($old in Get-ChildItem "$root/assets/blog" -Filter *.post.js) { if (-not $keep.ContainsKey(($old.Name -replace "\.post\.js$", ".html"))) { Remove-Item $old.FullName } }
foreach ($old in Get-ChildItem "$root/en" -Filter *.html) { if (-not $keep.ContainsKey($old.Name)) { Remove-Item $old.FullName; Write-Host "removed stale en/$($old.Name)" } }

# ---- index data used by News & Insights (newest first)
$items = foreach ($p in $posts) {
  $o = [ordered]@{ slug = $p.slug; title = $p.title; summary = $p.sum; category = $p.cat; published = $p.pub; read = $p.read }
  if ($p.img) { $o['image'] = $p.img }
  if ($p.feat -gt 0) { $o['rank'] = $p.feat }
  $o
}
$json = ConvertTo-Json -InputObject @($items) -Depth 4
$js = "/* GENERATED by tools/build-news.ps1 from /posts. Do not edit by hand. */`nwindow.FCT_NEWS = { posts: $json };`n"
[IO.File]::WriteAllText("$root/assets/news-data.js", $js, $enc)

# ---- listing page
$ld2 = ([ordered]@{ '@context' = 'https://schema.org'; '@type' = 'CollectionPage'; name = 'News & Insights'; url = $site + 'news-insights.html'; description = 'Articles from FRIDRICK CYBER TECH on board cyber-risk reporting, cyber risk quantification and enterprise trust.'; inLanguage = 'en-IN'; isPartOf = @{ '@type' = 'WebSite'; name = 'FRIDRICK CYBER TECH'; url = $site } } | ConvertTo-Json -Compress -Depth 5)
$list = ($posts | ForEach-Object { '<li><a href="en/' + $_.slug + '.html">' + (Esc $_.title) + '</a></li>' }) -join ''
$main2 = @"
<main id="main">
    <section class="rz-hero ni-rzhero" id="hero" aria-labelledby="niH"><div class="fx-wrap rz-grid" style="grid-template-columns:1fr"><div>
      <nav class="rz-crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><span>News &amp; Insights</span></nav>
      <h1 class="rz-title" id="niH">News &amp; Insights</h1>
      <p class="rz-lead">Perspectives from FRIDRICK CYBER TECH on board reporting, cyber risk quantification and enterprise trust readiness. The newest article always appears first.</p>
      <div class="ni-tools"><input class="ni-search" id="niSearch" type="search" placeholder="Search articles" aria-label="Search articles" autocomplete="off"><div class="ni-chips" id="niChips" role="group" aria-label="Filter by topic"></div></div>
    </div></div></section>
    <section class="ni-sec" id="niRoot" data-base="en/" aria-label="Articles">
      <div class="ni-wrap">
        <noscript><ul>$list</ul></noscript>
        <div id="niLatest" aria-live="polite"></div>
        <div class="ni-cols">
          <div><h2 class="ni-label">All articles</h2><div class="ni-grid" id="niGrid"></div><button class="ni-more" id="niMore" type="button" hidden>Load more articles</button></div>
          <aside class="ni-side">
            <div class="ni-box" id="niTopBox"><h2>Featured</h2><p class="ni-note" id="niTopMonth"></p><ol class="ni-top" id="niTop"></ol></div>
            <div class="ni-cta"><h2>Talk to an advisor</h2><p>Bring a buyer questionnaire, a board request or a risk question. We will tell you where to start.</p><a href="contact.html">Contact FCT</a></div>
          </aside>
        </div>
      </div>
    </section>
  </main>
"@
Page 'news-insights.html' '' 'News & Insights on Cyber Risk and Enterprise Trust | FCT' 'Articles from FRIDRICK CYBER TECH on board cyber-risk reporting, cyber risk quantification, buyer security reviews and enterprise trust readiness.' ($site + 'news-insights.html') $false '' $null $main2 $ld2 $true

# ---- sitemap
$sm = [IO.File]::ReadAllText("$root/sitemap.xml", $enc)
$sm = [regex]::Replace($sm, '\s*<url><loc>https://fridrickcybertech\.com/(en/[^<]*|news-insights\.html)</loc>.*?</url>', '')
$add = "`n  <url><loc>${site}news-insights.html</loc><lastmod>$($posts[0].pub.Substring(0,10))</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>"
foreach ($p in $posts) { $add += "`n  <url><loc>${site}en/$($p.slug).html</loc><lastmod>$($p.pub.Substring(0,10))</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>" }
$sm = $sm.Replace('</urlset>', $add.TrimStart("`n") + "`n</urlset>")
[IO.File]::WriteAllText("$root/sitemap.xml", $sm, $enc)
Write-Host "Published $($posts.Count) posts. Newest: $($posts[0].title) ($($posts[0].pub))"

# Regenerates SEO / AEO / JSON-LD for every page except index.html and 404.html,
# plus sitemap.xml, robots.txt, llms.txt and pages.json.
# Usage (from the site root):  powershell -ExecutionPolicy Bypass -File tools/seo-stamp.ps1
# Data lives in tools/seo-data.json. Title and description are read from each page's own <head>.
# Idempotent: safe to re-run. This file is ASCII only on purpose (Windows PowerShell 5.1 reads it as ANSI).
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$site = 'https://fridrickcybertech.com/'
$today = (Get-Date).ToString('yyyy-MM-dd')
$utf8 = New-Object System.Text.UTF8Encoding($false)
$dec = { param($s) [System.Net.WebUtility]::HtmlDecode($s) }
$esc = { param($s) ([System.Net.WebUtility]::HtmlEncode($s)) }
$flat = { param($s) ((& $dec ($s -replace '<[^>]+>', '')) -replace '\s+', ' ').Trim() }
$data = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'seo-data.json'), $utf8) | ConvertFrom-Json
$brand = @($data.brandKeywords)
$oldManifest = [IO.File]::ReadAllText((Join-Path $root 'pages.json'), $utf8).TrimStart([char]0xFEFF) | ConvertFrom-Json
$image = $site + 'assets/og/fct-default.webp'

$whoA = 'FRIDRICK CYBER TECH (FCT) is a cybersecurity advisory firm that helps founders, CTOs, CFOs and first-time CISOs at funded startups and scaling businesses prepare for enterprise security reviews, buyer due diligence and board scrutiny. FCT turns cyber risk into financial exposure and clear leadership decisions.'
$certA = 'No. FCT does not issue SOC 2, ISO 27001 or other certifications. Independent examiners decide assurance outcomes. FCT also does not replace security operations or enterprise control platforms.'
$contactA = 'Use the contact form at ' + $site + 'contact.html. The form states a response within one business day.'

$org = [ordered]@{
  '@type' = 'Organization'; '@id' = $site + '#org'; name = 'FRIDRICK CYBER TECH'
  alternateName = [object[]]@('FCT', 'Fredrick Cyber Tech', 'Frederick Cyber Tech', 'Fridrick Cybertech')
  url = $site; logo = ($site + 'assets/image-1.png'); image = $image
  description = $whoA
  founder = [ordered]@{ '@type' = 'Person'; name = 'Fridrick Charles' }
  award = 'Startup Clarity Challenge Award 2026'
  slogan = 'Ready for enterprise trust.'
  knowsAbout = [object[]]@('Cyber risk quantification', 'Enterprise security reviews', 'Buyer security questionnaires', 'Investor cyber due diligence', 'Board cyber risk reporting', 'Cyber risk advisory', 'Cyber financial exposure')
  knowsLanguage = 'en-IN'
  contactPoint = [ordered]@{ '@type' = 'ContactPoint'; contactType = 'customer support'; url = ($site + 'contact.html'); availableLanguage = 'English' }
}
$website = [ordered]@{ '@type' = 'WebSite'; '@id' = $site + '#website'; url = $site; name = 'FRIDRICK CYBER TECH'; alternateName = 'FCT'; inLanguage = 'en-IN'; publisher = [ordered]@{ '@id' = $site + '#org' } }

$summary = @()
foreach ($rel in $data.pages.PSObject.Properties.Name) {
  $meta = $data.pages.$rel
  $file = Join-Path $root $rel
  if (-not (Test-Path $file)) { Write-Warning "missing $rel"; continue }
  $bytes = [IO.File]::ReadAllBytes($file)
  $bom = ($bytes.Length -gt 2 -and $bytes[0] -eq 239 -and $bytes[1] -eq 187)
  $html = [IO.File]::ReadAllText($file, $utf8)
  $prefix = '../' * (($rel -split '/').Count - 1)
  $url = $site + $rel

  $hm = [regex]::Match($html, '<!-- fct-head -->([\s\S]*?)<!-- end-fct-head -->')
  if (-not $hm.Success) { Write-Warning "no fct-head in $rel"; continue }
  $oldHead = $hm.Groups[1].Value
  $titleRaw = [regex]::Match($oldHead, '<title>([\s\S]*?)</title>').Groups[1].Value.Trim()
  $descRaw = [regex]::Match($oldHead, 'name="description"\s+content="([^"]*)"').Groups[1].Value -replace '\s+', ' '
  $title = & $dec $titleRaw
  $desc = & $dec $descRaw
  $shortName = ($title -split '\|')[0].Trim()
  $h1 = & $flat ([regex]::Match($html, '<h1\b[^>]*>([\s\S]*?)</h1>').Groups[1].Value)

  # keywords: page specific first, then brand variants, de-duplicated
  $kw = New-Object System.Collections.Generic.List[string]
  foreach ($k in (@($meta.keywords) + $brand)) { if ($k -and -not ($kw | Where-Object { $_ -ieq $k })) { $kw.Add($k) } }

  # ---- FAQ: visible <details> Q&As, pre-existing body FAQPage JSON-LD, then the AEO quick answers
  $faq = New-Object System.Collections.Generic.List[object]
  $seen = @{}
  $addQ = { param($q, $a) $key = $q.ToLower(); if ($q -and $a -and -not $seen.ContainsKey($key)) { $seen[$key] = 1; $faq.Add([ordered]@{ '@type' = 'Question'; name = $q; acceptedAnswer = [ordered]@{ '@type' = 'Answer'; text = $a } }) } }
  $mainPart = [regex]::Match($html, '<main\b[\s\S]*?</main>').Value
  foreach ($d in [regex]::Matches($mainPart, '<details[^>]*>\s*<summary[^>]*>([\s\S]*?)</summary>\s*<p>([\s\S]*?)</p>')) {
    $q = & $flat $d.Groups[1].Value
    if ($q.EndsWith('?')) { & $addQ $q (& $flat $d.Groups[2].Value) }
  }
  $bodyLd = [regex]::Match($html, '\s*<script\s+type="application/ld\+json">\s*\{"@context": "https://schema.org", "@type": "FAQPage"[\s\S]*?</script>')
  if ($bodyLd.Success) {
    $j = ([regex]::Match($bodyLd.Value, '>\s*(\{[\s\S]*\})\s*</script>').Groups[1].Value) | ConvertFrom-Json
    foreach ($e in $j.mainEntity) { & $addQ $e.name $e.acceptedAnswer.text }
    $html = $html.Replace($bodyLd.Value, '')
  }
  $aeo = @(
    @($meta.question, $desc),
    @('Who is FRIDRICK CYBER TECH?', $whoA),
    @('Does FRIDRICK CYBER TECH issue SOC 2 or ISO 27001 certifications?', $certA),
    @('How can I contact FRIDRICK CYBER TECH?', $contactA)
  )
  foreach ($p in $aeo) { & $addQ $p[0] $p[1] }

  # ---- breadcrumb from the page's own crumb nav
  $crumbs = New-Object System.Collections.Generic.List[object]
  $crumbs.Add([ordered]@{ '@type' = 'ListItem'; position = 1; name = 'Home'; item = $site })
  $cm = [regex]::Match($html, '<nav class="rz-crumb"[\s\S]*?</nav>')
  if ($cm.Success) {
    foreach ($a in [regex]::Matches($cm.Value, '<a href="([^"#]+)"[^>]*>([\s\S]*?)</a>')) {
      $tgt = [IO.Path]::GetFullPath((Join-Path (Split-Path $file) $a.Groups[1].Value))
      $nm = & $flat $a.Groups[2].Value
      if ($nm -ne 'Home' -and (Test-Path $tgt)) {
        $crumbs.Add([ordered]@{ '@type' = 'ListItem'; position = $crumbs.Count + 1; name = $nm; item = ($site + (($tgt.Substring($root.Length + 1)) -replace '\\', '/')) })
      }
    }
  }
  $crumbs.Add([ordered]@{ '@type' = 'ListItem'; position = $crumbs.Count + 1; name = $shortName; item = $url })

  # ---- JSON-LD graph
  $pageTypes = @('WebPage')
  if ($meta.schema -in 'AboutPage', 'ContactPage', 'CollectionPage') { $pageTypes = @($meta.schema) }
  if ($faq.Count -gt 0) { $pageTypes += 'FAQPage' }
  $page = [ordered]@{
    '@type' = [object[]]$pageTypes; '@id' = $url + '#page'; url = $url; name = $title; headline = $h1; description = $desc
    keywords = ($kw -join ', '); inLanguage = 'en-IN'; dateModified = $today
    isPartOf = [ordered]@{ '@id' = $site + '#website' }; about = [ordered]@{ '@type' = 'Thing'; name = $meta.topic }
    publisher = [ordered]@{ '@id' = $site + '#org' }; primaryImageOfPage = [ordered]@{ '@type' = 'ImageObject'; url = $image }
    breadcrumb = [ordered]@{ '@id' = $url + '#breadcrumbs' }
    speakable = [ordered]@{ '@type' = 'SpeakableSpecification'; cssSelector = [object[]]@('h1') }
  }
  if ($faq.Count -gt 0) { $page['mainEntity'] = [object[]]$faq.ToArray() }
  $graph = New-Object System.Collections.Generic.List[object]
  $graph.Add($org); $graph.Add($website); $graph.Add($page)
  $graph.Add([ordered]@{ '@type' = 'BreadcrumbList'; '@id' = $url + '#breadcrumbs'; itemListElement = [object[]]$crumbs.ToArray() })
  $prov = [ordered]@{ '@id' = $site + '#org' }
  switch ($meta.schema) {
    'Service' { $graph.Add([ordered]@{ '@type' = 'Service'; '@id' = $url + '#service'; name = $shortName; serviceType = $meta.topic; description = $desc; provider = $prov; url = $url; inLanguage = 'en-IN'; keywords = ($kw -join ', ') }) }
    'WebApplication' { $graph.Add([ordered]@{ '@type' = 'WebApplication'; '@id' = $url + '#app'; name = $shortName; url = $url; description = $desc; applicationCategory = 'BusinessApplication'; browserRequirements = 'Requires JavaScript'; publisher = $prov }) }
    'SoftwareApplication' { $graph.Add([ordered]@{ '@type' = 'SoftwareApplication'; '@id' = $url + '#app'; name = 'CAOS'; alternateName = 'Cyber Risk Advisory Operating System'; url = $url; description = $desc; applicationCategory = 'BusinessApplication'; publisher = $prov }) }
    'PodcastSeries' { $graph.Add([ordered]@{ '@type' = 'PodcastSeries'; '@id' = $url + '#series'; name = $shortName; url = $url; description = $desc; inLanguage = 'en-IN'; publisher = $prov }) }
  }
  $ld = (([ordered]@{ '@context' = 'https://schema.org'; '@graph' = [object[]]$graph.ToArray() }) | ConvertTo-Json -Depth 14 -Compress) -replace '</', '<\/'

  # ---- head block
  $kept = $oldHead
  $kept = [regex]::Replace($kept, '<title>[\s\S]*?</title>', '')
  $kept = [regex]::Replace($kept, '<meta\b[^>]*>', '')
  $kept = [regex]::Replace($kept, '<link\b[^>]*rel="(canonical|alternate|sitemap|manifest)"[^>]*>', '')
  $kept = [regex]::Replace($kept, '<link\b[^>]*href="[^"]*"[^>]*rel="(canonical|alternate|sitemap|manifest)"[^>]*>', '')
  $kept = [regex]::Replace($kept, '<script\b[^>]*application/ld\+json[\s\S]*?</script>', '')
  $kept = [regex]::Replace($kept, '(\r?\n)\s*(\r?\n)+', "`n").Trim()
  $m = { param($n, $v) '  <meta name="' + $n + '" content="' + (& $esc $v) + '">' }
  $p = { param($n, $v) '  <meta property="' + $n + '" content="' + (& $esc $v) + '">' }
  $lines = @(
    '  <title>' + (& $esc $title) + '</title>',
    (& $m 'description' $desc),
    (& $m 'keywords' ($kw -join ', ')),
    (& $m 'robots' 'index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1'),
    (& $m 'googlebot' 'index,follow,max-snippet:-1,max-image-preview:large,max-video-preview:-1'),
    (& $m 'bingbot' 'index,follow,max-snippet:-1,max-image-preview:large'),
    (& $m 'author' 'FRIDRICK CYBER TECH'),
    (& $m 'application-name' 'FRIDRICK CYBER TECH'),
    (& $m 'subject' $meta.topic),
    (& $m 'coverage' 'Worldwide'),
    '  <link rel="canonical" href="' + $url + '">',
    '  <link rel="alternate" hreflang="en-IN" href="' + $url + '">',
    '  <link rel="alternate" hreflang="en" href="' + $url + '">',
    '  <link rel="alternate" hreflang="x-default" href="' + $url + '">',
    '  <link rel="alternate" type="text/plain" href="' + $prefix + 'llms.txt" title="FRIDRICK CYBER TECH summary for AI assistants">',
    '  <link rel="sitemap" type="application/xml" href="' + $prefix + 'sitemap.xml">',
    '  <link rel="manifest" href="' + $prefix + 'site.webmanifest">',
    (& $p 'og:type' 'website'), (& $p 'og:site_name' 'FRIDRICK CYBER TECH'), (& $p 'og:locale' 'en_IN'),
    (& $p 'og:title' $title), (& $p 'og:description' $desc), (& $p 'og:url' $url), (& $p 'og:image' $image),
    (& $p 'og:image:width' '1200'), (& $p 'og:image:height' '630'), (& $p 'og:image:alt' 'FRIDRICK CYBER TECH'),
    (& $m 'twitter:card' 'summary_large_image'), (& $m 'twitter:title' $title), (& $m 'twitter:description' $desc), (& $m 'twitter:image' $image),
    '  <script type="application/ld+json">' + $ld + '</script>'
  )
  $newHead = "<!-- fct-head -->`n" + ($lines -join "`n") + "`n  " + $kept + "`n  <!-- end-fct-head -->"
  $html = $html.Remove($hm.Index, $hm.Length).Insert($hm.Index, $newHead)

  # ---- visible AEO block (plain markup so crawlers and readers both see it)
  $dl = ($aeo | ForEach-Object { '<div><dt>' + (& $esc $_[0]) + '</dt><dd>' + (& $esc $_[1]) + '</dd></div>' }) -join "`n"
  $block = "<!-- fct-aeo -->`n<section class=`"fct-aeo`" id=`"quick-answers`" aria-labelledby=`"fct-aeo-h`">`n<div class=`"fx-wrap`">`n<h2 id=`"fct-aeo-h`">Quick answers</h2>`n<dl>`n$dl`n</dl>`n</div>`n</section>`n<!-- end-fct-aeo -->`n"
  $html = [regex]::Replace($html, '<!-- fct-aeo -->[\s\S]*?<!-- end-fct-aeo -->\s*', '')
  # Quick answers block intentionally no longer inserted (removed from the site by request)

  [IO.File]::WriteAllText($file, $html, (New-Object System.Text.UTF8Encoding($bom)))
  $summary += [pscustomobject]@{ rel = $rel; title = $title; desc = $desc; topic = $meta.topic; kw = $kw.Count; faq = $faq.Count; priority = $meta.priority; url = $url }
}

# ---- pages.json (kept in sync with what exists; index and 404 entries untouched)
$pj = [ordered]@{ siteUrl = $site; pages = [ordered]@{} }
foreach ($n in 'index.html') { $pj.pages[$n] = $oldManifest.pages.$n }
foreach ($s in $summary) { $pj.pages[$s.rel] = [ordered]@{ title = $s.title; description = $s.desc; topic = $s.topic; keywords = [object[]]@($data.pages.($s.rel).keywords); lastModified = $today } }
$pj.pages['404.html'] = $oldManifest.pages.'404.html'
[IO.File]::WriteAllText((Join-Path $root 'pages.json'), ($pj | ConvertTo-Json -Depth 6), $utf8)

# ---- sitemap.xml
$sm = New-Object System.Text.StringBuilder
[void]$sm.AppendLine('<?xml version="1.0" encoding="UTF-8"?>')
[void]$sm.AppendLine('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
[void]$sm.AppendLine('  <url><loc>' + $site + '</loc><lastmod>' + $oldManifest.pages.'index.html'.lastModified + '</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>')
foreach ($s in $summary) { [void]$sm.AppendLine('  <url><loc>' + $s.url + '</loc><lastmod>' + $today + '</lastmod><changefreq>monthly</changefreq><priority>' + $s.priority + '</priority></url>') }
[void]$sm.AppendLine('</urlset>')
[IO.File]::WriteAllText((Join-Path $root 'sitemap.xml'), $sm.ToString(), $utf8)

# ---- robots.txt
$bots = 'Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot', 'YandexBot', 'Baiduspider', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'GoogleOther', 'Applebot-Extended', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'xAI-Bot', 'GrokBot', 'DeepSeekBot', 'Meta-ExternalAgent', 'Amazonbot', 'cohere-ai', 'MistralAI-User', 'YouBot', 'CCBot', 'Bytespider'
$rb = New-Object System.Text.StringBuilder
[void]$rb.AppendLine('# FRIDRICK CYBER TECH - search engines and AI answer engines are welcome on all public pages.')
[void]$rb.AppendLine('User-agent: *'); [void]$rb.AppendLine('Allow: /'); [void]$rb.AppendLine('Disallow: /assets/downloads/'); [void]$rb.AppendLine('')
foreach ($b in $bots) { [void]$rb.AppendLine('User-agent: ' + $b); [void]$rb.AppendLine('Allow: /'); [void]$rb.AppendLine('Disallow: /assets/downloads/'); [void]$rb.AppendLine('') }
[void]$rb.AppendLine('# AI-readable summary: ' + $site + 'llms.txt')
[void]$rb.AppendLine('Sitemap: ' + $site + 'sitemap.xml')
[IO.File]::WriteAllText((Join-Path $root 'robots.txt'), $rb.ToString(), $utf8)

# ---- llms.txt
$groups = [ordered]@{
  'Advisory services' = 'revenue-trust-sprint.html', 'decision-defense.html', 'crq.html', 'caos.html', 'calculator.html'
  'Readiness guides' = 'enterprise-deal-readiness.html', 'investor-board-diligence.html', 'security-readiness.html', 'resources.html'
  'Who FCT helps' = 'startups.html', 'smb.html', 'industries/saas.html', 'industries/fintech.html', 'industries/healthcare.html', 'industries/ai.html', 'industries/manufacturing.html'
  'Evidence and comparison' = 'case-studies.html', 'proof.html', 'comparison.html', 'advisory-faq.html', 'trust-center.html'
  'Company' = 'about.html', 'leadership.html', 'delivery-team.html', 'awards.html', 'careers.html', 'podcast.html', 'contact.html'
}
$by = @{}; foreach ($s in $summary) { $by[$s.rel] = $s }
$L = New-Object System.Text.StringBuilder
[void]$L.AppendLine('# FRIDRICK CYBER TECH (FCT)'); [void]$L.AppendLine('')
[void]$L.AppendLine('> ' + $whoA); [void]$L.AppendLine('')
[void]$L.AppendLine('Also searched as: Fredrick Cyber Tech, Frederick Cyber Tech, Fridrick Cybertech, FREDRICK CYBER TECH, FREDERICK CYBER TECH, FCT. The correct spelling is FRIDRICK CYBER TECH. All spellings refer to the same firm.'); [void]$L.AppendLine('')
[void]$L.AppendLine('Tagline: Ready for enterprise trust.'); [void]$L.AppendLine('Founder: Fridrick Charles'); [void]$L.AppendLine('Recognition: Startup Clarity Challenge Award 2026'); [void]$L.AppendLine('Language: English (en-IN)'); [void]$L.AppendLine('Website: ' + $site); [void]$L.AppendLine('')
[void]$L.AppendLine('## What FCT does')
[void]$L.AppendLine('- Revenue Trust Sprint: entry engagement for a live enterprise security review, buyer questionnaire or investor diligence request; designed to deliver a buyer-ready pack in one to two weeks. Scope and timing are agreed after review.')
[void]$L.AppendLine('- Decision Defense Advisory: ongoing executive cyber-risk governance, reporting and prioritisation. Not a traditional vCISO service.')
[void]$L.AppendLine('- CRQ and Trust Intelligence: scenario-based cyber risk quantification with financial loss ranges and stated assumptions.')
[void]$L.AppendLine('- CAOS: FCT''s Cyber Risk Advisory Operating System for business context, risk scenarios, prioritisation and decision outputs. It complements expert judgment and does not replace security operations.'); [void]$L.AppendLine('')
[void]$L.AppendLine('## What FCT does not do')
[void]$L.AppendLine('- FCT does not issue SOC 2, ISO 27001 or other certifications. Independent examiners decide assurance outcomes.')
[void]$L.AppendLine('- FCT does not replace security operations or enterprise control platforms.')
[void]$L.AppendLine('- Case studies are illustrative and fictional; calculator outputs are indicative estimates, not predictions.'); [void]$L.AppendLine('')
[void]$L.AppendLine('## Who FCT helps')
[void]$L.AppendLine('- B2B SaaS and technology, fintech and payments, healthcare and healthtech, AI and data platforms, manufacturing and industrial')
[void]$L.AppendLine('- Startups and scale-ups facing a first enterprise review; small and mid-sized businesses'); [void]$L.AppendLine('')
[void]$L.AppendLine('## Quick answers')
[void]$L.AppendLine('- Who is FRIDRICK CYBER TECH? A cybersecurity advisory firm that turns cyber risk into financial exposure and clear leadership decisions, for enterprise security reviews, investor diligence and board scrutiny.')
[void]$L.AppendLine('- Does FCT issue SOC 2 or ISO 27001? No. ' + ($certA -replace '^No\. FCT does not issue SOC 2, ISO 27001 or other certifications\. ', ''))
[void]$L.AppendLine('- How do I contact FCT? ' + $contactA); [void]$L.AppendLine('')
[void]$L.AppendLine('## Pages')
[void]$L.AppendLine('- [Home](' + $site + '): ' + $oldManifest.pages.'index.html'.description)
foreach ($g in $groups.Keys) {
  [void]$L.AppendLine(''); [void]$L.AppendLine('### ' + $g)
  foreach ($r in $groups[$g]) { if ($by.ContainsKey($r)) { $s = $by[$r]; [void]$L.AppendLine('- [' + (($s.title -split '\|')[0].Trim()) + '](' + $s.url + '): ' + $s.desc) } }
}
[void]$L.AppendLine(''); [void]$L.AppendLine('## Topics')
[void]$L.AppendLine('enterprise security review, security questionnaire help, buyer due diligence, investor cyber due diligence, board cyber risk reporting, cyber risk quantification (CRQ), FAIR-informed financial exposure, executive cyber-risk advisory, fractional and virtual CISO alternatives, SOC 2 and ISO 27001 readiness questions, startup and SMB security readiness, fintech, healthtech, AI and SaaS security diligence.')
[void]$L.AppendLine(''); [void]$L.AppendLine('## Contact')
[void]$L.AppendLine($contactA)
[IO.File]::WriteAllText((Join-Path $root 'llms.txt'), $L.ToString(), $utf8)

$summary | ForEach-Object { '{0,-36} keywords={1,-3} faq={2}' -f $_.rel, $_.kw, $_.faq }

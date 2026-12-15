# Builds news-insights.html and en/*.html from webinars.html (shell) + article bodies in tools/news-src/*.html
# Run from the site root:  powershell -ExecutionPolicy Bypass -File tools/build-news.ps1
$ErrorActionPreference='Stop'
$root=(Get-Location).Path
$enc=New-Object System.Text.UTF8Encoding($false)
$shell=[IO.File]::ReadAllText("$root/webinars.html",$enc).TrimStart([char]0xFEFF)
$site='https://fridrickcybertech.com/'
$hs=$shell.IndexOf('<header class="site-header"'); $he=$shell.IndexOf('</header>')+9
$ms=$shell.IndexOf('<main id="main">'); $me=$shell.IndexOf('</main>')+7
$headerHtml=$shell.Substring($hs,$he-$hs)
$footStart=$shell.IndexOf('<!-- ============================================================'+"`n"+'     FOOTER')
if($footStart -lt 0){$footStart=$me}
$tail=$shell.Substring($me)
$headTop=$shell.Substring(0,$hs)
function Fix-Paths($h,$p){ if(!$p){return $h}
  [regex]::Replace($h,'(href|src)="(?!https?:|#|mailto:|tel:|/|data:)([^"]*)"',{param($m) $m.Groups[1].Value+'="'+$p+$m.Groups[2].Value+'"'}) }
function Page($file,$depthPrefix,$title,$desc,$canon,$bodyAttr,$mainHtml,$ld,$current){
  $title=$title.Replace("&","&amp;"); $h=$headTop
  $h=[regex]::Replace($h,'<title>.*?</title>',[System.Text.RegularExpressions.MatchEvaluator]{param($m) '<title>'+$title+'</title>'})
  $h=[regex]::Replace($h,'(<meta name="description" content=")[^"]*','${1}'+$desc.Replace('$','$$'))
  $h=$h.Replace('content="noindex,follow"','content="index,follow"')
  $h=[regex]::Replace($h,'https://fridrickcybertech\.com/webinars\.html',$canon)
  $h=[regex]::Replace($h,'(og:title|twitter:title)" content="[^"]*','${1}" content="'+$title.Replace('$','$$'))
  $h=[regex]::Replace($h,'(og:description|twitter:description)" content="[^"]*','${1}" content="'+$desc.Replace('$','$$'))
  $h=$h.Replace('<meta property="og:type" content="website">','<meta property="og:type" content="'+$(if($bodyAttr){'article'}else{'website'})+'">')
  $h=Fix-Paths $h $depthPrefix
  $h=$h.Replace('</head>','<link rel="stylesheet" href="'+$depthPrefix+'assets/news.css">'+"`n"+'<script type="application/ld+json">'+$ld+'</script>'+"`n</head>")
  $h=$h.Replace('<body>','<body class="ni-page"'+$bodyAttr+'>')
  $hd=$headerHtml -replace ' aria-current="page"',''
  if($current){ $hd=[regex]::Replace($hd,'(<a class="mm-item" href="news-insights\.html")','$1 aria-current="page"') }
  $hd=Fix-Paths $hd $depthPrefix
  $t=Fix-Paths $tail $depthPrefix
  $t=$t -replace ' aria-current="page"',''
  $t=$t.Replace('</body>','<script defer src="'+$depthPrefix+'assets/news-data.js"></script><script defer src="'+$depthPrefix+'assets/news.js"></script></body>')
  $out=$h+$hd+"`n  "+$mainHtml+$t
  [IO.File]::WriteAllText("$root/$file",$out,$enc)
}
# ---- load posts from assets/news-data.js
$js=[IO.File]::ReadAllText("$root/assets/news-data.js",$enc)
$posts=@(); foreach($m in [regex]::Matches($js,'\{\s*slug:\s*"([^"]+)",\s*category:\s*"([^"]+)",\s*published:\s*"([^"]+)",\s*read:\s*(\d+)(?:,\s*rank:\s*\d+)?,\s*title:\s*"([^"]+)",\s*summary:\s*"([^"]+)"')){
  $posts+=[pscustomobject]@{slug=$m.Groups[1].Value;cat=$m.Groups[2].Value;pub=$m.Groups[3].Value;read=$m.Groups[4].Value;title=$m.Groups[5].Value;sum=$m.Groups[6].Value}}
if(!(Test-Path "$root/en")){New-Item -ItemType Directory "$root/en"|Out-Null}
foreach($p in $posts){
  $src="$root/tools/news-src/$($p.slug).html"; if(!(Test-Path $src)){Write-Warning "missing $src";continue}
  $body=[IO.File]::ReadAllText($src,$enc)
  $dt=[datetimeoffset]::Parse($p.pub); $pretty=$dt.ToString('d MMM yyyy, h:mm tt',[Globalization.CultureInfo]'en-IN')+' IST'
  $canon=$site+'en/'+$p.slug+'.html'
  $ld=(@{'@context'='https://schema.org';'@type'='BlogPosting';headline=$p.title;description=$p.sum;datePublished=$p.pub;dateModified=$p.pub;inLanguage='en-IN';mainEntityOfPage=$canon;
    author=@{'@type'='Organization';name='FRIDRICK CYBER TECH'};publisher=@{'@type'='Organization';name='FRIDRICK CYBER TECH';url=$site}}|ConvertTo-Json -Compress -Depth 5)
  $main=@"
<main id="main">
    <section class="rz-hero ni-rzhero" id="hero" aria-labelledby="rz-h"><div class="fx-wrap rz-grid" style="grid-template-columns:1fr"><div>
      <nav class="rz-crumb" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="news-insights.html">News &amp; Insights</a><span aria-hidden="true">/</span><span>$($p.cat)</span></nav>
      <h1 class="rz-title" id="rz-h">$($p.title)</h1>
      <p class="rz-lead">$($p.sum)</p>
      <p class="ni-meta ni-meta--dk"><time datetime="$($p.pub)">$pretty</time> &middot; $($p.read) min read &middot; FRIDRICK CYBER TECH</p>
    </div></div></section>
    <article class="ni-wrap ni-post ni-artbody">
      <div class="ni-prose">
$body
      </div>
      <aside class="ni-end"><strong>Working through this in your own business?</strong>Talk with an FCT advisor about how it applies to your review or board cycle. <a href="contact.html">Contact FCT</a></aside>
      <section class="ni-rel" id="niRel" aria-labelledby="niRelH"><h2 class="ni-label" id="niRelH">More from News &amp; Insights</h2><div class="ni-grid"></div><p style="margin-top:20px"><a href="news-insights.html" style="color:#0f6f6f;font-weight:600">View all articles</a></p></section>
    </article>
  </main>
"@
  Page "en/$($p.slug).html" '../' ($p.title+' | FCT News & Insights') $p.sum $canon (' data-slug="'+$p.slug+'"') (Fix-Paths $main '../') $ld $false
}
# ---- listing
$ld2=(@{'@context'='https://schema.org';'@type'='CollectionPage';name='News & Insights';url=$site+'news-insights.html';description='Articles from FRIDRICK CYBER TECH on board cyber-risk reporting, cyber risk quantification and enterprise trust.';inLanguage='en-IN';isPartOf=@{'@type'='WebSite';name='FRIDRICK CYBER TECH';url=$site}}|ConvertTo-Json -Compress -Depth 5)
$list=($posts|Sort-Object pub -Descending|%{'<li><a href="en/'+$_.slug+'.html">'+$_.title+'</a></li>'}) -join ''
$main2=@"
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
Page 'news-insights.html' '' 'News & Insights on Cyber Risk and Enterprise Trust | FCT' 'Articles from FRIDRICK CYBER TECH on board cyber-risk reporting, cyber risk quantification, buyer security reviews and enterprise trust readiness.' ($site+'news-insights.html') '' $main2 $ld2 $true
Write-Host "built $($posts.Count) articles + listing"

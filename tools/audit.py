"""Audit the shipped HTML, discovery files and editorial acceptance thresholds."""
import json
import re
import sys
from pathlib import Path
from collections import Counter
import xml.etree.ElementTree as ET
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/"pages.json").read_text(encoding="utf-8-sig"))
targets={"crq":1400,"methodology":1000,"proof":1400,"security-readiness":900,"industries":900,"resources":900,"insights":900,"case-studies":800,"faq":1100,"advisory-faq":900,"leadership":600,"delivery-team":600,"partners":700,"careers":600,"calculator":900,"contact":700,"trust-center":800,"executive-briefings":900,"enterprise-deal-readiness":1100,"investor-board-diligence":1100}
issues=[];lengths=[];claims=[];titles=[];descriptions=[];urls=set()
normal=lambda s:" ".join(s.split())
for f in manifest["pages"]:
    soup=BeautifulSoup((root/f).read_text(encoding="utf-8"),"html.parser")
    main=soup.main
    text=normal(main.get_text(" ",strip=True))
    title=soup.title.get_text(strip=True);titles.append(title)
    desc=soup.select_one('meta[name=description]')["content"];descriptions.append(desc)
    canonical=soup.select_one('link[rel=canonical]')["href"]
    tags=soup.select('script[type="application/ld+json"]')
    graph=json.loads(tags[0].string)
    questions={normal(q["name"]):normal(q["acceptedAnswer"]["text"]) for node in graph["@graph"] for q in node.get("mainEntity",[]) if isinstance(q,dict) and q.get("@type")=="Question"}
    expected={normal(d.summary.get_text(" ",strip=True)):normal(d.p.get_text(" ",strip=True)) for d in main.select("details") if d.summary and d.p and d.summary.get_text(strip=True).endswith("?")}
    checks={"title":len(soup.select("title"))==1 and len(title)<=60,"description":110<=len(desc)<=160,"language":soup.html.get("lang")=="en-IN","canonical":canonical==manifest["siteUrl"]+("" if f=="index.html" else f),"one H1":len(main.select("h1"))==1,"schema":len(tags)==1 and graph["@context"]=="https://schema.org" and not re.search(r'"@type"\s*:\s*"(AggregateRating|Review)"',tags[0].string),"FAQ parity":questions==expected,"preview":all(soup.select_one(sel) for sel in ['meta[property="og:title"]','meta[property="og:image"]','meta[name="twitter:card"]']),"boilerplate":"Structured around your organisation" not in text}
    issues += [f+" / "+k for k,v in checks.items() if not v]
    if f!="404.html":urls.add(canonical)
    goal=1100 if f.startswith("industries/") else targets.get(Path(f).stem,0)
    count=len(text.split())
    if goal and count<goal:lengths.append(f"{f} | {count} | {goal}")
    for part in main.select("p,li,h1,h2,h3,blockquote,span.number"):
        line=normal(part.get_text(" ",strip=True))
        if re.search(r'[$\u20b9]\s*\d|\d+\s*%|guarantee|24/7|certified|\d+.{0,4}(weeks?|days?)\b|case study',line,re.I):claims.append(f"{f} | {line}")
for field,arr in [("title",titles),("description",descriptions)]:
    issues.extend("Duplicate "+field+": "+s for s,n in Counter(arr).items() if n>1)
listed={node.text for node in ET.parse(root/"sitemap.xml").findall(".//{*}loc")}
if urls!=listed:issues.append("Sitemap URL mismatch")
if manifest["siteUrl"]+"sitemap.xml" not in (root/"robots.txt").read_text():issues.append("Missing sitemap in robots.txt")
if "--claims" in sys.argv:
    (root/"qa/claims-review.txt").write_text("\n".join(claims)+"\n",encoding="utf-8")
    print(f"{len(claims)} claim passages flagged for editorial review.")
else:
    report=f"{len(titles)} pages. {len(issues)} metadata or schema issues. {len(urls)} indexable URLs.\n"+"\n".join(issues)+"\n\nBelow editorial minimum (page | actual | target)\n"+"\n".join(lengths)+"\n"
    (root/"qa/seo-audit.txt").write_text(report,encoding="utf-8");print(report)
    sys.exit(int(bool(issues or lengths)))

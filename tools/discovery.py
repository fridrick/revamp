"""Generate discovery files and structured data from the visible page content."""
import json
import re
import xml.etree.ElementTree as ET
from datetime import datetime
from pathlib import Path
from urllib.parse import urljoin, urlparse
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / "pages.json").read_text(encoding="utf-8-sig"))
base = manifest["siteUrl"]
sitemap = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
links = []
for filename, meta in manifest["pages"].items():
    path = ROOT / filename
    html = path.read_text(encoding="utf-8")
    soup = BeautifulSoup(html, "html.parser")
    tag = soup.select_one('script[type="application/ld+json"]')
    data = json.loads(tag.string)
    graph = data["@graph"][:3]
    page = graph[2]
    url = page["url"]
    page["dateModified"] = meta["lastModified"]
    page["primaryImageOfPage"] = urljoin(base, "assets/og/fct-default.webp")
    kind = {"about":"AboutPage","contact":"ContactPage","industries":"CollectionPage","resources":"CollectionPage","insights":"CollectionPage","executive-briefings":"CollectionPage"}.get(path.stem,"WebPage")
    page["@type"] = kind
    org = {"@id":base+"#org"}
    if filename not in ("index.html","404.html"):
        crumb = soup.select_one("main .breadcrumb")
        if crumb is None:
            prefix = "../"*(len(Path(filename).parts)-1)
            title = meta["title"].split("|")[0].strip()
            nav = f'<nav class="breadcrumb" aria-label="Breadcrumb"><a href="{prefix}index.html">Home</a><span>/</span>{title}</nav>'
            html = re.sub(r'(<main\b[^>]*>[\s\S]*?<div class="container"[^>]*>)',lambda m:m[0]+nav,html,count=1)
            crumb = BeautifulSoup(html,"html.parser").select_one("main .breadcrumb")
        if crumb:
            items=[{"@type":"ListItem","position":i+1,"name":name,"item":link} for i,(name,link) in enumerate([(a.get_text(" ",strip=True),urljoin(url,a["href"])) for a in crumb.select("a[href]")]+[(crumb.get_text(" ",strip=True).split("/")[-1].strip(),url)])]
            graph.append({"@type":"BreadcrumbList","@id":url+"#breadcrumbs","itemListElement":items})
            page["breadcrumb"]={"@id":url+"#breadcrumbs"}
    faq=[]
    for el in soup.select("main details"):
        q=el.find("summary"); a=el.find("p")
        if q and a and q.get_text(strip=True).endswith("?"):
            faq.append({"@type":"Question","name":q.get_text(" ",strip=True),"acceptedAnswer":{"@type":"Answer","text":" ".join(a.stripped_strings)}})
    if faq:
        page["@type"]=[kind,"FAQPage"];page["mainEntity"]=faq
    if path.stem in ("revenue-trust-sprint","decision-defense","crq"):
        graph.append({"@type":"Service","@id":url+"#service","name":meta["title"].split("|")[0].strip(),"serviceType":meta["topic"],"description":meta["description"],"provider":org,"url":url})
    if path.stem in ("calculator","podcast"):
        graph.append({"@type":"WebApplication" if path.stem=="calculator" else "PodcastSeries","name":meta["title"].split("|")[0].strip(),"url":url,"publisher":org,"description":meta["description"]})
    if path.stem=="caos":
        page["about"]={"@type":"Thing","name":"CAOS","description":"FCT's advisory operating system supports risk decisions. It does not replace SIEM, EDR or GRC tools."}
    for a in soup.select('.download-result a[href*="downloads/"]'):
        resource=urljoin(url,a["href"])
        dest=(path.parent/a["href"]).resolve()
        if dest.suffix==".html" and dest.exists():
            guide=BeautifulSoup(dest.read_text(encoding="utf-8"),"html.parser")
            graph.append({"@type":"DigitalDocument","@id":resource,"url":resource,"name":guide.title.get_text(strip=True),"encodingFormat":"text/html","isAccessibleForFree":True,"publisher":org})
    data["@graph"]=graph
    raw=json.dumps(data,ensure_ascii=False,separators=(",",":")).replace("<",r"\u003c")
    html=re.sub(r'(<script type="application/ld\+json">).*?(</script>)',lambda m:m[1]+raw+m[2],html,flags=re.S)
    path.write_text(html,encoding="utf-8")
    if filename!="404.html":
        entry=ET.SubElement(sitemap,"url")
        ET.SubElement(entry,"loc").text=url
        ET.SubElement(entry,"lastmod").text=meta["lastModified"]
        links.append(f'- [{meta["title"]}]({url}): {meta["description"]}')
ET.indent(sitemap)
ET.ElementTree(sitemap).write(ROOT/"sitemap.xml",encoding="utf-8",xml_declaration=True)
(ROOT/"robots.txt").write_text("User-agent: *\nAllow: /\nDisallow: "+urlparse(base).path+"assets/downloads/_drafts/\nSitemap: "+urljoin(base,"sitemap.xml")+"\n",encoding="utf-8")
(ROOT/"llms.txt").write_text("# FRIDRICK CYBER TECH\n\n> Cyber risk advisory for enterprise security reviews, financial exposure analysis and board decisions. Estimates are illustrative. Buyers and independent assurance providers make their own acceptance decisions.\n\n"+"\n".join(links)+"\n",encoding="utf-8")

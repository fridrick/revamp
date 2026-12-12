# Website update for founder review

## What visitors will see

- Pages share a dark green scroll treatment. The background moves back as visitors scroll up, and people who prefer reduced motion get a static treatment.
- The Business Challenges menu now opens dedicated pages for enterprise deal reviews and investor or board diligence. Executive briefings has its own destination under Insights. These three pages currently contain introductions.
- The Trust Center uses the same menu as the homepage. Visitors can select one of four security topics and follow working links to contact FCT or compare approaches.
- Missing addresses have a branded recovery page with links back into the site.

## What changed behind the scenes

- All 33 pages have individual search titles, descriptions, canonical URLs, structured data and social sharing previews. The configured public address is https://fridrick.github.io/fridrickcybertech/.
- Shared navigation and page metadata can be updated centrally. The site still runs as static HTML.
- The Trust Center HTML went from approximately 1.76 MB to 29 KB by reusing the shared brand assets and moving styles and interactions into separate files.

## What was checked

| Check | Result |
|---|---|
| Local links and assets | 2,361 references checked across 33 pages, zero unresolved |
| Mobile menu, submenu, structured data, heading, page width and script exceptions | 33 pages checked from disk and over local HTTP |
| Responsive appearance | Six representative pages captured at 390, 768 and 1440 px |
| Scroll motion | On those six pages, desktop progress checked at the top, quarter points and bottom in both directions |

[View the six-page visual preview](foundation-preview.jpg). Detailed captures are under `screenshots/after/`. The browser tests used local assets with external HTTPS requests disabled. Lighthouse, frame rate, sampled contrast and layout-shift targets have not yet been certified.

## What comes next

The build brief asks for review after the foundation phase. The next phase covers the full Business Challenge pages, related enquiry forms and downloadable resources. Later phases cover Evidence & Method, executive content, remaining thin pages, search discovery files and final launch checks. This is a local review build.

For a mobile Lighthouse audit, start a local server from the website folder with `python -m http.server 8000 --bind 127.0.0.1`. In a second PowerShell window in that folder run:

```powershell
foreach ($page in 'index','revenue-trust-sprint','industries/saas','proof','insights') {
  $report = $page.Replace('/','-')
  npx --yes lighthouse "http://127.0.0.1:8000/$page.html" --only-categories=performance,accessibility,best-practices,seo --output=html --output-path="./qa/lighthouse-$report.html" --chrome-flags="--headless"
}
```


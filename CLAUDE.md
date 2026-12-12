# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

FRIDRICK CYBER TECH (FCT) is a static cybersecurity risk advisory website: plain HTML/CSS/JS, no framework, no package manager, no bundler. Deploy by publishing the contents of this directory (`FCT-Multipage`) to a static host (GitHub Pages workflow; canonical base URL is `siteUrl` in `pages.json`). Internal QA reports and handover notes (`qa/`, `memory/`, `CHANGES_NEEDING_APPROVAL.md`, etc.) should stay out of the public artifact.

Layout: root `*.html` pages, `industries/*.html` (5 nested pages), `assets/` (all CSS/JS/images/downloads), `tools/` (generators and checks), `pages.json` (page manifest).

## Source of truth: `pages.json` + `tools/stamp.js`

**Do not hand-edit the `<head>` SEO block, header, or footer in individual pages.** `node tools/stamp.js` regenerates them for every page listed in `pages.json`:

- Replaces `<header>…</header>` and `<footer>…</footer>` with `tools/templates/header.html` / `footer.html`, rewriting relative hrefs/srcs for nesting depth and setting `aria-current="page"`.
- Rewrites everything between `<!-- fct-head -->` and `<!-- end-fct-head -->`: title, description, robots, canonical, hreflang, Open Graph/Twitter, JSON-LD graph, manifest, `fct-motion.css`. Title/description come from `pages.json`, so edit them there.
- Injects `fct-motion.js`, adds `defer` to scripts, strips `risk-lines.js`/`decision-sequence.js` from pages that don't use them, and (for `404.html`) injects a `<base>` script.
- Finishes by running `tools/discovery.py`, which regenerates `sitemap.xml`, `llms.txt` and other discovery files from visible page content.

To change nav or footer: edit `tools/templates/*.html`, then run stamp. To add a page: create the HTML, add an entry (`title`, `description`, `topic`, `lastModified`) to `pages.json`, then run stamp. Changing the domain: update `siteUrl` and re-run stamp.

The README/older notes mention `common.html` and a "copy index.html's header to all pages" workflow; neither applies (no `common.html` exists, the templates + stamp replace it).

## SEO, AEO and JSON-LD (tools/seo-stamp.ps1)

Every page except `index.html` and `404.html` gets its head metadata, keywords, JSON-LD graph (Organization, WebSite, page type, BreadcrumbList, FAQPage, plus Service/WebApplication/SoftwareApplication/PodcastSeries where relevant), a visible "Quick answers" block (`<!-- fct-aeo -->`, styled at the end of `assets/fct-motion.css`), `sitemap.xml`, `robots.txt`, `llms.txt` and `pages.json` from **`tools/seo-data.json`** (per-page keywords, schema type, topic, question). Run `powershell -ExecutionPolicy Bypass -File tools/seo-stamp.ps1` from the site root; it needs no Node or Python and is idempotent. Title and description are read from each page's own `<head>`. Add a new page by adding it to `seo-data.json` and re-running. `stamp.js` and `discovery.py` also rewrite the head, sitemap, robots and llms from `pages.json`, so run `seo-stamp.ps1` after them.

## Commands

Python 3 with `beautifulsoup4` is needed for stamp/audit/discovery; Node 18+ for the rest. Browser checks need Playwright and a Chrome: set `PLAYWRIGHT_MODULE` (path to the module if not installed locally) and `CHROME_PATH`. `PYTHON` overrides the interpreter name (default `python`).

```
node tools/stamp.js          # regenerate head/header/footer + sitemap/llms.txt
node tools/check-seo.js      # tools/audit.py: titles, descriptions, URLs, per-page word-count thresholds, discovery files
node tools/check-claims.js   # tools/audit.py --claims: scans for unsupported claims
node tools/check-links.js    # every local href/src and #fragment across pages in pages.json
node tools/check-pages.js    # Playwright over a local server: console errors, layout, nav
node tools/check-forms.js    # Playwright: form validation, disconnected/rejected/accepted paths
node tools/check-foundations.js [--baseline]   # screenshots to qa/screenshots/{before,after} at 390/768/1440
node tools/minify-css.js     # assets/site.css -> assets/site.min.css (needs lightningcss; LIGHTNINGCSS_MODULE)
node tools/export-guides.js  # assets/downloads/*.html -> .pdf via Playwright
python tools/preview.py      # gzip-compressing local static server for mobile performance checks
```

There is no single-test runner; each check script is standalone. Quick local preview: `python -m http.server` from this directory.

## CSS and JS architecture

- **`assets/site.css` is the source; `assets/site.min.css` is what pages load.** After editing `site.css`, run `node tools/minify-css.js` or the change will not appear. Variables are defined in `assets/tokens.css`, loaded first; confirm any new variable exists there.
- Load order in `<head>`: `tokens.css`, `site.min.css`, then (via stamp) `fct-motion.css`. Page-specific styles: `caos-visuals.css`, `trust-content.css`, `iceberg.css`, `fct-layout-dd.css`.
- Scripts are all `defer`. `fct-config.js` sets `window.FCT_CONFIG` (currently just `formEndpoint`). `site.js` handles nav/accordions/smooth scroll; `fct-forms.js` all form handling; `fct-motion.js` + `fct-motion.css` the motion/reveal system (stamp removes the older `scroll.js`/`reveal.js` includes); `section-navigation.js`, `topic-filter.js`, `trust-content.js`, `caos*.js`, `assessment.js` (Decision Defense assessment), `decision-sequence.js`, `risk-lines.js` are page-specific.
- Every page wraps `<main>` in `<div class="page-wrap">` for the sticky footer. Respect `prefers-reduced-motion`.
- Pages in `industries/` must use `../` asset paths; stamp handles this for shared blocks but hand-written content must do it itself.

## Forms

No backend exists. Set `formEndpoint` in `assets/fct-config.js` to an approved HTTPS receiver (never put secrets there). Resource, contact and booking forms POST multipart form data; the Decision Defense assessment POSTs JSON; receiver must accept both. With an empty endpoint the UI shows a delivery message instead of a fake success. An accepted resource request reveals the printable guide and PDF from `assets/downloads/` (these URLs are publicly reachable; use receiver-issued expiring links for restricted material). See `README_FORMS.md` for receiver requirements. Guide PDFs are generated from the `assets/downloads/*.html` sources with `tools/export-guides.js`; regenerate both when editing a guide.

## Constraints

- **Do not invent** customer names, certifications, logos, testimonials, awards, financial results, metrics or product capabilities. Outstanding items are tracked in `PLACEHOLDERS.md`, `CHANGES_NEEDING_APPROVAL.md` and `LAUNCH_CHECKLIST.md`; run `check-claims` after editing copy.
- Privacy, terms and cookie content are placeholders pending legal approval. CAOS visuals are illustrative and labelled as such.
- Keep `lang="en-IN"`, UK/Indian-English spelling, and the brand name "FRIDRICK CYBER TECH".
- Targets: WCAG 2.2 AA; LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1.
- HTML must be valid UTF-8 without mojibake (e.g. `â€™`). Check: `grep -rlP 'â€|Ã.' *.html industries/*.html`. Some files begin with a BOM; stamp strips it when reading.
- The repo has no commits yet on `main`; files are staged only.

# Hostinger upload instructions - fridrickcybertech.com

Source folder: `FCT-Multipage/` (static site, no build step). Upload the **contents** of that folder into `public_html/` so that `index.html` sits directly in `public_html/`, not inside a sub-folder.

> Canonical domain: `https://fridrickcybertech.com/` (no `www`, no sub-path). Pages, sitemap, robots.txt, llms.txt and JSON-LD already use it.

Total size to upload: about 7 MB (81 files). Everything in section 2 is required; everything in section 3 stays off the server.

---

## 1. Final structure on Hostinger (`public_html/`)

```
public_html/
├── .htaccess                         (hidden file - HTTPS, security headers, 404, caching)
├── .well-known/
│   └── security.txt                  (hidden folder)
├── index.html
├── 404.html
├── about.html
├── advisory-faq.html
├── awards.html
├── calculator.html
├── caos.html
├── careers.html
├── case-studies.html
├── comparison.html
├── contact.html
├── crq.html
├── decision-defense.html
├── delivery-team.html
├── enterprise-deal-readiness.html
├── investor-board-diligence.html
├── leadership.html
├── podcast.html
├── proof.html
├── resources.html
├── revenue-trust-sprint.html
├── security-readiness.html
├── smb.html
├── startups.html
├── trust-center.html
├── sitemap.xml
├── robots.txt
├── llms.txt
├── site.webmanifest
├── industries/
│   ├── ai.html
│   ├── fintech.html
│   ├── healthcare.html
│   ├── manufacturing.html
│   └── saas.html
└── assets/
    ├── tokens.css
    ├── site.min.css
    ├── fct-motion.css
    ├── fct-motion.js
    ├── caos-engine.css
    ├── caos-engine.js
    ├── fct-security.js
    ├── fct-config.js
    ├── fct-forms.js
    ├── fct-dial.js
    ├── site.js
    ├── section-navigation.js
    ├── topic-filter.js
    ├── image-1.png
    ├── image-2.png
    ├── footer-wordmark.webp
    ├── sprint-wave.svg
    ├── sprint-wave-still.svg
    ├── og/
    │   └── fct-default.webp
    ├── placeholders/
    │   ├── ph-award.svg
    │   ├── ph-caos.svg
    │   ├── ph-portrait.svg
    │   └── ph-scene.svg
    └── downloads/                    (22 files: 10 guides as .html + .pdf, 2 CSVs - see 2.5)
```

## 2. UPLOAD these (file by file)

### 2.1 Root files (30)

| File | Purpose |
|---|---|
| `index.html` | Home page |
| `404.html` | Error page (set in `.htaccess`) |
| `about.html`, `advisory-faq.html`, `awards.html`, `calculator.html`, `caos.html`, `careers.html`, `case-studies.html`, `comparison.html`, `contact.html`, `crq.html`, `decision-defense.html`, `delivery-team.html`, `enterprise-deal-readiness.html`, `investor-board-diligence.html`, `leadership.html`, `podcast.html`, `proof.html`, `resources.html`, `revenue-trust-sprint.html`, `security-readiness.html`, `smb.html`, `startups.html`, `trust-center.html` | The 23 content pages |
| `sitemap.xml`, `robots.txt`, `llms.txt` | Search engines and AI crawlers (all URLs on the new domain) |
| `site.webmanifest` | Web app manifest (icon `assets/image-1.png`) |
| `.htaccess` | **Hidden.** Forces HTTPS, redirects `www` to the bare domain, security headers, bot/probe blocking, 404 page, compression, caching |

### 2.2 `.well-known/` (1)

| File | Purpose |
|---|---|
| `.well-known/security.txt` | **Hidden folder.** Where researchers send vulnerability reports |

### 2.3 `industries/` (5)

`ai.html`, `fintech.html`, `healthcare.html`, `manufacturing.html`, `saas.html`

### 2.4 `assets/` (13 scripts and styles, 5 images, plus subfolders)

| File | Used by |
|---|---|
| `tokens.css`, `site.min.css`, `fct-motion.css` | All pages (load order: tokens, site, motion) |
| `site.js` | All pages (nav, menus, accordions, scroll) |
| `fct-motion.js` | All pages (reveal and motion) |
| `fct-security.js` | All pages (input sanitising, rate limit, CSRF token, anti-framing) |
| `fct-dial.js` | All pages (floating quick-navigation dial) |
| `fct-config.js`, `fct-forms.js` | All pages with forms (set `formEndpoint` in `fct-config.js`) |
| `section-navigation.js` | Long pages (in-page navigation) |
| `topic-filter.js` | Resources / insights filtering |
| `caos-engine.css`, `caos-engine.js` | `caos.html` only (animated CAOS Intelligence Engine section) |
| `image-1.png`, `image-2.png` | Favicon / manifest icon and header brand shield |
| `footer-wordmark.webp` | Footer logo |
| `sprint-wave.svg`, `sprint-wave-still.svg` | Hero artwork |
| `og/fct-default.webp` | Social-share (Open Graph) image |
| `placeholders/ph-award.svg`, `ph-caos.svg`, `ph-portrait.svg`, `ph-scene.svg` | Glass-style placeholder artwork on About, Awards, Leadership, Home |

### 2.5 `assets/downloads/` (22 files, upload the whole folder)

For each of the 10 guides there is a printable `.html` and a `.pdf`:
`ai-product-trust-questions`, `board-cyber-risk-briefing-template`, `evidence-inventory-template`, `exposure-assumptions-worksheet`, `fintech-assurance-evidence-checklist`, `healthtech-review-prep-guide`, `investor-cyber-diligence-questions`, `manufacturing-continuity-checklist`, `questionnaire-readiness-checklist`, `risk-translation-one-pager`, plus the two CSVs `assumptions.csv` and `evidence-inventory.csv`.

> These URLs are publicly reachable by anyone who knows them. Do not put restricted material here.

## 3. DO NOT upload these

| Item | Why |
|---|---|
| `.git/` | Repository history |
| `qa/` (`Implementation-summary.md`, `claims-review.txt`, `seo-audit.txt`) | Internal QA reports; contain old staging URLs |
| `tools/` (`stamp.js`, `seo-stamp.ps1`, `security-stamp.ps1`, `seo-data.json`, `audit.py`, `discovery.py`, `preview.py`, `minify-css.js`, `export-guides.js`, `check-*.js`, `templates/header.html`, `templates/footer.html`) | Generators and checks. Not needed to serve the site; exposes your SEO strategy |
| `assets/site.css` | 280 KB editable source. Pages load `site.min.css` instead |
| `pages.json` | Build manifest for the tools; no page references it |
| `CLAUDE.md`, `PLACEHOLDERS.md`, `CHANGES_NEEDING_APPROVAL.md`, `LAUNCH_CHECKLIST.md`, `README_FORMS.md`, `HOSTINGER_UPLOAD_INSTRUCTIONS.md`, `FILE_REFERENCE.md`, `.gitignore` | Internal documentation |
| Parent folder items: `../.github/` and `../workflows/` (GitHub Pages deploy), `../FCT-Multipage.zip`, `../FCT_Consolidated_Website - Copy.html`, `../Revamp/`, `../archieve/`, `../README.md`, `../LICENSE`, `../index.html` | Older copies and staging deployment. Only the contents of `FCT-Multipage/` go live |
| Any `*.zip`, `*.psd`, `*.bak`, `*.log`, `.env`, `*.ps1`, `*.py` you add later | Never publish backups, secrets or scripts |

## 4. Before you upload (known gaps)

A link check found references to files that do **not** exist in this folder. Visitors would get a 404 (the styled 404 page), and search consoles will report broken links.

**Missing pages** (number = pages that link to them):

| Missing target | Links | Suggested fix |
|---|---|---|
| `executive-briefings.html` | 64 | Create the page, or point to `resources.html` |
| `webinars.html` | 54 | Create the page, or remove the footer link |
| `solutions/startups.html`, `solutions/smb.html` | 52 each | Change to the existing `startups.html` and `smb.html` (fixed on `index.html` already; the footers of other pages still use the old path) |
| `legal/privacy-policy.html`, `legal/terms.html` | 27 each | **Required before launch.** Create them (content pending legal approval) |
| `industries.html`, `partners.html`, `insights.html`, `faq.html`, `cyber-risk-quantification.html`, `award.html`, `startup.html` | 1 to 8 each | Point to an existing page (for example `faq.html` to `advisory-faq.html`, `cyber-risk-quantification.html` to `crq.html`, `award.html` to `awards.html`) |

**Missing images** (the site shows glass placeholder artwork until you add them): `assets/team/founder.jpg`, `head-finance.jpg`, `head-marketing.jpg`, `advisor-1.jpg`, `advisor-2.jpg` (Leadership page), `assets/awards/startup-clarity-1.jpg` to `-3.jpg` (Awards page), `assets/caos-preview.webp` (Home page). If you add them, upload `assets/team/` and `assets/awards/` too.

**Contact form:** `assets/fct-config.js` has `formEndpoint: ""`, so forms show a delivery message rather than submitting. Set an approved HTTPS endpoint (never a secret key) before launch. See `README_FORMS.md` for receiver requirements.

## 5. How to upload

**Option A - Hostinger File Manager (simplest)**
1. hPanel > Websites > fridrickcybertech.com > File Manager > `public_html`.
2. Back up or move any existing site first (see warning below).
3. On your PC, select only the items in section 2 (turn on "show hidden files" so `.htaccess` and `.well-known` are included), zip them, upload the zip to `public_html`, then Extract. Check that the files are directly inside `public_html`, not in a `FCT-Multipage` sub-folder.
4. Confirm `public_html/index.html` and `public_html/.htaccess` exist. In File Manager, enable "Show hidden files" to see the latter.

**Option B - FTP (FileZilla)**
Use the details in hPanel > Files > FTP Accounts. Drag the section 2 items into `public_html/`. Hidden files must be shown in FileZilla (Server menu > Force showing hidden files).

**Option C - Git deploy**
hPanel > Advanced > Git. Use a deploy repository or branch that contains only the section 2 files. Do not connect the full working repository.

> **Existing content warning:** `fridrickcybertech.com/cyber-risk-insights` already exists (the site links to it as the blog). If it is WordPress or sits in `public_html/cyber-risk-insights/`, **do not delete that folder** and do not overwrite WordPress's own `.htaccess`. If a WordPress `.htaccess` is already there, merge the redirect, error-page, header and caching lines from ours into it instead of replacing it, and test the blog afterwards.

## 6. After uploading - checks

1. `http://fridrickcybertech.com` and `https://www.fridrickcybertech.com` both redirect to `https://fridrickcybertech.com/` (in hPanel make sure SSL is installed and Force HTTPS is on).
2. Open `/`, `/caos.html` (the animated section should play), `/crq.html`, `/industries/saas.html` and `/does-not-exist` (should show the styled 404 with working CSS).
3. Open `/sitemap.xml`, `/robots.txt`, `/llms.txt` and `/.well-known/security.txt`; all URLs must begin with `https://fridrickcybertech.com/`.
4. View source: the canonical tag and JSON-LD use the new domain; no `github.io` anywhere.
5. Check the browser console on a few pages: no 404s for CSS, JS or images, and no "Refused to execute" CSP errors.
6. Test `/.htaccess`, `/tools/` and `/qa/` in the browser: each must return 403 or 404, never the file contents.
7. Run the Rich Results Test (search.google.com/test/rich-results) on `/` and `/advisory-faq.html`.
8. Submit `https://fridrickcybertech.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools (add the domain property first).
9. Keep the GitHub staging site private or `noindex` so it does not compete as duplicate content.

## 7. Updating later

Edit the source locally, run the stamp scripts (`node tools/stamp.js` if you use it, then `tools/seo-stamp.ps1`, then `tools/security-stamp.ps1`), then re-upload only the changed files from section 2. Keep `tools/` and the docs off the server. If you edit `assets/site.css`, rebuild `assets/site.min.css` first (`node tools/minify-css.js`), because pages load the minified file.

## 8. Security controls in this build

| Layer | Where | What it does |
|---|---|---|
| CSP (scripts) | `<meta>` in every page, written by `tools/security-stamp.ps1` | Scripts only from the site itself plus SHA-256-hashed inline scripts; no `unsafe-inline` for scripts. Blocks XSS payloads, inline handlers and third-party script injection |
| CSP (framing, forms, plugins) | `.htaccess` header | `frame-ancestors 'none'` and X-Frame-Options (clickjacking), `object-src 'none'`, `base-uri 'self'`, `form-action`, `upgrade-insecure-requests` |
| Transport and browser headers | `.htaccess` | HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP/CORP; server and PHP version headers removed |
| Input sanitisation, anti-bot, rate limit, CSRF token | `assets/fct-security.js` | Wraps every form POST: strips tags, script URLs and control characters; caps length; honeypot; minimum fill time; 5 posts per 10 minutes per session; HTTPS-only endpoints; per-session `csrf_token` field (optional `X-FCT-CSRF` header via `sendCsrfHeader` in `fct-config.js`); no cookies sent (`credentials: omit`) |
| Link hardening | stamp script and JS | `rel="noopener noreferrer"` on every `target="_blank"` |
| Probe and bot filtering | `.htaccess` | Blocks TRACE/PUT/DELETE, SQL-injection, XSS and path-traversal strings in URLs, known attack tools, empty user agents, dotfiles, source files and internal folders, directory listing, download hot-linking, oversized bodies. Search and AI crawlers are not blocked |
| Disclosure | `.well-known/security.txt` | Contact for security reports |

**Honest limits.** This is a static site: there is no database, so SQL injection and server-side CSRF cannot occur in these files. They become real risks in the **form receiver** you connect. That service must validate and escape input, use parameterised queries, check the `Origin` header and `csrf_token`, rate-limit by IP, and verify a CAPTCHA or Turnstile token. Client-side code can be bypassed, so treat it as a first filter only. For serious bot and DDoS protection, put the domain behind Cloudflare (free plan: WAF, bot fight mode, rate limiting) or enable Hostinger's firewall.

**After any edit to a page or inline script**, re-run in this order: `tools/stamp.js` (if you use it) > `tools/seo-stamp.ps1` > `tools/security-stamp.ps1`. The last step refreshes the script hashes. If you skip it, the page's own inline script is blocked and parts of the page stop working. Edits to external files (`assets/*.js`, `assets/*.css`) do not need this.

**Test after upload:** securityheaders.com and Mozilla Observatory (target A or higher). If the Google Fonts stylesheet or an image is blocked, add its host to `style-src`, `font-src` or `img-src` in `tools/security-stamp.ps1` and re-run it.

## 9. Files removed from the project (unused)

A reference check found these were not loaded by any page, script, stylesheet or tool, so they were deleted: `assets/assessment.js`, `caos.js`, `caos-roles.js`, `caos-visuals.css`, `caos-intelligence-center.png`, `caos-overview.webp`, `decision-sequence.js`, `risk-lines.js`, `iceberg.js`, `iceberg.css`, `fct-layout-dd.css`, `trust-content.js`, `trust-content.css`, `scroll.js`, `reveal.js`, `image-3.png`, plus `qa/screenshots/`, `qa/foundation-preview.jpg`, `memory/` and the empty `.claude/` folder. The repository has no commits, so these are not recoverable from history. A final check confirms every remaining file in `assets/` (except the source `site.css`) is referenced by at least one page.

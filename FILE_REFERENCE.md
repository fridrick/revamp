# FRIDRICK CYBER TECH - file reference

Every file in the `FCT-Multipage/` project, what it is for, and where it goes.

**Hostinger** = upload to `public_html/` (live site). **GitHub** = commit to the repository.
Y = yes, N = no. Details of the upload steps are in `HOSTINGER_UPLOAD_INSTRUCTIONS.md`; ignore rules are in `.gitignore`.

---

## 1. Root pages (23 content pages + 404)

| File | Purpose | Hostinger | GitHub |
|---|---|:-:|:-:|
| `index.html` | Home page: enterprise security-review positioning, Who-we-help panels, CAOS preview, CTA | Y | Y |
| `404.html` | Styled "page unavailable" error page (set as the error document in `.htaccess`) | Y | Y |
| `about.html` | About FCT: vision, mission, journey and the T.R.U.S.T. values (`#trust` anchor) | Y | Y |
| `advisory-faq.html` | Advisory FAQ, with FAQ structured data | Y | Y |
| `awards.html` | Awards and recognition (photo placeholders until real images exist) | Y | Y |
| `calculator.html` | Cyber Financial Exposure Calculator (indicative diagnostic) | Y | Y |
| `caos.html` | CAOS Cyber Risk Advisory Operating System product page, incl. the animated Intelligence Engine section | Y | Y |
| `careers.html` | Careers and roles | Y | Y |
| `case-studies.html` | Illustrative cybersecurity scenarios (not customer claims) | Y | Y |
| `comparison.html` | "Why FCT": comparison with GRC, CRQ tools and traditional advisory | Y | Y |
| `contact.html` | Contact / talk-to-an-advisor form | Y | Y |
| `crq.html` | CRQ & Trust Intelligence: scenario-based cyber risk quantification service | Y | Y |
| `decision-defense.html` | Decision Defense Program: ongoing executive risk governance | Y | Y |
| `delivery-team.html` | Delivery team roles and accountability | Y | Y |
| `enterprise-deal-readiness.html` | Situation page: enterprise deal readiness and buyer security reviews | Y | Y |
| `investor-board-diligence.html` | Situation page: investor and board cyber diligence | Y | Y |
| `leadership.html` | Leadership and delivery team (glass placeholders for portraits) | Y | Y |
| `podcast.html` | FRIDRICK Cyber Risk Series podcast | Y | Y |
| `proof.html` | Evidence and results / method | Y | Y |
| `resources.html` | Resources and deliverable samples; links to the guide downloads | Y | Y |
| `revenue-trust-sprint.html` | Revenue Trust Sprint: entry engagement to unblock security reviews | Y | Y |
| `security-readiness.html` | Executive briefings and downloads (security readiness hub) | Y | Y |
| `smb.html` | Cyber risk advisory for SMBs | Y | Y |
| `startups.html` | Cyber risk advisory for startups and scale-ups | Y | Y |
| `trust-center.html` | Trust Center: confidentiality and evidence handling | Y | Y |

## 2. `industries/` pages

| File | Purpose | Hostinger | GitHub |
|---|---|:-:|:-:|
| `industries/ai.html` | AI and data platforms | Y | Y |
| `industries/fintech.html` | Fintech and payments | Y | Y |
| `industries/healthcare.html` | Healthcare and healthtech | Y | Y |
| `industries/manufacturing.html` | Manufacturing and industrial | Y | Y |
| `industries/saas.html` | B2B SaaS and technology | Y | Y |

## 3. Search, discovery and server files (root)

| File | Purpose | Hostinger | GitHub |
|---|---|:-:|:-:|
| `.htaccess` | Apache/LiteSpeed rules: HTTPS and www redirects, security headers, bot and probe blocking, 404 page, compression, caching. Hidden file | Y | Y |
| `.well-known/security.txt` | Standard contact for vulnerability reports. Hidden folder | Y | Y |
| `sitemap.xml` | List of all URLs for search engines | Y | Y |
| `robots.txt` | Crawler rules and sitemap location | Y | Y |
| `llms.txt` | Plain-text site summary for AI assistants and answer engines | Y | Y |
| `site.webmanifest` | Web app manifest (name, theme colour, icon) | Y | Y |
| `pages.json` | Page manifest (titles, descriptions, dates) used by the generator tools; not read by any page | N | Y |

## 4. `assets/` - styles

| File | Purpose | Hostinger | GitHub |
|---|---|:-:|:-:|
| `assets/tokens.css` | Design tokens: colours, fonts, spacing variables. Loaded first | Y | Y |
| `assets/site.css` | Full editable stylesheet (source, 280 KB) | N | Y |
| `assets/site.min.css` | Minified `site.css`; the file pages actually load | Y | Y |
| `assets/fct-motion.css` | Motion and reveal styles, mega-menu behaviour, contrast fixes, glass placeholder styling | Y | Y |
| `assets/caos-engine.css` | Styles for the animated CAOS Intelligence Engine section (`caos.html`) | Y | Y |

## 5. `assets/` - scripts

| File | Purpose | Hostinger | GitHub |
|---|---|:-:|:-:|
| `assets/site.js` | Navigation, mega menus, mobile menu, accordions, smooth scroll, active-link highlight | Y | Y |
| `assets/fct-motion.js` | Scroll reveal, Who-we-help expanding panels, motion system | Y | Y |
| `assets/fct-security.js` | Client-side security layer: form input sanitising, honeypot, rate limit, CSRF token, anti-framing, link hardening | Y | Y |
| `assets/fct-dial.js` | Floating radial quick-navigation dial with scroll progress and section label | Y | Y |
| `assets/fct-config.js` | Site configuration (`formEndpoint` for the form receiver; no secrets) | Y | Y |
| `assets/fct-forms.js` | Form validation and submission handling | Y | Y |
| `assets/section-navigation.js` | In-page "on this page" section rail for long pages | Y | Y |
| `assets/topic-filter.js` | Topic filtering on resource libraries | Y | Y |
| `assets/caos-engine.js` | Animated six-stage CAOS Intelligence Engine (stage content plus scene builders) | Y | Y |

## 6. `assets/` - images and artwork

| File | Purpose | Hostinger | GitHub |
|---|---|:-:|:-:|
| `assets/image-1.png` | Favicon / manifest icon | Y | Y |
| `assets/image-2.png` | Brand shield in the header | Y | Y |
| `assets/footer-wordmark.webp` | Footer logo wordmark | Y | Y |
| `assets/sprint-wave.svg` | Animated hero wave artwork | Y | Y |
| `assets/sprint-wave-still.svg` | Static version of the wave (reduced motion) | Y | Y |
| `assets/og/fct-default.webp` | Default social-share (Open Graph) image | Y | Y |
| `assets/placeholders/ph-scene.svg` | Glass placeholder: About hero scene | Y | Y |
| `assets/placeholders/ph-portrait.svg` | Glass placeholder: leadership portraits | Y | Y |
| `assets/placeholders/ph-award.svg` | Glass placeholder: award photos | Y | Y |
| `assets/placeholders/ph-caos.svg` | Placeholder CAOS dashboard mock-up (labelled illustrative) | Y | Y |

Images referenced by pages but **not yet supplied** (placeholders show instead): `assets/team/founder.jpg`, `head-finance.jpg`, `head-marketing.jpg`, `advisor-1.jpg`, `advisor-2.jpg`; `assets/awards/startup-clarity-1.jpg` to `-3.jpg`; `assets/caos-preview.webp`.

## 7. `assets/downloads/` - guides and templates

Each guide is a printable `.html` page plus a `.pdf` export of it. Both are linked from `resources.html`.

| Guide (file name without extension) | Purpose |
|---|---|
| `ai-product-trust-questions` | Questions buyers ask about AI product trust |
| `board-cyber-risk-briefing-template` | Template for a board cyber-risk briefing |
| `evidence-inventory-template` | Template to list security evidence |
| `exposure-assumptions-worksheet` | Worksheet for documenting exposure assumptions |
| `fintech-assurance-evidence-checklist` | Evidence checklist for fintech assurance reviews |
| `healthtech-review-prep-guide` | Preparation guide for healthtech security reviews |
| `investor-cyber-diligence-questions` | Questions investors ask during cyber diligence |
| `manufacturing-continuity-checklist` | Continuity checklist for manufacturers |
| `questionnaire-readiness-checklist` | Readiness checklist for security questionnaires |
| `risk-translation-one-pager` | One-page guide to translating cyber risk into business terms |
| `assumptions.csv` | Sample assumptions table (spreadsheet) |
| `evidence-inventory.csv` | Sample evidence inventory (spreadsheet) |

All 22 files: Hostinger **Y**, GitHub **Y**. The PDFs are generated from the `.html` files with `tools/export-guides.js`; regenerate both when you edit a guide.

## 8. `tools/` - generators and checks (local use only)

| File | Purpose | Hostinger | GitHub |
|---|---|:-:|:-:|
| `tools/stamp.js` | Regenerates shared head, header and footer on every page from `pages.json` and the templates (needs Node) | N | Y |
| `tools/templates/header.html` | Master navigation / mega-menu markup used by `stamp.js` | N | Y |
| `tools/templates/footer.html` | Master footer markup used by `stamp.js` | N | Y |
| `tools/seo-stamp.ps1` | Writes SEO keywords, JSON-LD, FAQ/AEO blocks, sitemap, robots and llms from `seo-data.json` (PowerShell, no Node needed) | N | Y |
| `tools/seo-data.json` | Per-page keywords, schema type, topic and question data | N | Y |
| `tools/security-stamp.ps1` | Writes each page's Content-Security-Policy (with script hashes), security scripts and link hardening. Run last after any edit | N | Y |
| `tools/discovery.py` | Generates sitemap, llms.txt and structured data from visible content (needs Python) | N | Y |
| `tools/audit.py` | Audits titles, descriptions, URLs and word counts; powers `check-seo` and `check-claims` | N | Y |
| `tools/check-seo.js` | Runs the SEO audit | N | Y |
| `tools/check-claims.js` | Scans pages for unsupported claims | N | Y |
| `tools/check-links.js` | Checks every local link and fragment | N | Y |
| `tools/check-pages.js` | Browser test: console errors, layout, navigation (needs Playwright) | N | Y |
| `tools/check-forms.js` | Browser test of form validation and submit paths | N | Y |
| `tools/check-foundations.js` | Takes before/after screenshots at 390, 768 and 1440 px | N | Y |
| `tools/minify-css.js` | Builds `site.min.css` from `site.css` (needs lightningcss) | N | Y |
| `tools/export-guides.js` | Exports the guide `.html` files to `.pdf` | N | Y |
| `tools/preview.py` | Local compressed static server for performance checks | N | Y |

## 9. Documentation (internal)

| File | Purpose | Hostinger | GitHub |
|---|---|:-:|:-:|
| `FILE_REFERENCE.md` | This document | N | Y |
| `HOSTINGER_UPLOAD_INSTRUCTIONS.md` | What to upload to Hostinger and how, plus security controls and post-upload checks | N | Y |
| `.gitignore` | Files git must never commit | N | Y |
| `CLAUDE.md` | Project guidance for AI coding assistants: architecture, commands, constraints | N | Y |
| `README_FORMS.md` | Requirements for the form receiver (endpoint, payload types) | N | Y |
| `PLACEHOLDERS.md` | List of content still pending from FCT | N | Y |
| `CHANGES_NEEDING_APPROVAL.md` | Changes waiting for owner sign-off | N | Y |
| `LAUNCH_CHECKLIST.md` | Pre-launch checklist | N | Y |
| `qa/Implementation-summary.md` | Earlier implementation summary (contains old staging URLs) | N | Y |
| `qa/claims-review.txt` | Output of the unsupported-claims review | N | Y |
| `qa/seo-audit.txt` | Output of the SEO audit | N | Y |

## 10. Never commit or upload

| Item | Why |
|---|---|
| `.git/` | Repository history (local only) |
| `.env`, keys, certificates, `.htpasswd`, FTP configs | Secrets |
| `.claude/`, `memory/`, `CLAUDE.local.md` | Local assistant files |
| `qa/screenshots/` | Generated images |
| `*.zip`, `*.bak`, `* - Copy.*`, `archieve/`, `Revamp/` | Backups and old copies |
| `__*.html`, `__*.js`, `__*.css` | Throw-away test files |
| `node_modules/`, logs, `*.psd` and other design sources | Build output and sources |

## 11. Known broken references (add the page, or repoint the link)

`legal/privacy-policy.html`, `legal/terms.html`, `executive-briefings.html`, `webinars.html`, `solutions/startups.html` and `solutions/smb.html` (should be `startups.html` and `smb.html`), `industries.html`, `partners.html`, `insights.html`, `faq.html`, `cyber-risk-quantification.html`, `award.html`, `startup.html`.

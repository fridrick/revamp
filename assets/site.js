
    (function () {
      'use strict';


      // ---- International pricing (Area 4): USD for US, INR for India, USD fallback ----
      // Privacy-friendly region detection: no network, no prompts, never fails closed.
      var CURRENCY_MAP = { US: { code: 'USD', symbol: '$', unit: '', scale: 1e6, label: 'M' }, IN: { code: 'INR', symbol: '₹', unit: '₹', scale: 1e7, label: 'Cr' } };
      function resolveCurrency() {
        var region = 'US'; // sensible fallback when detection fails or is blocked
        try {
          if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
            var r = Intl.DateTimeFormat().resolvedOptions();
            if (r.region) region = r.region.toUpperCase();
          }
        } catch (e) { /* keep fallback */ }
        return CURRENCY_MAP[region] || CURRENCY_MAP.US;
      }
      var CUR = resolveCurrency();
      function formatMoney(amount) {
        // amount in the visitor's base unit; returns "$1.2M" / "₹1.0Cr" / fallback "$…"
        var scaled = amount / CUR.scale;
        var rounded = Math.round(scaled * 10) / 10;
        if (CUR.code === 'INR') { return '₹' + rounded + CUR.label; }
        return '$' + rounded + CUR.label;
      }
      function formatRange(lo, hi) { return formatMoney(lo) + ' – ' + formatMoney(hi); }
      document.documentElement.setAttribute('data-currency', CUR.code);

      function showRoute() {
        var pg=document.querySelector("main .page"); var name=pg&&pg.dataset.page?pg.dataset.page.split("/")[0]:"";
        if (navLinks && navLinks.classList.contains('is-open')) toggleNav(false);
        document.querySelectorAll('.nav-item.is-open').forEach(function (i) { i.classList.remove('is-open'); });
        document.querySelectorAll('.nav-item.has-dropdown > .nav-trigger').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
        document.body.classList.remove('menu-open');
        document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('is-active', a.dataset.nav === name); });

        window.scrollTo({ top: 0, behavior: 'auto' });


        setTimeout(drawFlows, 200);
      }

      

      var navToggle = document.getElementById('navToggle');
      var navLinks = document.getElementById('navLinks');

      function toggleNav(force) {
        var open = typeof force === 'boolean' ? force : !navLinks.classList.contains('is-open');
        navLinks.classList.toggle('is-open', open);
        if (navToggle) navToggle.setAttribute('aria-expanded', String(open));
      }

      if (navToggle) navToggle.addEventListener('click', function () { toggleNav(); });

      // Accessible mega-menu controls: click, keyboard, touch and mobile.
      function closeMenus(except) {
        document.querySelectorAll('.nav-item.has-dropdown').forEach(function (item) {
          if (item !== except) {
            item.classList.remove('is-open');
            var trigger = item.querySelector(':scope > .nav-trigger');
            if (trigger) trigger.setAttribute('aria-expanded', 'false');
          }
        });
      }
      document.querySelectorAll('.nav-item.has-dropdown > .nav-trigger').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.preventDefault();
          var item = btn.closest('.nav-item');
          var wasOpen = item.classList.contains('is-open');
          closeMenus(item);
          item.classList.toggle('is-open', !wasOpen);
          btn.setAttribute('aria-expanded', String(!wasOpen));
          if (!wasOpen && window.innerWidth <= 900) {
            var sheet = item.closest(".nav-links");
            requestAnimationFrame(function () {
              if (sheet) sheet.scrollTo({ top: Math.max(0, item.offsetTop - 4), behavior: "smooth" });
            });
          }
        });
        btn.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            btn.click();
          }
        });
      });
      // Desktop mega-menu hover (single source of truth is the .is-open class).
      // Hover-intent + "safe triangle": moving diagonally from a trigger to an item inside its panel
      // no longer closes the menu or flips to a neighbouring menu on the way.
      var desktopHover = function () { return window.matchMedia('(hover: hover) and (min-width: 901px)').matches; };
      var items = Array.prototype.slice.call(document.querySelectorAll('.nav-item.has-dropdown'));
      var closeTimer = null, openTimer = null, lastPt = null, leavePt = null;
      function setOpen(item, on) {
        item.classList.toggle('is-open', on);
        var t = item.querySelector(':scope > .nav-trigger');
        if (t) t.setAttribute('aria-expanded', String(on));
      }
      function openItem(item) {
        clearTimeout(closeTimer); clearTimeout(openTimer);
        items.forEach(function (o) { if (o !== item && o.classList.contains('is-open')) setOpen(o, false); });
        setOpen(item, true);
      }
      function openMenu() { return items.filter(function (i) { return i.classList.contains('is-open'); })[0]; }
      function inTriangle(p, a, b, c) {
        function s(p1, p2, p3) { return (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y); }
        var d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a);
        return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
      }
      function scheduleClose(item, delay) {
        clearTimeout(closeTimer);
        closeTimer = setTimeout(function () { setOpen(item, false); }, delay);
      }
      items.forEach(function (item) {
        var panel = item.querySelector(':scope > .mega-panel');
        if (!panel) return;
        item.addEventListener('mouseenter', function (e) {
          if (!desktopHover()) return;
          clearTimeout(closeTimer);
          var current = openMenu();
          if (!current || current === item) { openItem(item); return; }
          // another menu is open: only switch if the pointer settles on this trigger (not just passing over it)
          clearTimeout(openTimer);
          openTimer = setTimeout(function () { if (item.matches(':hover')) openItem(item); }, 160);
        });
        item.addEventListener('mouseleave', function (e) {
          if (!desktopHover()) return;
          clearTimeout(openTimer);
          leavePt = { x: e.clientX, y: e.clientY };
          if (item.classList.contains('is-open')) scheduleClose(item, 350);
        });
        panel.addEventListener('mouseenter', function () {
          if (!desktopHover()) return;
          clearTimeout(closeTimer); leavePt = null;
        });
        item.addEventListener('focusin', function (e) {
          if (desktopHover() && e.target.matches && e.target.matches(':focus-visible')) openItem(item);
        });
      });
      document.addEventListener('mousemove', function (e) {
        if (!desktopHover()) return;
        var current = openMenu();
        if (!current || !leavePt) return;
        var panel = current.querySelector(':scope > .mega-panel');
        if (!panel) return;
        var p = { x: e.clientX, y: e.clientY };
        if (current.matches(':hover')) { leavePt = null; return; }
        var r = panel.getBoundingClientRect();
        // pointer is heading from where it left the trigger toward the panel: keep the menu open
        if (inTriangle(p, leavePt, { x: r.left, y: r.top }, { x: r.right, y: r.top }) || (p.y >= r.top - 2 && p.y <= r.bottom && p.x >= r.left && p.x <= r.right)) {
          scheduleClose(current, 350);
        }
      }, { passive: true });
      document.querySelectorAll('.nav-links a').forEach(function (a) {
        a.addEventListener('click', function () {
          closeMenus();
          document.querySelectorAll('.nav-item.is-open').forEach(function (i) { i.classList.remove('is-open'); });
          document.querySelectorAll('.nav-item.has-dropdown > .nav-trigger').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
          if (window.innerWidth <= 900) { toggleNav(false); document.body.classList.remove('menu-open'); }
        });
      });
      document.addEventListener('click', function (e) {
        if (!e.target.closest('.site-header')) {
          closeMenus();
          document.querySelectorAll('.nav-item.is-open').forEach(function (i) { i.classList.remove('is-open'); });
          document.querySelectorAll('.nav-item.has-dropdown > .nav-trigger').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
          if (window.innerWidth <= 900 && navLinks.classList.contains('is-open')) toggleNav(false);
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { closeMenus(); toggleNav(false); document.body.classList.remove('menu-open'); if (navToggle) navToggle.focus(); }
      });
      if (navToggle) navToggle.addEventListener('click', function () { document.body.classList.toggle('menu-open', navLinks.classList.contains('is-open')); });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 900) { toggleNav(false); document.body.classList.remove('menu-open'); }
      });

      function drawFlows() {
        document.querySelectorAll('.page.is-active .flow-line').forEach(function (l) { l.classList.add('is-drawn'); });
      }

      const topicField = document.querySelector('#cf-topic');
      if (topicField) {
        const requested = new URLSearchParams(location.search).get('topic');
        if (Array.from(topicField.options).some(option => option.value === requested)) topicField.value = requested;
      }
      var yEl = document.getElementById('footerYear');
      if (yEl) yEl.textContent = new Date().getFullYear();

      const previewRange = document.getElementById('home-calc-range');
      if (previewRange) {
        previewRange.textContent = formatRange(1200000, 4800000);
        document.getElementById('home-calc-ccy').textContent = CUR.code;
      }

      const exposureTool = document.querySelector('.exposure-tool');
      if (exposureTool) {
        const revenue = exposureTool.querySelector('#calc-revenue');
        const customers = exposureTool.querySelector('#calc-customers');
        const currency = exposureTool.querySelector('#exposure-currency');
        const bands = Array.from(revenue.options, option => option.text.split(' / '));
        if (currency) currency.value = CUR.code;
        function updateExposure() {
          const code = currency?.value || CUR.code;
          Array.from(revenue.options).forEach((option,i) => {option.text = bands[i][code === 'INR' ? 1 : 0] || bands[i][0];});
          const sensitivity = Number(exposureTool.querySelector('input:checked').value);
          const base = Number(revenue.value) * Number(customers.value) * sensitivity * 150;
          const money = new Intl.NumberFormat(code === 'INR' ? 'en-IN' : 'en-US', {
            style: 'currency', currency: code, maximumFractionDigits: 0
          });
          const low = money.format(Math.max(1000, base * .6));
          const high = money.format(base * 1.6);
          document.getElementById('exposure-range').textContent = low + ' – ' + high;
          const context = ['Public-facing data', 'Customer or business data', 'Payment, health or regulated data'];
          document.getElementById('exposure-context').textContent = context[sensitivity - 1] + ' / ' + code;
        }
        exposureTool.addEventListener('change', updateExposure);
        updateExposure();
      }

      // ---- About page: TRUST pillar interactivity (Area 3) ----
      (function initTrustPillar() {
        var tabs = document.querySelectorAll('.trust-tab');
        var stage = document.getElementById('trustStage');
        if (!tabs.length || !stage) return;

        var TRUST = [
          {
            letter: "T",
            title: "Transparency Without Jargon",
            badge: "T — Transparency",
            desc: "Cybersecurity loses executive support when buried in technical noise. We translate complex vulnerabilities into plain business language so leaders see the exact truth.",
            proof: "Clear board-level visibility into real vs. perceived risk.",
            visualTitle: "100% Signal Clarity",
            visualSub: "Zero compliance theater or fear-based upselling",
            icon: '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>'
          },
          {
            letter: "R",
            title: "Rigor Under Scrutiny",
            badge: "R — Rigor",
            desc: "Checkboxes crumble under deep enterprise due diligence. We validate controls against real-world threat scenarios and financial impact so your posture holds up under pressure.",
            proof: "Defensible evidence for enterprise buyers, auditors, and regulators.",
            visualTitle: "Scrutiny-Tested Posture",
            visualSub: "Validated against financial & operational exposure",
            icon: '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>'
          },
          {
            letter: "U",
            title: "Urgency When Deals Depend on It",
            badge: "U — Urgency",
            desc: "When a six- or seven-figure enterprise contract is stalled in security review, weeks matter. We prioritize the exact blockers slowing down momentum.",
            proof: "Rapid decision support tailored to live commercial timelines.",
            visualTitle: "Zero Deal Bottlenecks",
            visualSub: "Prioritized action aligned to sales & funding milestones",
            icon: '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
          },
          {
            letter: "S",
            title: "Stewardship of Leadership Credibility",
            badge: "S — Stewardship",
            desc: "Founders and executives stake their reputation on every security answer given to boards and investors. We act as trusted counsel to protect that credibility.",
            proof: "Executive language that earns confidence in every high-stakes room.",
            visualTitle: "Protected Credibility",
            visualSub: "Advisory built around executive accountability",
            icon: '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>'
          },
          {
            letter: "T",
            title: "Transformation Into a Revenue Lever",
            badge: "T — Transformation",
            desc: "Security shouldn't sit as an isolated cost center. We turn mature risk governance into a trust asset that wins enterprise customers faster.",
            proof: "From reactive compliance checklists to proactive growth enablement.",
            visualTitle: "Security → Revenue",
            visualSub: "Trust engineered as a competitive market differentiator",
            icon: '<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>'
          }
        ];

        function renderTrustStage(index) {
          var item = TRUST[index];
          tabs.forEach(function (tab, i) {
            var isActive = i === index;
            tab.classList.toggle('active', isActive);
            tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
          });
          stage.innerHTML = '\
<div class="trust-content-panel">\
  <span class="trust-badge">'+ item.badge + '</span>\
  <h3>'+ item.title + '</h3>\
  <p>'+ item.desc + '</p>\
  <div class="trust-proof">\
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--green)" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>\
    <span>'+ item.proof + '</span>\
  </div>\
</div>\
<div class="trust-visual-box trust-content-panel">\
  <div class="trust-visual-ring">'+ item.icon + '</div>\
  <h4 style="color:var(--white); margin-bottom:0.25rem; font-size:1.1rem;">'+ item.visualTitle + '</h4>\
  <span style="color:var(--slate); font-size:0.85rem;">'+ item.visualSub + '</span>\
</div>';
        }

        var currentTrustIndex = 0;
        var autoCycleTimer;

        function startAutoCycle() {
          clearInterval(autoCycleTimer);
          autoCycleTimer = setInterval(function () {
            currentTrustIndex = (currentTrustIndex + 1) % TRUST.length;
            renderTrustStage(currentTrustIndex);
          }, 5000);
        }

        tabs.forEach(function (tab, index) {
          tab.addEventListener('click', function () {
            currentTrustIndex = index;
            renderTrustStage(index);
            startAutoCycle();
          });
          tab.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tab.click(); }
          });
        });
        renderTrustStage(0);
        startAutoCycle();
      })();

      // ---- About page: Journey track fill animation (scroll-driven) ----
      (function initJourneyTrack() {
        var trackFill = document.getElementById('journeyTrackFill');
        var container = document.getElementById('journeyContainer');
        if (!trackFill || !container) return;
        function updateJourneyProgress() {
          var rect = container.getBoundingClientRect();
          var windowHeight = window.innerHeight;
          var startOffset = windowHeight * 0.7;
          var totalHeight = rect.height;
          var scrolled = startOffset - rect.top;
          var progress = Math.max(0, Math.min(100, (scrolled / totalHeight) * 100));
          trackFill.style.height = progress + '%';
        }
        window.addEventListener('scroll', updateJourneyProgress, { passive: true });
        updateJourneyProgress();
      })();

      // ---- Revenue Trust Sprint: interactive readiness gauge, pipeline & KPI counters ----
      (function initRevenueTrustSprint() {
        var list = document.getElementById('rtsChecklist');
        var gauge = document.getElementById('rtsGaugeFill');
        var scoreText = document.getElementById('rtsScoreText');
        var scoreHint = document.getElementById('rtsScoreHint');
        var CIRC = 169.65;

        function updateReadiness() {
          if (!list || !gauge || !scoreText) return;
          var pct = 0;
          list.querySelectorAll('li').forEach(function (li) {
            var done = li.classList.contains('is-done');
            var state = li.querySelector('.rts-check-state');
            if (state) state.textContent = done ? 'Ready' : 'Pending';
            if (done) pct += parseInt(li.getAttribute('data-weight') || '0', 10);
          });
          pct = Math.max(0, Math.min(100, pct));
          scoreText.textContent = pct + '%';
          gauge.style.strokeDashoffset = (CIRC * (1 - pct / 100)).toFixed(2);
          if (scoreHint) {
            scoreHint.textContent = pct === 100
              ? '100% Scrutiny Ready — Enterprise buyer pack complete'
              : 'Click items below to simulate sprint completion';
          }
        }

        if (list) {
          list.querySelectorAll('li').forEach(function (li) {
            li.setAttribute('tabindex', '0');
            li.setAttribute('role', 'checkbox');
            li.setAttribute('aria-checked', li.classList.contains('is-done') ? 'true' : 'false');
            li.addEventListener('click', function () {
              li.classList.toggle('is-done');
              li.setAttribute('aria-checked', li.classList.contains('is-done') ? 'true' : 'false');
              updateReadiness();
            });
            li.addEventListener('keydown', function (e) {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); li.click(); }
            });
          });
          updateReadiness();
        }

        // Interactive pipeline
        var pipe = document.getElementById('rtsPipeline');
        var readout = document.querySelector('#rtsPipeReadout span');
        if (pipe && readout) {
          var nodes = Array.prototype.slice.call(pipe.querySelectorAll('.rts-pipe-node'));
          var activeIdx = 0;
          var pipeTimer;

          function setPipe(idx) {
            activeIdx = idx;
            nodes.forEach(function (n, i) { n.classList.toggle('is-active', i === idx); });
            var msg = nodes[idx] && nodes[idx].getAttribute('data-msg');
            if (msg) readout.textContent = msg;
          }

          function startPipeCycle() {
            clearInterval(pipeTimer);
            pipeTimer = setInterval(function () {
              setPipe((activeIdx + 1) % nodes.length);
            }, 3400);
          }

          nodes.forEach(function (n, idx) {
            n.addEventListener('click', function () { setPipe(idx); startPipeCycle(); });
            n.addEventListener('mouseenter', function () { setPipe(idx); startPipeCycle(); });
          });
          startPipeCycle();
        }

        // Animated KPI counters
        var kpis = document.querySelectorAll('[data-page="revenue-trust-sprint"] [data-count]');
        if (kpis.length) {
          var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          function animateNum(el) {
            if (el.dataset.counted) return;
            el.dataset.counted = '1';
            var target = parseInt(el.getAttribute('data-count'), 10);
            var suffix = el.getAttribute('data-suffix') || '';
            if (reduced) { el.textContent = target + suffix; return; }
            var start = null;
            var dur = 900;
            function step(ts) {
              if (!start) start = ts;
              var p = Math.min(1, (ts - start) / dur);
              var eased = 1 - Math.pow(1 - p, 3);
              el.textContent = Math.round(target * eased) + suffix;
              if (p < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
          }
          if ('IntersectionObserver' in window) {
            var kpiObs = new IntersectionObserver(function (entries) {
              entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                  animateNum(entry.target);
                  kpiObs.unobserve(entry.target);
                }
              });
            }, { threshold: 0.2 });
            kpis.forEach(function (el) { kpiObs.observe(el); });
          } else {
            kpis.forEach(animateNum);
          }
        }
      })();

      // ---- Proof section: interactive artefact selector ----
      (function initProofSelector() {
        var visual = document.getElementById('proofVisual');
        var items = document.querySelectorAll('.proof-list__item');
        if (!visual || !items.length) return;

        var ARTEFACTS = {
          readiness: {
            title: 'Security Review Readiness Summary',
            subtitle: 'Sample output format — not a client deliverable',
            brand: 'FRIDRICK CYBER TECH',
            section: 'Executive summary',
            bar: '72%',
            desc: 'Ready for the buyer review; two items require supporting evidence confirmation before submission.',
            gaps: [
              { label: 'Evidence retention policy', status: 'high', statusText: 'High' },
              { label: 'MFA coverage documentation', status: 'med', statusText: 'Medium' },
              { label: 'Vendor register ownership', status: 'low', statusText: 'Low' }
            ]
          },
          gap: {
            title: 'Prioritised Gap Register',
            subtitle: 'Evidence-linked, severity-rated gap map',
            brand: 'FRIDRICK CYBER TECH',
            section: 'Gap register',
            bar: '48%',
            desc: 'Gaps are ranked by exploitability, business impact and remediation effort — not just CVSS score.',
            gaps: [
              { label: 'External-facing API — missing rate limiting', status: 'high', statusText: 'Critical' },
              { label: 'Legacy endpoint TLS 1.0 support', status: 'high', statusText: 'High' },
              { label: 'Admin panel MFA not enforced', status: 'med', statusText: 'Medium' }
            ]
          },
          evidence: {
            title: 'Evidence Inventory & Freshness Report',
            subtitle: 'Ownership and assurance status across domains',
            brand: 'FRIDRICK CYBER TECH',
            section: 'Evidence register',
            bar: '61%',
            desc: 'Each artefact is tagged with owner, last refreshed date and assurance level (documented / demonstrated / independently assured).',
            gaps: [
              { label: 'Incident response playbook', status: 'low', statusText: 'Assured' },
              { label: 'Access review logs — Q3', status: 'med', statusText: 'Documented' },
              { label: 'Vendor SOC2 attestations', status: 'high', statusText: 'Pending' }
            ]
          },
          board: {
            title: 'Board Decision Brief',
            subtitle: 'Material cyber risk and decision cadence',
            brand: 'FRIDRICK CYBER TECH',
            section: 'Executive briefing',
            bar: '88%',
            desc: 'A one-page view connecting risk exposure, treatment status, investment required and named decision owners.',
            gaps: [
              { label: 'Material risk register', status: 'low', statusText: 'Current' },
              { label: 'Treatment roadmap', status: 'med', statusText: 'Approved' },
              { label: 'Quarterly review cadence', status: 'low', statusText: 'Active' }
            ]
          }
        };

        function renderArtefact(key) {
          var a = ARTEFACTS[key];
          if (!a) return;
          var body = visual.querySelector('.proof-visual__body');
          if (!body) return;
          body.innerHTML = '<div class="proof-visual__brand">' + a.brand + '</div>\
<div class="proof-visual__title">' + a.title + '</div>\
<div class="proof-visual__subtitle">' + a.subtitle + '</div>\
<div class="proof-visual__section-label">' + a.section + '</div>\
<div class="proof-visual__bar"><span style="width:' + a.bar + '"></span></div>\
<p style="font-size:.76rem;color:var(--slate);margin:.5rem 0 1.1rem;line-height:1.5">' + a.desc + '</p>\
<div class="proof-visual__section-label">Prioritised items</div>\
' + a.gaps.map(function (g) {
            return '<div class="proof-visual__row"><span><strong>' + g.label + '</strong></span><span class="proof-visual__status proof-visual__status--' + g.status + '">' + g.statusText + '</span></div>';
          }).join('');
        }

        items.forEach(function (item) {
          item.addEventListener('click', function () {
            items.forEach(function (i) { i.classList.remove('is-active'); });
            item.classList.add('is-active');
            renderArtefact(item.getAttribute('data-artefact'));
          });
          item.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); item.click(); }
          });
        });

        renderArtefact('readiness');
      })();

      // Init

      showRoute();

    })();
  
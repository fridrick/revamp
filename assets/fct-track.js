/* FCT conversion tracking layer.
   Always safe: with no analytics ID configured it only fills window.dataLayer (no network requests, no cookies).
   Events: cta_click, book_call_click, email_click, phone_click, file_download, generate_lead, calculator_use, scroll_50, scroll_90, faq_open. */
(function () {
  /* Analytics IDs. Leave empty to load nothing. To switch on: add the ID here and allow the vendor domain in each page's Content-Security-Policy.
     ga4: GA4 measurement ID, gtm: Tag Manager container ID, plausible: your domain e.g. "fridrickcybertech.com" */
  var cfg = { ga4: 'G-Z8V70YJH5G', gtm: 'GTM-TGBVCBF2', plausible: '' };
  window.dataLayer = window.dataLayer || [];
  var seen = {};

  function send(name, params) {
    params = params || {};
    params.page_path = location.pathname;
    window.dataLayer.push({ event: name, ...params });
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params); } catch (e) {}
    try { if (typeof window.plausible === 'function') window.plausible(name, { props: params }); } catch (e) {}
  }
  window.fctTrack = send;

  /* Analytics load only after the visitor allows them in Cookie settings (assets/fct-consent.js); never when Global Privacy Control is on. */
  window.__fctNeedsConsent = !!(cfg.ga4 || cfg.gtm || cfg.plausible);
  function allowed() { return !!(window.fctConsent && window.fctConsent.get().analytics); }
  var started = false;
  function startAnalytics() {
  if (started || !allowed()) return; started = true;
  if (cfg.ga4 && /^G-[A-Z0-9]+$/.test(cfg.ga4)) {
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', cfg.ga4, { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
    var g = document.createElement('script');
    g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga4);
    document.head.appendChild(g);
  }
  if (cfg.gtm && /^GTM-[A-Z0-9]+$/.test(cfg.gtm)) {
    /* Tag Manager loads only after analytics consent. Ad storage stays denied, so any ad tags in the container remain blocked. */
    if (typeof window.gtag !== 'function') window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var t = document.createElement('script');
    t.async = true; t.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(cfg.gtm);
    document.head.appendChild(t);
  }
  if (cfg.plausible) {
    var p = document.createElement('script');
    p.defer = true; p.setAttribute('data-domain', cfg.plausible); p.src = 'https://plausible.io/js/script.tagged-events.js';
    document.head.appendChild(p);
    window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
  }
  }
  startAnalytics();
  window.addEventListener("fct:consent", startAnalytics);
  window.addEventListener("load", startAnalytics);

  /* Apollo website tracker: loads only after the visitor allows Marketing in Cookie settings (assets/fct-consent.js); never when Global Privacy Control is on. */
  var APOLLO_APP_ID = "6afd73ad0d4d93000ce2dc24";
  var apolloStarted = false;
  function startApollo() {
    if (apolloStarted || !(window.fctConsent && window.fctConsent.get().marketing)) return; apolloStarted = true;
    var n = Math.random().toString(36).substring(7), o = document.createElement("script");
    o.src = "https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache=" + n;
    o.async = true; o.defer = true;
    o.onload = function () { try { window.trackingFunctions.onLoad({ appId: APOLLO_APP_ID }); } catch (e) {} };
    document.head.appendChild(o);
  }
  startApollo();
  window.addEventListener("fct:consent", startApollo);
  window.addEventListener("load", startApollo);

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '', label = (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (/tidycal\.com/i.test(h)) send('book_call_click', { label: label });
    else if (/forms\.cloud\.microsoft/i.test(h)) send('diagnostic_click', { label: label });
    else if (/^mailto:/i.test(h)) send('email_click', { label: h.slice(7, 60) });
    else if (/^tel:/i.test(h)) send('phone_click', { label: label });
    else if (/\.pdf(\?|$)/i.test(h)) send('file_download', { label: h.split('/').pop().slice(0, 60) });
    else if (/(^|\/)contact\.html/i.test(h) || a.classList.contains('fx-btn--p') || a.classList.contains('rz-btn--p')) send('cta_click', { label: label, to: h.slice(0, 80) });
  }, true);

  document.addEventListener('fct:delivered', function (e) {
    var f = e.target && e.target.id ? e.target.id : 'form';
    send('generate_lead', { form_id: f });
  }, true);

  var tool = document.getElementById('tool');
  if (tool) tool.addEventListener('change', function () { if (!seen.calc) { seen.calc = 1; send('calculator_use'); } }, true);

  var qs = document.querySelectorAll('details');
  qs.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open && !seen['q' + qs.length + (d.textContent || '').length]) { seen['q' + qs.length + (d.textContent || '').length] = 1; send('faq_open'); } }); });

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var h = document.documentElement, p = (h.scrollTop + window.innerHeight) / Math.max(h.scrollHeight, 1);
      if (p > 0.5 && !seen.s50) { seen.s50 = 1; send('scroll_50'); }
      if (p > 0.9 && !seen.s90) { seen.s90 = 1; send('scroll_90'); }
    });
  }, { passive: true });
})();

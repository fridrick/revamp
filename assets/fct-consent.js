/* Cookie settings and form notices.
   - "Cookie settings" (footer, and any [data-fct-cookies] button) opens a preferences dialog. Choices are stored in this
     browser only (localStorage "fct-consent-v1") and announced with the "fct:consent" event so analytics can wait for them.
   - Global Privacy Control: when the browser sends it, analytics and marketing default to off and cannot be switched on here.
   - Links to the Microsoft Forms diagnostic show a short notice with a consent checkbox first (once per browser session).
   Nothing here sends data anywhere. */
(function () {
  'use strict';
  var KEY = 'fct-consent-v1', DK = 'fct-diag-ok', gpc = !!(navigator && navigator.globalPrivacyControl);
  var root = document.documentElement, up = /\/(en|industries|legal)\//.test(location.pathname) ? '../' : '';
  var PRIV = up + 'legal/privacy-policy.html';

  function read() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
  function save(a, m) {
    var v = { a: !!a && !gpc, m: !!m && !gpc, t: new Date().toISOString() };
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { }
    try { window.dispatchEvent(new CustomEvent('fct:consent', { detail: v })); } catch (e) { }
    return v;
  }
  window.fctConsent = { get: function () { var v = read(); return { analytics: !!(v && v.a), marketing: !!(v && v.m), decided: !!v, gpc: gpc }; }, open: function () { openPrefs(); } };

  var css = '.fcn-bk{position:fixed;inset:0;z-index:2147483000;background:rgba(6,10,14,.62);display:grid;place-items:center;padding:16px}' +
    '.fcn{box-sizing:border-box;width:min(520px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#101820;color:#e8eef2;border:1px solid rgba(125,255,166,.28);border-radius:18px;padding:24px;box-shadow:0 40px 90px -30px #000;font:400 15px/1.55 var(--fx-b,system-ui,sans-serif)}' +
    '.fcn h2{margin:0 0 8px;color:#fff;font:400 24px/1.2 var(--fx-d,serif)}.fcn p{margin:0 0 12px;color:#c3ced6}.fcn a{color:#7DFFA6}' +
    '.fcn-r{display:flex;gap:14px;align-items:flex-start;justify-content:space-between;padding:12px 0;border-top:1px solid rgba(255,255,255,.12)}' +
    '.fcn-r b{display:block;color:#fff;font-weight:600}.fcn-r small{color:#aebbc4;font-size:13px}' +
    '.fcn-r input{width:44px;height:24px;flex:none;accent-color:#00D929}' +
    '.fcn-b{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}' +
    '.fcn-b button{min-height:44px;padding:0 18px;border-radius:10px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;font:700 13px var(--fx-b,sans-serif);letter-spacing:.05em;text-transform:uppercase;cursor:pointer}' +
    '.fcn-b button.p{background:#00D929;border-color:#00D929;color:#06210D}.fcn-b button:focus-visible,.fcn input:focus-visible{outline:3px solid #7DFFA6;outline-offset:2px}' +
    '@media(max-width:520px){.fcn{padding:20px 18px}.fcn-b button{flex:1 1 100%}}' +
    '.fcn-e{color:#ffb4a8;min-height:1.3em;font-size:14px}' +
    'html body .fx-cookie-link,html body .lg-linkbtn{background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer}' +
    'html body .lg-linkbtn{color:#07651F;font-weight:600}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var last;
  function dlg(html, wire) {
    last = document.activeElement;
    var bk = document.createElement('div'); bk.className = 'fcn-bk';
    var d = document.createElement('div'); d.className = 'fcn'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.tabIndex = -1;
    d.innerHTML = html; bk.appendChild(d); document.body.appendChild(bk);
    function close() { document.removeEventListener('keydown', key, true); if (bk.parentNode) bk.parentNode.removeChild(bk); try { if (last && last.focus) last.focus(); } catch (e) { } }
    function key(e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if (e.key === 'Tab') {
        var f = d.querySelectorAll('button,input,a[href]'); if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    }
    document.addEventListener('keydown', key, true);
    bk.addEventListener('mousedown', function (e) { if (e.target === bk) close(); });
    d.querySelectorAll('[data-x]').forEach(function (b) { b.addEventListener('click', close); });
    wire(d, close);
    var f0 = d.querySelector('input:not([disabled]),button'); (f0 || d).focus();
    return d;
  }

  function openPrefs() {
    var v = read() || {};
    var html = '<h2 id="fcnT">Cookie settings</h2>' +
      '<p>Strictly necessary storage keeps the site working and remembers these choices. Analytics and marketing tools stay off unless you switch them on. We use no advertising cookies. See our <a href="' + PRIV + '#p8">Privacy Policy</a>.</p>' +
      (gpc ? '<p><strong>Global Privacy Control detected.</strong> Analytics and marketing stay off.</p>' : '') +
      '<div class="fcn-r"><label><b>Strictly necessary</b><small>Site operation, security and remembering your choices. Always on.</small></label><input type="checkbox" checked disabled aria-label="Strictly necessary, always on"></div>' +
      '<div class="fcn-r"><label for="fcnA"><b>Analytics</b><small>Understanding traffic and content performance.</small></label><input id="fcnA" type="checkbox"' + (v.a && !gpc ? ' checked' : '') + (gpc ? ' disabled' : '') + '></div>' +
      '<div class="fcn-r"><label for="fcnM"><b>Marketing and CRM tracking</b><small>Recognising returning business visitors and measuring campaigns.</small></label><input id="fcnM" type="checkbox"' + (v.m && !gpc ? ' checked' : '') + (gpc ? ' disabled' : '') + '></div>' +
      '<div class="fcn-b"><button type="button" class="p" data-s="save">Save choices</button><button type="button" data-s="rej">Reject non-essential</button>' + (gpc ? '' : '<button type="button" data-s="all">Accept all</button>') + '<button type="button" data-x>Close</button></div>';
    var d = dlg(html, function (d, close) {
      d.setAttribute('aria-labelledby', 'fcnT');
      d.querySelector('[data-s=save]').addEventListener('click', function () { save(d.querySelector('#fcnA').checked, d.querySelector('#fcnM').checked); close(); });
      d.querySelector('[data-s=rej]').addEventListener('click', function () { save(false, false); close(); });
      var all = d.querySelector('[data-s=all]'); if (all) all.addEventListener('click', function () { save(true, true); close(); });
    });
  }

  function openDiag(href) {
    var html = '<h2 id="fcnT">Before you start the diagnostic</h2>' +
      '<p>The Quick Cyber Risk Exposure Diagnostic&#8482; opens on Microsoft Forms in a new tab. Your answers and contact details are collected by FRIDRICK CYBER TECH and processed on Microsoft&rsquo;s platform, as described in our <a href="' + PRIV + '" target="_blank" rel="noopener">Privacy Policy</a>. Please do not include confidential information.</p>' +
      '<label class="fcn-r" style="border-top:0;justify-content:flex-start;cursor:pointer"><input id="fcnC" type="checkbox" style="width:20px;height:20px"><span>I agree to FCT using the details I submit to deliver my results and follow up, and I have read the Privacy Policy.</span></label>' +
      '<p class="fcn-e" role="status" aria-live="polite"></p>' +
      '<div class="fcn-b"><button type="button" class="p" data-s="go">Continue to the diagnostic</button><button type="button" data-x>Cancel</button></div>';
    dlg(html, function (d, close) {
      d.setAttribute('aria-labelledby', 'fcnT');
      d.querySelector('[data-s=go]').addEventListener('click', function () {
        if (!d.querySelector('#fcnC').checked) { d.querySelector('.fcn-e').textContent = 'Please tick the box to continue.'; return; }
        try { sessionStorage.setItem(DK, '1'); } catch (e) { }
        close(); window.open(href, '_blank', 'noopener');
      });
    });
  }

  function diagLink(t) { var a = t && t.closest && t.closest('a[href]'); return a && (a.hasAttribute('data-diag') || /forms\.cloud\.microsoft/i.test(a.getAttribute('href') || '')) ? a : null; }
  function onDiag(e) {
    var a = diagLink(e.target); if (!a) return;
    var ok = false; try { ok = sessionStorage.getItem(DK) === '1'; } catch (x) { }
    if (ok) return;
    e.preventDefault(); e.stopPropagation(); openDiag(a.href);
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-fct-cookies]');
    if (c) { e.preventDefault(); openPrefs(); return; }
    onDiag(e);
  }, true);
  document.addEventListener('auxclick', function (e) { if (e.button === 1) onDiag(e); }, true);

  /* First visit: ask only when a non-essential tool is actually configured on this site. */
  window.addEventListener('load', function () { if (!read() && window.__fctNeedsConsent) openPrefs(); });
})();

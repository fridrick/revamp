/* FCT client-side security layer. Loaded on every page.
   Defence in depth only: the form receiver MUST still validate, sanitise, rate-limit and
   verify Origin/CSRF server-side. Nothing here replaces server-side controls. */
(function () {
  'use strict';

  // 1. Anti-clickjacking fallback (the real control is CSP frame-ancestors / X-Frame-Options in .htaccess)
  try { if (window.top !== window.self) { window.top.location = window.self.location; } } catch (e) { document.documentElement.style.display = 'none'; }

  var CFG = window.FCT_CONFIG || {};
  var loadedAt = Date.now();
  var MAX_FIELD = 5000;      // max characters in any single text field
  var MAX_POSTS = 5;         // max form posts per window
  var WINDOW_MS = 10 * 60 * 1000;
  var MIN_FILL_MS = 2500;    // humans take longer than this to fill a form

  // 2. Per-session CSRF / request token (double-submit style; receiver compares it with the cookie or session)
  function token() {
    try {
      var t = sessionStorage.getItem('fct_csrf');
      if (t) return t;
      var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a);
      t = Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
      sessionStorage.setItem('fct_csrf', t);
      return t;
    } catch (e) { return ''; }
  }

  // 3. Input sanitisation: strip control characters, HTML tags and script-scheme URLs; cap length
  function cleanStr(v) {
    var s = v
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '')
      .replace(/<\s*\/?\s*(script|iframe|object|embed|style|link|meta|svg|math|form|img|body|html|base)[^>]*>?/gi, '')
      .replace(/<[^>]*>/g, '')
      .replace(/\b(javascript|vbscript|data)\s*:/gi, '')
      .replace(/\bon[a-z]+\s*=/gi, '');
    try { s = s.normalize('NFC'); } catch (e) {}
    return s.trim().slice(0, MAX_FIELD);
  }
  function cleanDeep(x) {
    if (typeof x === 'string') return cleanStr(x);
    if (Array.isArray(x)) return x.map(cleanDeep);
    if (x && typeof x === 'object') { var o = {}; Object.keys(x).forEach(function (k) { o[cleanStr(k).slice(0, 100)] = cleanDeep(x[k]); }); return o; }
    return x;
  }

  // 4. Guard every outbound form POST (covers the per-page inline form handlers and fct-forms.js)
  var nativeFetch = window.fetch;
  if (nativeFetch) {
    window.fetch = function (input, init) {
      init = init || {};
      var method = String(init.method || (input && input.method) || 'GET').toUpperCase();
      if (method !== 'POST') return nativeFetch.call(window, input, init);
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var target; try { target = new URL(url, location.href); } catch (e) { return Promise.resolve(new Response(null, { status: 400 })); }
      if (target.protocol !== 'https:' && location.protocol === 'https:') return Promise.resolve(new Response(null, { status: 400 }));  // no downgrade
      if (target.protocol !== 'https:' && target.hostname !== 'localhost' && target.hostname !== '127.0.0.1') return Promise.resolve(new Response(null, { status: 400 }));
      // bot timing + rate limit
      var now = Date.now();
      if (now - loadedAt < MIN_FILL_MS) return Promise.resolve(new Response(null, { status: 429 }));
      var hist = []; try { hist = JSON.parse(sessionStorage.getItem('fct_posts') || '[]').filter(function (t) { return now - t < WINDOW_MS; }); } catch (e) {}
      if (hist.length >= MAX_POSTS) return Promise.resolve(new Response(null, { status: 429 }));
      hist.push(now); try { sessionStorage.setItem('fct_posts', JSON.stringify(hist)); } catch (e) {}

      var tk = token();
      var headers = new Headers(init.headers || {});
      if (CFG.sendCsrfHeader) headers.set('X-FCT-CSRF', tk);   // opt-in: receiver must allow it in CORS
      var body = init.body;
      if (typeof body === 'string') {
        try { var j = cleanDeep(JSON.parse(body)); j.csrf_token = tk; body = JSON.stringify(j); } catch (e) { body = cleanStr(body); }
      } else if (typeof FormData !== 'undefined' && body instanceof FormData) {
        var fd = new FormData();
        body.forEach(function (v, k) { fd.append(cleanStr(k).slice(0, 100), typeof v === 'string' ? cleanStr(v) : v); });
        fd.set('csrf_token', tk);
        body = fd;
      }
      init = Object.assign({}, init, { headers: headers, body: body, credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin', redirect: 'error' });
      return nativeFetch.call(window, input, init);
    };
  }

  function harden() {
    // 5. External links: block reverse tabnabbing
    document.querySelectorAll('a[target="_blank"]').forEach(function (a) {
      var r = (a.getAttribute('rel') || '').split(/\s+/).filter(Boolean);
      ['noopener', 'noreferrer'].forEach(function (t) { if (r.indexOf(t) < 0) r.push(t); });
      a.setAttribute('rel', r.join(' '));
    });
    // 6. Replacement for inline onerror="this.remove()" (inline handlers are blocked by the CSP)
    document.querySelectorAll('img[data-fallback="remove"]').forEach(function (img) {
      var drop = function () { img.remove(); };
      if (img.complete && img.naturalWidth === 0) drop(); else img.addEventListener('error', drop, { once: true });
    });
    // 7. Forms: limits, honeypot, autocomplete hygiene
    document.querySelectorAll('form').forEach(function (f) {
      f.setAttribute('autocomplete', f.getAttribute('autocomplete') || 'on');
      f.querySelectorAll('input[type=text],input[type=email],input[type=tel],input[type=url],input:not([type])').forEach(function (i) { if (!i.maxLength || i.maxLength < 0) i.maxLength = 200; });
      f.querySelectorAll('textarea').forEach(function (t) { if (!t.maxLength || t.maxLength < 0) t.maxLength = MAX_FIELD; });
      f.querySelectorAll('input[type=password]').forEach(function (p) { p.setAttribute('autocomplete', 'current-password'); });
      if (!f.querySelector('[name="website"]') && f.method.toLowerCase() !== 'get') {
        var hp = document.createElement('input');
        hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true');
        hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
        f.appendChild(hp);
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', harden); else harden();
})();

/* Form delivery: every CTA/contact/lead form on the site posts here (Web3Forms).
   The access key is a public, client-side key by design (it can only submit forms).
   Spam protection: hCaptcha (enabled for this form in the Web3Forms dashboard, Spam & Security).
   Web3Forms checks the captcha token server-side, so bots that skip the widget are rejected. */
window.FCT_CONFIG = window.FCT_CONFIG || {};
window.FCT_CONFIG.formEndpoint = 'https://api.web3forms.com/submit';
window.FCT_CONFIG.web3formsKey = '4239f39f-9e4a-46df-8d1b-de661ee4ba1a';

/* 1. Adds the access key, a readable subject, the captcha token and flattened fields
      to any request sent to Web3Forms, whether the page posts FormData or JSON. */
(function () {
  var EP = window.FCT_CONFIG.formEndpoint, native = window.fetch;
  if (!native) return;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url !== EP || !init || !init.body) return native.apply(this, arguments);
    var src = {};
    try {
      if (typeof init.body === 'string') src = JSON.parse(init.body);
      else if (typeof FormData !== 'undefined' && init.body instanceof FormData) init.body.forEach(function (v, k) { if (typeof v === 'string') src[k] = v; });
      else return native.apply(this, arguments);
    } catch (e) { return native.apply(this, arguments); }
    var fd = new FormData();
    fd.append('access_key', window.FCT_CONFIG.web3formsKey);
    Object.keys(src).forEach(function (k) {
      var v = src[k];
      if (v === null || v === undefined || v === '' || k === 'website' || k === 'h-captcha-response') return;
      fd.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
    });
    var where = src.source_page || src.source || src.page || src.form_id || location.pathname;
    fd.append('subject', 'FCT website enquiry: ' + where);
    fd.append('from_name', 'FCT Website');
    fd.append('page_url', location.href);
    var cap = window.__fctCaptcha;
    if (cap) fd.append('h-captcha-response', cap);
    var form = window.__fctCaptchaForm;
    window.__fctCaptcha = window.__fctCaptchaForm = null;
    function resetCaptcha() {
      try {
        var f = form && form.querySelector('iframe[data-hcaptcha-widget-id]');
        if (f && window.hcaptcha) window.hcaptcha.reset(f.getAttribute('data-hcaptcha-widget-id'));
      } catch (e) { /* widget will refresh on next challenge */ }
    }
    return native.call(this, EP, { method: 'POST', headers: { 'Accept': 'application/json' }, body: fd })
      .then(function (r) { resetCaptcha(); return r; }, function (e) { resetCaptcha(); throw e; });
  };
})();

/* 2. hCaptcha on every lead form (any form with an email field), loaded through the Web3Forms client script. */
(function () {
  var MSG = 'Please complete the security check above the button, then send again.';
  function init() {
    var added = false;
    document.querySelectorAll('form').forEach(function (f) {
      if (!f.querySelector('input[type=email]')) return;
      if (f.querySelector('.h-captcha')) { added = true; return; }
      var btn = f.querySelector('button[type=submit],button:not([type]),input[type=submit]');
      if (!btn) return;
      var anchor = btn; while (anchor.parentNode && anchor.parentNode !== f) anchor = anchor.parentNode;
      var wrap = document.createElement('div');
      wrap.className = 'fct-captcha';
      wrap.style.cssText = 'grid-column:1/-1;margin:.5rem 0;max-width:100%;min-height:78px';
      var d = document.createElement('div');
      d.className = 'h-captcha'; d.setAttribute('data-captcha', 'true');
      wrap.appendChild(d);
      f.insertBefore(wrap, anchor);
      added = true;
    });
    if (!added) return;
    var s = document.createElement('script');
    s.src = 'https://web3forms.com/client/script.js'; s.async = true; s.defer = true;
    document.body.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  /* Block a submit until the captcha is solved. Runs before the page's own handlers. */
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.querySelector || !f.querySelector('.fct-captcha')) return;
    var t = f.querySelector('textarea[name="h-captcha-response"]');
    var v = t && t.value;
    if (!v) {
      e.preventDefault(); e.stopImmediatePropagation();
      var st = f.querySelector('[role=status],.form-status,[data-status],.ct-st,#formMessage');
      if (st) { st.textContent = MSG; st.classList.add('is-visible', 'is-error', 'e'); st.style.display = 'block'; }
      var w = f.querySelector('.fct-captcha'); if (w) w.scrollIntoView({ block: 'nearest' });
      return;
    }
    window.__fctCaptcha = v; window.__fctCaptchaForm = f;
  }, true);
})();

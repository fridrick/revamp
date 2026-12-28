/* Form delivery: every CTA/contact/lead form on the site posts here (Web3Forms).
   The access key is a public, client-side key by design (it can only submit forms).
   Spam protection: hCaptcha (enabled for this form in the Web3Forms dashboard, Spam & Security).
   Web3Forms checks the captcha token server-side, so bots that skip the widget are rejected. */
window.FCT_CONFIG = window.FCT_CONFIG || {};
window.FCT_CONFIG.formEndpoint = 'https://api.web3forms.com/submit';
window.FCT_CONFIG.web3formsKey = '4239f39f-9e4a-46df-8d1b-de661ee4ba1a';

/* Email block list (checked in the browser before any form is sent). Blocks public and disposable email domains.
   domains:   blocks the domain and all its subdomains, e.g. "example.com" also blocks a@mail.example.com
   addresses: blocks one exact address.  Add entries in lower case. */
window.FCT_CONFIG.emailBlocklist = {
  domains: [
    /* public / personal email providers (work email required) */
    "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "yahoo.in", "yahoo.fr", "yahoo.de", "yahoo.es", "yahoo.it", "yahoo.com.au", "yahoo.com.br", "ymail.com", "rocketmail.com",
    "hotmail.com", "hotmail.co.uk", "hotmail.fr", "hotmail.de", "hotmail.es", "hotmail.it", "outlook.com", "outlook.in", "live.com", "live.co.uk", "live.in", "msn.com", "windowslive.com",
    "aol.com", "aim.com", "icloud.com", "me.com", "mac.com", "protonmail.com", "proton.me", "pm.me", "tutanota.com", "tuta.io", "tutamail.com", "zoho.com", "zohomail.com", "zohomail.in",
    "gmx.com", "gmx.net", "gmx.de", "gmx.co.uk", "mail.com", "email.com", "usa.com", "inbox.com", "fastmail.com", "fastmail.fm", "hushmail.com", "rediffmail.com", "rediff.com",
    "yandex.com", "yandex.ru", "mail.ru", "bk.ru", "list.ru", "inbox.ru", "qq.com", "163.com", "126.com", "sina.com", "naver.com", "daum.net", "hanmail.net",
    "web.de", "t-online.de", "freenet.de", "orange.fr", "wanadoo.fr", "free.fr", "laposte.net", "libero.it", "virgilio.it", "btinternet.com", "sky.com", "talktalk.net", "comcast.net",
    "verizon.net", "att.net", "sbcglobal.net", "bellsouth.net", "cox.net", "charter.net", "earthlink.net", "juno.com", "optonline.net", "mail.in", "indiatimes.com", "sify.com", "in.com",
    /* disposable / temporary mail services */
    "mailinator.com", "mailinator.net", "guerrillamail.com", "guerrillamail.net", "guerrillamail.org", "guerrillamail.biz", "guerrillamail.de", "guerrillamailblock.com", "grr.la", "sharklasers.com", "spam4.me",
    "10minutemail.com", "10minutemail.net", "10minutemail.co.uk", "20minutemail.com", "30minutemail.com", "tempmail.com", "temp-mail.org", "temp-mail.io", "tempmail.net", "tempmail.dev", "tempmailo.com", "tempr.email", "temp-mails.com",
    "yopmail.com", "yopmail.net", "yopmail.fr", "cool.fr.nf", "jetable.org", "trashmail.com", "trashmail.net", "trashmail.de", "trashmail.io", "trash-mail.com", "throwawaymail.com", "throwam.com",
    "getnada.com", "nada.email", "maildrop.cc", "mailnesia.com", "mailcatch.com", "mailsac.com", "mailnull.com", "mintemail.com", "spamgourmet.com", "spamgourmet.net", "tempinbox.com", "dispostable.com", "fakeinbox.com",
    "fakemail.net", "fakemailgenerator.com", "emailondeck.com", "email-fake.com", "emailfake.com", "dropmail.me", "discard.email", "discardmail.com", "discardmail.de", "mohmal.com", "burnermail.io", "anonaddy.com", "anonaddy.me",
    "33mail.com", "moakt.com", "moakt.cc", "tmpmail.org", "tmpmail.net", "tmail.ws", "tempail.com", "tempm.com", "tempmailaddress.com", "temporarymail.com", "mytemp.email", "mailtemp.net", "mail-temp.com",
    "instaddr.win", "inboxkitten.com", "harakirimail.com", "mailforspam.com", "spambox.us", "spamex.com", "spamfree24.org", "spamhole.com", "spaml.com", "incognitomail.org", "mailexpire.com", "mailmoat.com",
    "mt2015.com", "mvrht.net", "getairmail.com", "airmail.cc", "owlymail.com", "rmqkr.net", "wegwerfmail.de", "wegwerfmail.net", "wegwerfmail.org", "einrot.com", "armyspy.com", "cuvox.de", "dayrep.com", "fleckens.hu",
    "gustr.com", "jourrapide.com", "rhyta.com", "superrito.com", "teleworm.us", "bugmenot.com", "deadaddress.com", "dodgit.com", "dontreg.com", "e4ward.com", "gishpuppy.com", "haltospam.com", "kasmail.com", "mailzilla.com",
    "mailtothis.com", "meltmail.com", "nospam.ze.tc", "noclickemail.com", "objectmail.com", "pookmail.com", "quickinbox.com", "safetymail.info", "sogetthis.com", "stuffmail.de", "trbvm.com", "vomoto.com", "zoemail.net"
    /* add your own domains here, e.g. "spamdomain.com" */
  ],
  addresses: [
    /* add exact addresses here, e.g. "someone@example.com" */
  ]
};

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
      if (v === null || v === undefined || v === '' || k === 'website' || k === 'h-captcha-response' || k === 'subject') return;
      fd.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v));
    });
    var where = src.source_page || src.source || src.page || src.form_id || location.pathname;
    fd.append('subject', src.subject ? String(src.subject) : 'FCT website enquiry: ' + where);
    if (src.email && !src.replyto) fd.append('replyto', String(src.email));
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

  var BLOCKMSG = 'Please use your work email address. Personal, public and temporary email addresses are not accepted.';
  function say(f, text) {
    var st = f.querySelector('[role=status],.form-status,[data-status],.ct-st,#formMessage');
    if (st) { st.textContent = text; st.classList.add('is-visible', 'is-error', 'e'); st.style.display = 'block'; }
  }
  /* Returns the first email input whose address or domain is on the block list. */
  function blockedEmail(f) {
    var bl = window.FCT_CONFIG.emailBlocklist || {};
    var doms = (bl.domains || []).map(function (d) { return String(d).trim().toLowerCase().replace(/^@/, ''); });
    var addrs = (bl.addresses || []).map(function (a) { return String(a).trim().toLowerCase(); });
    var inputs = f.querySelectorAll('input[type=email]');
    for (var i = 0; i < inputs.length; i++) {
      var v = (inputs[i].value || '').trim().toLowerCase();
      if (!v) continue;
      var host = v.slice(v.lastIndexOf('@') + 1);
      if (addrs.indexOf(v) > -1) return inputs[i];
      for (var j = 0; j < doms.length; j++) {
        if (doms[j] && (host === doms[j] || host.slice(-(doms[j].length + 1)) === '.' + doms[j])) return inputs[i];
      }
    }
    return null;
  }

  /* Block a submit until the email is allowed and the captcha is solved. Runs before the page's own handlers. */
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.querySelector) return;
    var bad = blockedEmail(f);
    if (bad) {
      e.preventDefault(); e.stopImmediatePropagation();
      bad.setAttribute('aria-invalid', 'true');
      say(f, BLOCKMSG); try { bad.focus(); } catch (x) {}
      return;
    }
    if (!f.querySelector('.fct-captcha')) return;
    var t = f.querySelector('textarea[name="h-captcha-response"]');
    var v = t && t.value;
    if (!v) {
      e.preventDefault(); e.stopImmediatePropagation();
      say(f, MSG);
      var w = f.querySelector('.fct-captcha'); if (w) w.scrollIntoView({ block: 'nearest' });
      return;
    }
    window.__fctCaptcha = v; window.__fctCaptchaForm = f;
  }, true);
})();
window.FCT_CONFIG.bookingUrl = 'https://tidycal.com/fridrick-cyber-tech/discovery-call';

/* 3. Dialogs open as "modal" in the top layer, which hides the hCaptcha challenge popup behind them and makes the
      captcha impossible to complete. Open them as normal fixed-position dialogs with our own backdrop instead. */
(function () {
  if (typeof HTMLDialogElement === 'undefined') return;
  HTMLDialogElement.prototype.showModal = function () {
    var d = this;
    if (d.open) return;
    d.show();
    d.classList.add('fct-modal');
    d.setAttribute('aria-modal', 'true');
    var bk = document.createElement('div');
    bk.className = 'fct-dlg-bk';
    bk.addEventListener('click', function () { d.close(); });
    document.body.appendChild(bk);
    function onKey(e) { if (e.key === 'Escape') d.close(); }
    document.addEventListener('keydown', onKey);
    d.addEventListener('close', function () {
      document.removeEventListener('keydown', onKey);
      if (bk.parentNode) bk.parentNode.removeChild(bk);
      d.classList.remove('fct-modal');
    }, { once: true });
  };
})();

/* News & Insights subscription form. Posts through the site's Web3Forms setup (assets/fct-config.js), which adds the
   access key and hCaptcha token and enforces the work-email rule before this handler runs. */
(function () {
  'use strict';
  var f = document.getElementById('nsForm');
  if (!f) return;
  var st = f.querySelector('.ns-st'), btn = f.querySelector('.ns-btn');
  function say(t, c) { st.textContent = t; st.className = 'ns-st' + (c ? ' ' + c : ''); }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (f.website.value) return;
    var email = f.email.value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { say('Please enter a valid email address.', 'e'); f.email.focus(); return; }
    if (!f.consent.checked) { say('Please tick the consent box to subscribe.', 'e'); return; }
    var cfg = window.FCT_CONFIG || {}, EP = cfg.formEndpoint;
    if (!EP) { say('This form is not connected yet, so nothing was sent. Please try again later.', 'e'); return; }
    var d = new FormData();
    d.append('email', email);
    d.append('source', f.getAttribute('data-source') || 'news-subscribe');
    d.append('consent', 'yes');
    d.append('subject', 'FCT News & Insights subscription');
    btn.disabled = true; say('Sending...');
    fetch(EP, { method: 'POST', body: d })
      .then(function (r) { return r.json().catch(function () { return { success: r.ok }; }); })
      .then(function (j) {
        if (!j || !j.success) throw 0;
        say('Thank you. You are subscribed to new articles.', 'ok');
        f.reset();
      })
      .catch(function () { say('We could not send that just now. Please try again, or email contact@fridrickcybertech.com.', 'e'); })
      .then(function () { btn.disabled = false; });
  });
})();

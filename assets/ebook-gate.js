/* Ebook library: collect a work email in exchange for the free PDF, and sign people up for new-ebook announcements. */
(function () {
  'use strict';
  var dlg = document.getElementById('get-ebook');
  var meta = document.querySelector('meta[name="fct-lead-endpoint"]');
  var EP = (meta && meta.content) || '';
  var current = { slug: '', title: '' };
  var opener = null;

  function track(name, params) { if (window.fctTrack) window.fctTrack(name, params || {}); }

  function resetCaptcha(form) {
    try {
      var f = form.querySelector("iframe[data-hcaptcha-widget-id]");
      if (f && window.hcaptcha) window.hcaptcha.reset(f.getAttribute("data-hcaptcha-widget-id"));
    } catch (e) { /* widget refreshes on next challenge */ }
  }

  function openDialog(slug, title, trigger) {
    if (!dlg) return;
    current = { slug: slug, title: title };
    opener = trigger || null;
    var form = dlg.querySelector('form'), ok = dlg.querySelector('.eb-ok');
    form.hidden = false; ok.hidden = true; form.reset();
    resetCaptcha(form);
    form.querySelectorAll('[aria-invalid]').forEach(function (i) { i.removeAttribute('aria-invalid'); });
    form.querySelectorAll('.err').forEach(function (e) { e.textContent = ''; });
    var st = form.querySelector('[data-status]'); if (st) st.textContent = '';
    dlg.querySelector('#eb-dt').textContent = 'Get: ' + title;
    if (dlg.showModal) { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
    var first = form.querySelector('input:not([type=hidden])'); if (first) first.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ebook]');
    if (t) { e.preventDefault(); openDialog(t.getAttribute('data-ebook'), t.getAttribute('data-title') || 'the ebook', t); return; }
    var c = e.target.closest && e.target.closest('[data-close]');
    if (c && dlg) { dlg.close(); return; }
    if (e.target === dlg) dlg.close();
  });
  if (dlg) dlg.addEventListener('close', function () { if (opener && opener.focus) opener.focus(); });

  function validate(form) {
    var bad = null;
    form.querySelectorAll('input[required]').forEach(function (i) {
      var ok = i.type === 'checkbox' ? i.checked
        : i.type === 'email' ? /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(i.value.trim())
        : i.value.trim().length > 1;
      i.setAttribute('aria-invalid', ok ? 'false' : 'true');
      var lab = i.closest('label'), er = lab && lab.querySelector('.err');
      if (er) er.textContent = ok ? '' : (i.type === 'email' ? 'Enter a valid work email, like name@company.com.' : 'This field is required.');
      if (!ok && !bad) bad = i;
    });
    return bad;
  }

  function send(form, data, done) {
    var st = form.querySelector('[data-status]'), btn = form.querySelector('button[type=submit]');
    if (!EP) { st.textContent = 'Delivery is not available right now. Please email contact@fridrickcybertech.com.'; return; }
    st.textContent = 'Sending...'; btn.disabled = true;
    fetch(EP, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.success === false) throw 0; done(); }); })
      .catch(function () { st.textContent = 'We could not send that. Check your connection and try again.'; })
      .then(function () { btn.disabled = false; });
  }

  document.querySelectorAll('form[data-kind]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var st = form.querySelector('[data-status]');
      var bad = validate(form);
      if (bad) { st.textContent = bad.type === 'checkbox' ? 'Tick the consent box to continue.' : 'Fix the highlighted field.'; bad.focus(); return; }
      if (form.website && form.website.value) return;
      var isDl = form.getAttribute('data-kind') === 'download';
      var data = {
        lead_magnet: isDl ? 'ebook-' + current.slug : 'ebook-announcements',
        ebook_title: isDl ? current.title : '',
        funnel_stage: isDl ? 'tofu' : 'nurture',
        source: 'ebooks', page: location.pathname, consent: true,
        subscribe: isDl ? !!(form.subscribe && form.subscribe.checked) : true,
        email: form.email.value.trim(), submitted_at: new Date().toISOString()
      };
      data.subject = isDl ? "Ebook download: " + current.title : "Ebook subscription: new ebook announcements";
      if (form.name) data.name = form.name.value.trim();
      send(form, data, function () {
        track('generate_lead', { form_id: isDl ? 'ebook_download' : 'ebook_subscribe', ebook: isDl ? current.slug : 'announcements' });
        document.dispatchEvent(new Event('fct:delivered'));
        if (isDl) {
          var ok = dlg.querySelector('.eb-ok'), a = ok.querySelector('[data-dl]');
          a.href = 'assets/downloads/ebooks/fct-' + current.slug + '.pdf';
          a.addEventListener('click', function () { track('file_download', { file_name: 'fct-' + current.slug + '.pdf' }); }, { once: true });
          var so = ok.querySelector('[data-subok]'); so.hidden = !data.subscribe;
          form.hidden = true; ok.hidden = false;
          var h = ok.querySelector('h2'); h.focus();
        } else {
          form.querySelectorAll('label,button,.fct-captcha,[data-status]').forEach(function (x) { x.hidden = true; });
          var okp = form.querySelector('[data-ok]'); okp.hidden = false;
        }
      });
    });
  });
})();

document.querySelectorAll('.magnet-form,#contactForm,#homeBookingForm,.fct-cta-form,#podcastForm,#leadForm').forEach(form => {
  const status = form.querySelector('[role=status],.form-status,#formMessage') || document.querySelector('#formMessage');
  const download = form.querySelector('.download-result');
  const button = form.querySelector('button[type=submit],button:not([type])');
  for (const field of form.querySelectorAll('[data-required]')) field.required = true;
  if (!status || !button) return;
  status.setAttribute('role','status');
  function message(text, isError = false) {
    status.textContent = text;
    status.classList.add('is-visible');
    status.classList.toggle('is-error', isError);
    status.style.display = 'block';
  }
  form.addEventListener('invalid', event => {
    event.target.setAttribute('aria-invalid','true');
    message('Please check the highlighted field.', true);
  }, true);
  form.addEventListener('input', event => {
    if (event.target.validity?.valid) event.target.removeAttribute('aria-invalid');
    if (download) download.hidden = true;
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (download) download.hidden = true;
    if (button.disabled || !form.reportValidity()) return;
    const fields = new FormData(form);
    if (fields.get('website')) return;
    const endpoint = window.FCT_CONFIG?.formEndpoint;
    if (!endpoint) {
      message('Online delivery is awaiting connection. Please use the direct contact option.', true);
      return;
    }
    fields.set('form_id', form.id || 'resource');
    if (!fields.has('source_page')) fields.set('source_page', location.pathname.split('/').pop());
    const headers = {Accept:'application/json'};
    let body = fields;
    if (form.id === 'leadForm') {
      const payload = Object.fromEntries(fields);
      form.dispatchEvent(new CustomEvent('fct:prepare',{detail:payload}));
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(payload);
    }
    button.disabled = true;
    try {
      const response = await fetch(endpoint,{method:'POST',headers,body});
      if (!response.ok) throw Error('Delivery failed');
      if (download) download.hidden = false;
      message(download ? 'Your worksheet is ready.' : 'Thank you. Your request has been received.');
      form.dispatchEvent(new Event('fct:delivered'));
      if (!download) form.reset();
    } catch {
      message('Delivery failed. Please try again.',true);
    } finally {
      button.disabled = false;
    }
  });
});

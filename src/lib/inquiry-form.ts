const statusStyle = 'rounded-xl border border-slate-200/60 bg-surface-alt p-4 text-sm font-medium text-ink';

export function bindInquiryForm(form: HTMLFormElement | null) {
  const status = form?.querySelector<HTMLElement>('[role="status"]');
  const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!form || !status || !submit) return;

  const configuredKeys = [form.dataset.accessKey, form.dataset.secondaryAccessKey];
  const accessKeys = [...new Set(configuredKeys.map(key => key?.trim()).filter(Boolean))];
  const endpoint = form.dataset.endpoint || 'https://api.web3forms.com/submit';
  const recipients = [form.dataset.fallbackEmail, form.dataset.secondaryEmail].filter(Boolean).join(',');
  const submitLabel = submit.textContent?.trim() || 'Submit Inquiry';
  submit.disabled = false;

  function offerEmail(fields: FormData, failed: boolean) {
    if (!status) return;
    window.dispatchEvent(new CustomEvent('midui:inquiry-unsent'));
    const subject = '[Website Inquiry] ' + (fields.get('product') || 'Battery / Energy Storage');
    const optionalFields = [
      ['Email', 'email'], ['Phone/WhatsApp', 'phone'], ['Company', 'company'],
      ['Country', 'country'], ['Company / Country', 'company_country'], ['Product', 'product'],
    ];
    const details = optionalFields.flatMap(([label, name]) => {
      const value = fields.get(name);
      return value ? [label + ': ' + value] : [];
    });
    const body = [...details, '', 'Message:', fields.get('message') || ''].join('\n');
    const link = document.createElement('a');
    link.href = 'mailto:' + recipients + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    link.className = 'font-bold text-brand-dark underline';
    link.textContent = 'send it from your email app';
    status.replaceChildren(
      failed ? 'Automatic submission failed. You can ' : 'Your inquiry is ready. You can ',
      link,
      '.',
    );
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const fields = new FormData(form);
    status.className = statusStyle;
    window.dispatchEvent(new CustomEvent('midui:inquiry-attempt'));
    if (!accessKeys.length) {
      offerEmail(fields, false);
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Sending…';
    status.textContent = 'Sending your inquiry…';
    let delivered = false;
    try {
      for (const key of accessKeys) {
        if (!key) continue;
        const payload = new FormData();
        fields.forEach((value, name) => payload.append(name, value));
        payload.append('access_key', key);
        payload.append('subject', 'New B2B Inquiry: ' + (fields.get('product') || 'Website Contact'));
        try {
          const response = await fetch(endpoint, { method: 'POST', body: payload });
          const result = await response.json();
          if (response.ok && result?.success === true) delivered = true;
        } catch {
          // A configured secondary recipient can still accept the inquiry.
        }
      }
      if (delivered) {
        window.dispatchEvent(new CustomEvent('midui:inquiry-success'));
        status.textContent = 'Thank you! Your inquiry has been received by our engineering sales team.';
        form.reset();
      } else {
        offerEmail(fields, true);
      }
    } finally {
      submit.disabled = false;
      submit.textContent = submitLabel;
    }
  });
}

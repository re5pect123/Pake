// Pake wraps injected files in DOMContentLoaded.
(() => {
  if (window !== window.top) return;
  const hub = 'https://buildappfor.me';
  const page = location.origin + location.pathname;

  function element(tag, text, classes = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = classes;
    return node;
  }

  if (page === hub + '/login' || page === hub + '/login/link') {
    const request = document.querySelector('form[action="/login/link"]');
    if (!request) return;
    const form = element('form', '', 'mt-3');
    const label = element('label', 'Sign-in link from your email', 'form-label');
    const input = element('input', '', 'form-control');
    input.id = label.htmlFor = 'desktop-sign-in-link';
    input.type = 'password';
    input.autocomplete = 'off';
    const hint = element('p', 'Copy your own link from the email and paste it here. Clicking it in your email signs you in only in the browser. If you already used it, request a new link above.', 'form-hint');
    const error = element('p', '', 'text-danger');
    error.setAttribute('role', 'alert');
    error.hidden = true;
    form.append(label, input, hint, error, element('button', 'Continue in this app', 'btn btn-primary w-100'));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const link = input.value.trim();
      input.value = '';
      if (!/^https:\/\/buildappfor\.me\/login\/link\?token=[A-Za-z0-9_-]{43}$/.test(link)) {
        error.textContent = 'Paste the full BuildAppFor.me sign-in link or request a new one above.';
        error.hidden = false;
        input.focus();
        return;
      }
      // The server checks expiry and still requires confirmation before consumption.
      location.replace(link);
    });
    request.after(form);
    return;
  }

  // A WebView cannot replay an app launch POST in a new window.
  if (page === hub + '/apps') {
    for (const form of document.querySelectorAll('form[action^="/apps/"][action$="/open"][target="_blank"]')) {
      form.removeAttribute('target');
    }
  }

  const products = [
    ['nokofy', 'https://tools.nokofy.com', '/nokofyseo/gsc', '/nokofyseo/gsc/connect'],
    ['inowara', 'https://app.inowara.com', '/nalog/integracije#gsc', '/nalog/integracije/gsc/connect']
  ];
  for (const [slug, origin, settings, connect] of products) {
    const step = hub + '/apps#desktop-gsc-' + slug;
    if (page === origin + settings.split('#')[0]) {
      const link = document.querySelector('a[href="' + connect + '"]');
      if (!link) return;
      const button = element('button', link.textContent.trim() + ' in browser', link.className);
      button.type = 'button';
      button.addEventListener('click', () => location.assign(step));
      link.replaceWith(button);
      return;
    }
    // Only the configured Pake origin can open the system browser.
    if (location.href !== step) continue;
    const address = hub + '/apps/' + slug + '/go?next=' + settings;
    const panel = element('dialog', '', 'p-4 border rounded-3 w-50 bg-body text-body');
    const instructions = element('p', 'Sign in with the same BuildAppFor.me account and check the website before connecting Google. Then return here and refresh.');
    const open = element('button', 'Open browser', 'btn btn-primary');
    const refresh = element('button', 'Refresh connection', 'btn btn-outline-primary ms-2');
    const cancel = element('button', 'Cancel', 'btn btn-link');
    const status = element('p', '', 'mt-3');
    status.setAttribute('role', 'status');
    const fallback = element('code', address);
    fallback.hidden = true;
    panel.append(element('h2', 'Connect Search Console'), instructions, open, refresh, cancel, status, fallback);
    document.body.append(panel);
    cancel.addEventListener('click', () => panel.close());
    panel.addEventListener('close', () => location.replace(address));
    refresh.addEventListener('click', () => panel.close());
    open.addEventListener('click', async () => {
      fallback.hidden = false;
      status.textContent = 'If you do not see the settings after signing in, copy this address into the browser:';
      try {
        await window.__PAKE_NATIVE__.shell.open(address);
      } catch {
        status.textContent = 'Could not open your browser. Copy this address into it:';
      }
    });
    panel.showModal();
  }
})();

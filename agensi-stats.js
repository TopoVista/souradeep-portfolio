(() => {
  'use strict';
  const panel = document.querySelector('[data-agensi-stats]');
  if (!panel) return;
  const counts = document.querySelectorAll('[data-agensi-count]');
  const total = panel.querySelector('[data-agensi-total]');
  const list = panel.querySelector('[data-agensi-leaders]');
  const feedback = panel.querySelector('[data-agensi-status]');
  const refresh = panel.querySelector('[data-agensi-refresh]');
  const api = (location.hostname === 'souradeep-engineering-portfolio.onrender.com'
    ? 'https://souradeep-engineering-portfolio.vercel.app' : '') + '/api/agensi-stats';
  const format = new Intl.NumberFormat('en-US');
  const date = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' });
  const validInt = n => Number.isSafeInteger(n) && n >= 0;
  const valid = data => validInt(data?.total) && validInt(data.count) && Number.isFinite(Date.parse(data.checkedAt))
    && Array.isArray(data.top) && data.top.length <= Math.min(data.count, 5)
    && data.top.every(s => validInt(s.uses) && s.uses > 0 && s.uses <= data.total
      && typeof s.name === 'string' && s.name.length > 0 && s.name.length <= 200 && /^[a-z0-9-]+$/.test(s.slug));
  let latest, running = false, triedAt = 0;
  function render(data) {
    for (const count of counts) count.textContent = format.format(data.count);
    total.textContent = format.format(data.total);
    list.replaceChildren(...data.top.map(({ slug, name, uses }) => {
      const li = document.createElement('li');
      const anchor = document.createElement('a');
      anchor.href = 'https://www.agensi.io/skills/' + slug;
      anchor.textContent = name;
      const value = document.createElement('span');
      value.textContent = format.format(uses) + (uses === 1 ? ' use' : ' uses');
      li.append(anchor, value);
      return li;
    }));
  }
  async function check() {
    if (running) return;
    running = true;
    triedAt = Date.now();
    refresh.disabled = true;
    let received = false;
    try {
      const response = await fetch(api, { credentials: 'omit', signal: AbortSignal.timeout(10_000) });
      if (!response.ok) throw Error('Agensi unavailable');
      const data = await response.json();
      if (!valid(data)) throw Error('Invalid Agensi response');
      if (!latest || Date.parse(data.checkedAt) >= Date.parse(latest.checkedAt)) {
        latest = data;
        render(data);
        received = !data.stale;
      }
    } catch { /* Keep last verified figures, with their timestamp. */ }
    finally {
      if (latest) {
        const when = date.format(new Date(latest.checkedAt));
        feedback.textContent = (received ? 'Checked ' : 'Last available: ') + when + '.'
          + (latest.top.length ? '' : ' No uses recorded yet.');
      } else feedback.textContent = 'Usage is temporarily unavailable. See the Agensi storefront.';
      refresh.disabled = false;
      running = false;
    }
  }
  function whenVisible() {
    if (!document.hidden && Date.now() - triedAt >= 55_000) check();
  }
  refresh.hidden = false;
  refresh.addEventListener('click', check);
  document.addEventListener('visibilitychange', whenVisible);
  setInterval(whenVisible, 60_000);
  whenVisible();
})();

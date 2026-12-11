(() => {
  'use strict';
  const root = document.querySelector('[data-profile-stats]');
  if (!root) return;
  const render = 'souradeep-engineering-portfolio.onrender.com';
  const api = (location.hostname === render ? 'https://souradeep-engineering-portfolio.vercel.app' : '') + '/api/profile-stats';
  const fmt = new Intl.NumberFormat('en-US');
  const timeFmt = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit', month: 'short', day: 'numeric' });
  const dateFmt = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });
  const text = (card, field, value) => {
    const el = card.querySelector(`[data-stat="${field}"]`);
    if (el) el.textContent = value == null ? '—' : typeof value === 'number' ? fmt.format(value) : value;
  };
  const svgNs = 'http://www.w3.org/2000/svg';
  const svgEl = (name, attrs = {}) => {
    const node = document.createElementNS(svgNs, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    return node;
  };
  function chart(card, { days, total }) {
    const chartHost = card.querySelector('[data-contribution-chart]');
    const start = Date.parse(days[0][0] + 'T00:00:00Z');
    const firstSunday = start - new Date(start).getUTCDay() * 86400000;
    const svg = svgEl('svg', { viewBox: '0 0 688 108', role: 'img',
      'aria-label': total == null ? 'Daily GitHub contribution activity' : fmt.format(total) + ' contributions across the displayed calendar' });
    let lastMonth;
    for (const [date, level, count] of days) {
      const stamp = Date.parse(date + 'T00:00:00Z');
      const day = Math.round((stamp - firstSunday) / 86400000);
      const col = Math.floor(day / 7);
      const month = date.slice(0, 7);
      if (day % 7 === 0 && month !== lastMonth && col <= 50) {
        lastMonth = month;
        const label = svgEl('text', { x: col * 13, y: 11 });
        label.textContent = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(stamp);
        if (col > 2 || col === 0) svg.append(label);
      }
      const cell = svgEl('rect', { x: col * 13, y: 19 + day % 7 * 13,
        width: 10, height: 10, rx: 2, class: 'activity-level-' + level });
      const title = svgEl('title');
      title.textContent = dateFmt.format(stamp) + ': ' + (count == null ? 'activity level ' + level + ' of 4'
        : fmt.format(count) + (count === 1 ? ' contribution' : ' contributions'));
      cell.append(title);
      svg.append(cell);
    }
    chartHost.replaceChildren(svg);
    if (total !== null) text(card, 'contributions', total);
    card.querySelector('[data-calendar-summary]').hidden = total === null;
  }
  function update(card, provider, data) {
    if (provider === 'github') chart(card, data);
    if (provider === 'leetcode' || provider === 'codeforces') {
      for (const [key, value] of Object.entries(data)) {
        if (['rank', 'badges', 'updatedAt', 'stale'].includes(key)) continue;
        text(card, key, value);
      }
    }
    if (provider === 'codeforces') text(card, 'rank', data.rank ? data.rank.replace(/^./, letter => letter.toUpperCase()) + ' · contest rating' : 'Contest rating');
    if (provider === 'leetcode') {
      const track = card.querySelector('.difficulty-track');
      track.setAttribute('aria-label', `${data.easy} easy, ${data.medium} medium, ${data.hard} hard problems solved`);
      for (const segment of track.querySelectorAll('[data-difficulty]')) segment.style.flexGrow = data[segment.dataset.difficulty];
      track.hidden = false;
    }
    if (provider === 'leetcode') {
      const badges = root.querySelector('[data-stats-source="badges"]');
      text(badges, 'earned', data.badges.length);
      const list = badges.querySelector('[data-live-badges]');
      list.replaceChildren(...data.badges.slice(0, 4).map(name => {
        const span = document.createElement('span');
        span.textContent = name;
        return span;
      }));
    }
  }
  const cards = [...root.querySelectorAll('[data-stats-source]')];
  const refreshButton = root.querySelector('[data-refresh-stats]');
  const status = root.querySelector('[data-stats-feedback]');
  const lastGood = new Map();
  let running = false;
  let lastAttempt = 0;
  async function refresh() {
    if (running) return;
    running = true;
    lastAttempt = Date.now();
    refreshButton.disabled = true;
    let result;
    try {
      const response = await fetch(api, { credentials: 'omit', signal: AbortSignal.timeout(12_000) });
      if (response.ok) result = await response.json();
    } catch { /* Keep the last successful values and show their age. */ }
    let live = 0;
    try {
      for (const card of cards) {
        const provider = card.dataset.statsSource === 'badges' ? 'leetcode' : card.dataset.statsSource;
        const next = result?.[provider];
        if (next && Date.parse(next.updatedAt) >= (Date.parse(lastGood.get(provider)?.updatedAt) || 0)) {
          lastGood.set(provider, next);
        }
        const shown = lastGood.get(provider);
        if (shown) {
          try { update(card, card.dataset.statsSource, shown); } catch { continue; }
          const stale = !next || shown.stale || Date.now() - Date.parse(shown.updatedAt) > 150_000;
          text(card, 'updated', (stale ? 'Last available · ' : 'Checked · ') + timeFmt.format(new Date(shown.updatedAt)));
          if (!stale) live++;
        } else text(card, 'updated', 'Live data unavailable. See official profile.');
      }
      status.textContent = live === cards.length
        ? 'Checks every minute while this page is open.'
        : 'Some sources are temporarily unavailable. The page will retry automatically.';
    } finally {
      refreshButton.disabled = false;
      running = false;
    }
  }
  function refreshWhenVisible() {
    if (!document.hidden && Date.now() - lastAttempt >= 55_000) refresh();
  }
  refreshButton.addEventListener('click', refresh);
  document.addEventListener('visibilitychange', refreshWhenVisible);
  // Fetch on open and return to the tab, without polling in a background tab.
  setInterval(refreshWhenVisible, 60_000);
  refreshWhenVisible();
})();

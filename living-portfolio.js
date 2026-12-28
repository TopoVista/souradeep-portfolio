'use strict';
(function () {
  const waitForLiving = () => {
    if (!window.Living) return;
    Living.part('signal', (page, el) => {
      const state = el.querySelector('[data-signal-state]');
      return { name: 'signal', el, step() {
        if (!page.near(el, .35)) return;
        const p = page.calm ? 1 : Math.max(0, Math.min(1, page.progress(el)));
        el.style.setProperty('--signal-progress', p.toFixed(3));
        if (state) state.textContent = p > .84 ? 'PATH / CHECKABLE' : p > .38 ? 'TRACE / RESOLVING' : 'NOISE / REDACTED';
      }};
    });
    Living.mount('[data-living]', { glide: 10 });
  };
  waitForLiving();

  const rows = [
    ['₹24.0L · baseline', 'Original report: the baseline used for each comparison.'],
    ['₹21.0L · −12.50%', 'SQL definition only: ₹3.0L lower than the original report.'],
    ['₹22.2L · −7.50%', 'Corrected data only: ₹1.8L lower than the original report.'],
    ['₹18.0L · −25.00%', 'Both changes: ₹6.0L lower than the original report.']
  ];
  const entries = {
    metric: { kicker: 'METRICTRACE / SYNTHETIC FIXTURE', title: 'Four replays separate what changed.', copy: 'Choose an immutable data snapshot and SQL definition. The replay isolates data, definition, and interaction effects instead of treating a changed metric as a mystery.', href: '#work-metrictrace', label: 'Open the MetricTrace evidence', controls: true },
    ci: { kicker: 'BASE64-OPS / SIMULATED CI INCIDENT', title: 'A diff is not the same as a safe fix.', copy: 'The evidence panel connects a failed revision, current branch, and candidate working-directory change before a reviewer decides whether it should proceed.', href: '#work-base64-ops', label: 'Open the Base64-Ops evidence' },
    np: { kicker: 'NANOPASS / COMPILER WORKBENCH', title: 'Each transformation stays visible.', copy: 'Source, IR, CFG, SSA, and output give a reader a path through compilation instead of a magic “compiled” result.', href: '#work-nanopass', label: 'Open the NanoPass evidence' },
    tl: { kicker: 'TRUSTLENS / SYNTHETIC DOCUMENTS', title: 'A claim needs its supporting record.', copy: 'The workflow distinguishes support, contradiction, and unresolved scope so a generated answer does not outrun its evidence.', href: '#work-trustlens', label: 'Open the TrustLens evidence' }
  };
  const tabs = [...document.querySelectorAll('[data-lab]')];
  const panel = document.querySelector('#lab-output');
  const setLab = key => {
    const entry = entries[key]; if (!entry || !panel) return;
    tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.lab === key)));
    panel.setAttribute('aria-labelledby', 'tab-' + key);
    panel.querySelector('[data-lab-kicker]').textContent = entry.kicker;
    panel.querySelector('[data-lab-title]').textContent = entry.title;
    panel.querySelector('[data-lab-copy]').textContent = entry.copy;
    const link = panel.querySelector('[data-lab-link]'); link.href = entry.href; link.firstChild.textContent = entry.label + ' ';
    const controls = panel.querySelector('[data-lab-controls]'); controls.hidden = !entry.controls;
    const result = panel.querySelector('[data-lab-result]'); const note = panel.querySelector('[data-lab-note]');
    result.hidden = note.hidden = !entry.controls;
  };
  tabs.forEach(tab => tab.addEventListener('click', () => setLab(tab.dataset.lab)));
  document.querySelectorAll('[data-metric]').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.metric); const [value, note] = rows[index];
    document.querySelectorAll('[data-metric]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('[data-lab-result]').textContent = value;
    document.querySelector('[data-lab-note]').textContent = note;
  }));

  // Existing deep links point to the preserved, fully functional engineering evidence page.
  const legacyIds = new Set(["about", "agentic-patterns", "case-agent-trace-architecture", "case-agent-trace-architecture-title", "case-agent-trace-decisions", "case-agent-trace-decisions-title", "case-agent-trace-outcome", "case-agent-trace-outcome-title", "case-agent-trace-screens", "case-agent-trace-screens-title", "case-agent-trace-story", "case-agent-trace-story-title", "case-agent-trace-system-design", "case-agent-trace-system-title", "case-agent-trace-walkthrough", "case-base64-ops-architecture", "case-base64-ops-architecture-title", "case-base64-ops-decisions", "case-base64-ops-decisions-title", "case-base64-ops-outcome", "case-base64-ops-outcome-title", "case-base64-ops-screens", "case-base64-ops-screens-title", "case-base64-ops-story", "case-base64-ops-story-title", "case-base64-ops-system-design", "case-base64-ops-system-title", "case-base64-ops-title", "case-base64-ops-try", "case-base64-ops-walkthrough", "case-hypothesis-architecture", "case-hypothesis-architecture-title", "case-hypothesis-decisions", "case-hypothesis-decisions-title", "case-hypothesis-outcome", "case-hypothesis-outcome-title", "case-hypothesis-screens", "case-hypothesis-screens-title", "case-hypothesis-story", "case-hypothesis-story-title", "case-hypothesis-system-design", "case-hypothesis-system-title", "case-hypothesis-walkthrough", "case-metrictrace-architecture", "case-metrictrace-architecture-title", "case-metrictrace-decisions", "case-metrictrace-decisions-title", "case-metrictrace-outcome", "case-metrictrace-outcome-title", "case-metrictrace-screens", "case-metrictrace-screens-title", "case-metrictrace-story", "case-metrictrace-story-title", "case-metrictrace-system-design", "case-metrictrace-system-title", "case-metrictrace-title", "case-metrictrace-try", "case-metrictrace-walkthrough", "case-nanopass-architecture", "case-nanopass-architecture-title", "case-nanopass-decisions", "case-nanopass-decisions-title", "case-nanopass-outcome", "case-nanopass-outcome-title", "case-nanopass-screens", "case-nanopass-screens-title", "case-nanopass-story", "case-nanopass-story-title", "case-nanopass-system-design", "case-nanopass-system-title", "case-nanopass-title", "case-nanopass-try", "case-nanopass-walkthrough", "case-trustlens-architecture", "case-trustlens-architecture-title", "case-trustlens-decisions", "case-trustlens-decisions-title", "case-trustlens-outcome", "case-trustlens-outcome-title", "case-trustlens-screens", "case-trustlens-screens-title", "case-trustlens-story", "case-trustlens-story-title", "case-trustlens-system-design", "case-trustlens-system-title", "case-trustlens-title", "case-trustlens-try", "case-trustlens-walkthrough", "certifications-title", "ci-code", "ci-result", "ci-state", "contact-particles", "credentials-ai", "credentials-development", "credentials-networking", "evidence", "gallery", "hire-title", "metric-note", "metric-output", "metrictrace-demo", "metrictrace-four-cell-dashboard", "np-code", "np-result", "np-state", "orch-images", "orch-project-title", "orch-title", "orchestrate-submission", "patterns-title", "project-agent-trace", "project-hypothesis", "project-title-agent-trace", "project-title-base64-ops", "project-title-hypothesis", "project-title-metrictrace", "project-title-nanopass", "project-title-trustlens", "reel-indicator", "reel-next", "reel-prev", "reel-track", "research", "selected-work-title", "skills", "studio-title", "tl-code", "tl-result", "tl-state", "usage-agensi", "usage-agent-trace", "usage-base64-ops", "usage-hypothesis", "usage-metrictrace", "usage-nanopass", "usage-rail-agensi", "usage-rail-agent-trace", "usage-rail-base64-ops", "usage-rail-hypothesis", "usage-rail-metrictrace", "usage-rail-nanopass", "usage-rail-trustlens", "usage-trustlens", "work-agent-trace-title", "work-hypothesis-title"]);
  const routeLegacy = () => {
    let id; try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    if (legacyIds.has(id)) location.replace(new URL("evidence.html#" + encodeURIComponent(id), location.href).href);
  };
  if (legacyIds.has(location.hash.slice(1))) routeLegacy();
  window.addEventListener("hashchange", routeLegacy);
}());

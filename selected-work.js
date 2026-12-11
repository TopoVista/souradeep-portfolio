(() => {
  'use strict';
  const hover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const privacy = navigator.connection;
  const controllers = [];
  let active;
  function stopAll() { if (active) active.stop(); }
  for (const media of document.querySelectorAll('[data-project-preview]')) {
    const project = media.closest('.project-sheet');
    const video = media.querySelector('video');
    const button = media.querySelector('button');
    const state = button.lastElementChild;
    const icon = button.firstElementChild;
    const gallery = media.closest('.usage-gallery');
    let pinned = false, sequence = 0, timer;
    const blocked = () => reduce.matches || privacy?.saveData || document.documentElement.classList.contains('motion-paused');
    const sync = (playing) => {
      media.dataset.playing = String(playing);
      if (playing) gallery.dataset.previewActive = 'true';
      else delete gallery.dataset.previewActive;
      state.textContent = playing ? 'Stop preview' : 'Play preview';
      icon.textContent = playing ? '■' : '▶';
      button.setAttribute('aria-label', `${playing ? 'Stop' : 'Play'} ${media.dataset.title} preview`);
      button.setAttribute('aria-pressed', String(playing));
    };
    const controller = {
      stop() {
        clearTimeout(timer); sequence++; pinned = false;
        video.pause();
        sync(false);
        if (active === controller) active = null;
      }
    };
    async function play(manual) {
      if (document.hidden || (!manual && blocked())) return;
      if (active && active !== controller) active.stop();
      if (manual) pinned = true;
      active = controller;
      const token = ++sequence;
      try {
        if (!video.getAttribute('src')) video.src = video.dataset.src;
        await video.play();
        if (token !== sequence) {
          if (active !== controller) video.pause();
          return;
        }
        sync(true);
      } catch {
        if (token === sequence) controller.stop();
      }
    }
    button.hidden = false;
    button.addEventListener('click', () => {
      if (media.dataset.playing === 'true' || pinned) controller.stop();
      else play(true);
    });
    media.querySelector('.usage-gallery-track').addEventListener('pointerenter', (event) => {
      if (hover.matches && event.pointerType === 'mouse' && !pinned && !blocked()) timer = setTimeout(() => play(false), 180);
    });
    media.addEventListener('pointerleave', () => { if (!pinned) controller.stop(); });
    for (const control of project.querySelectorAll('[data-usage-prev],[data-usage-next]')) control.addEventListener('click', controller.stop);
    project.querySelector('.usage-video').addEventListener('toggle', (event) => { if (event.target.open) stopAll(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) controller.stop(); }, {threshold:.25}).observe(media);
    }
    controllers.push(controller);
  }
  reduce.addEventListener('change', () => { if (reduce.matches) controllers.forEach((item) => item.stop()); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) controllers.forEach((item) => item.stop()); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && active) stopAll(); });
  window.addEventListener('hashchange', () => controllers.forEach((item) => item.stop()));
})();

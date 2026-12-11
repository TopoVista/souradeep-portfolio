(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const now = () => performance.now();
  document.querySelectorAll('.usage-video').forEach((details) => details.addEventListener('toggle', () => { if (!details.open) details.querySelector('video').pause(); }));
  document.querySelectorAll('[data-usage-gallery]').forEach((gallery, galleryNumber) => {
    const rail = gallery.querySelector('.usage-gallery-track');
    const slides = Array.from(rail.querySelectorAll('.usage-gallery-slide'));
    const tools = gallery.querySelector('.usage-gallery-tools');
    const count = gallery.querySelector('.usage-gallery-position');
    const previous = gallery.querySelector('[data-usage-prev]');
    const next = gallery.querySelector('[data-usage-next]');
    const toggle = gallery.querySelector('[data-usage-pause]');
    if (slides.length < 2) return;
    tools.hidden = false;
    let index = 0, inside = false, paused = false, pointer = false, interacting = false, settled, resumeAt = 0;
    const delay = 6300 + (galleryNumber % 3) * 620;
    let nextAt = now() + delay;
    gallery.dataset.slide = '1';
    function draw() {
      gallery.dataset.slide = String(index + 1);
      count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
      slides.forEach((slide, i) => {
        slide.querySelector('a').tabIndex = i === index ? 0 : -1;
        if (i !== index && !slide.contains(document.activeElement)) slide.setAttribute('aria-hidden', 'true');
        else slide.removeAttribute('aria-hidden');
      });
    }
    function position(i) { return slides[i].getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft; }
    function move(to, smooth = true) {
      const old = index;
      index = (to + slides.length) % slides.length;
      draw();
      rail.scrollTo({ left: position(index), behavior: smooth && !reduce.matches && Math.abs(old - index) === 1 ? 'smooth' : 'instant' });
      nextAt = now() + delay;
    }
    function preference() {
      toggle.hidden = reduce.matches;
      toggle.textContent = paused ? 'Play' : 'Pause';
      toggle.setAttribute('aria-label', paused ? 'Play automatic slides' : 'Pause automatic slides');
      count.setAttribute('aria-live', (paused || reduce.matches) ? 'polite' : 'off');
    }
    function userMove(step) {
      resumeAt = now() + 11000;
      count.setAttribute('aria-live', 'polite');
      move(index + step);
    }
    previous.addEventListener('click', () => userMove(-1));
    next.addEventListener('click', () => userMove(1));
    toggle.addEventListener('click', () => { paused = !paused; nextAt = now() + delay; preference(); });
    gallery.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') pointer = true; });
    gallery.addEventListener('pointerleave', () => { pointer = false; nextAt = now() + delay; });
    rail.addEventListener('pointerdown', () => { interacting = true; resumeAt = now() + 11000; });
    for (const event of ['pointerup', 'pointercancel']) rail.addEventListener(event, () => { interacting = false; resumeAt = now() + 11000; });
    rail.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const moveFocus = event.target.closest('a');
      userMove(event.key === 'ArrowLeft' ? -1 : 1);
      if (moveFocus) { slides[index].querySelector('a').focus({preventScroll: true}); draw(); }
    });
    rail.addEventListener('scroll', () => {
      clearTimeout(settled);
      settled = setTimeout(() => {
        index = slides.reduce((closest, _, i) => Math.abs(position(i) - rail.scrollLeft) < Math.abs(position(closest) - rail.scrollLeft) ? i : closest, 0);
        draw();
      }, 160);
    }, {passive: true});
    new IntersectionObserver(([event]) => { inside = event.isIntersecting; nextAt = now() + delay; }, {threshold: .40}).observe(gallery);
    let railWidth = rail.clientWidth;
    new ResizeObserver(() => {
      if (rail.clientWidth === railWidth) return;
      railWidth = rail.clientWidth;
      move(index, false);
    }).observe(rail);
    reduce.addEventListener('change', preference);
    setInterval(() => {
      if (!inside || gallery.dataset.previewActive || paused || reduce.matches || document.documentElement.classList.contains('motion-paused') || pointer || interacting || document.hidden || gallery.contains(document.activeElement) || now() < Math.max(nextAt, resumeAt)) return;
      count.setAttribute('aria-live', 'off');
      move(index + 1);
    }, 240);
    draw(); preference();
  });
})();

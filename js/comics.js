(() => {
  'use strict';

  const viewer = document.querySelector('[data-comic-viewer]');
  if (!viewer) return;

  const viewerImage = viewer.querySelector('[data-viewer-image]');
  const viewerTitle = viewer.querySelector('[data-viewer-title]');
  const viewerCounter = viewer.querySelector('[data-viewer-counter]');
  const viewerPrevious = viewer.querySelector('[data-viewer-previous]');
  const viewerNext = viewer.querySelector('[data-viewer-next]');
  const zoom = viewer.querySelector('[data-viewer-zoom]');
  const viewerStage = viewer.querySelector('[data-viewer-stage]');
  let active = null;
  let trigger = null;

  function countLabel(state) {
    return `${String(state.index + 1).padStart(2, '0')}/${String(state.slides.length).padStart(2, '0')}`;
  }

  function render(state) {
    state.slides.forEach((slide, index) => { slide.hidden = index !== state.index; });
    state.counter.textContent = countLabel(state);
    state.previous.disabled = state.index === 0;
    state.next.disabled = state.index === state.slides.length - 1;

    if (active === state) {
      const slide = state.slides[state.index];
      viewerImage.src = slide.getAttribute('src');
      viewerImage.alt = slide.alt;
      viewerCounter.textContent = countLabel(state);
      viewerPrevious.disabled = state.previous.disabled;
      viewerNext.disabled = state.next.disabled;
      viewerStage.scrollTo(0, 0);
      if ((document.activeElement === viewerPrevious && viewerPrevious.disabled)
        || (document.activeElement === viewerNext && viewerNext.disabled)) {
        viewer.querySelector('[data-viewer-close]').focus({ preventScroll: true });
      }
    } else if ((document.activeElement === state.previous && state.previous.disabled)
      || (document.activeElement === state.next && state.next.disabled)) {
      state.reader.focus({ preventScroll: true });
    }
  }

  function move(state, direction) {
    state.index = Math.max(0, Math.min(state.slides.length - 1, state.index + direction));
    render(state);
  }

  function keyboard(event, state) {
    if (!state || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(state, event.key === 'ArrowRight' ? 1 : -1);
  }

  function enableSwipe(element, getState) {
    let start = null;
    element.addEventListener('pointerdown', (event) => {
      if (event.target.closest('button')) return;
      start = { x: event.clientX, y: event.clientY };
    });
    element.addEventListener('pointerup', (event) => {
      if (!start) return;
      const x = event.clientX - start.x;
      const y = event.clientY - start.y;
      start = null;
      const state = getState();
      if (state && Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.3) move(state, x < 0 ? 1 : -1);
    });
    element.addEventListener('pointercancel', () => { start = null; });
  }

  document.querySelectorAll('[data-comic-reader]').forEach((reader) => {
    const state = {
      reader,
      slides: [...reader.querySelectorAll('[data-comic-slide]')],
      index: Number(reader.dataset.initialSlide || 0),
      previous: reader.querySelector('[data-comic-previous]'),
      next: reader.querySelector('[data-comic-next]'),
      counter: reader.querySelector('[data-comic-counter]'),
      title: reader.querySelector('.comic-reader__title').textContent.trim(),
    };
    if (!state.slides.length) return;

    state.previous.addEventListener('click', () => move(state, -1));
    state.next.addEventListener('click', () => move(state, 1));
    reader.addEventListener('keydown', (event) => keyboard(event, state));
    enableSwipe(reader.querySelector('.comic-reader__stage'), () => state);
    reader.querySelector('[data-comic-expand]').addEventListener('click', (event) => {
      active = state;
      trigger = event.currentTarget;
      viewerTitle.textContent = state.title;
      viewer.classList.remove('comic-viewer--zoomed');
      zoom.setAttribute('aria-pressed', 'false');
      zoom.textContent = 'Увеличить';
      render(state);
      document.documentElement.classList.add('comic-viewer-open');
      viewer.showModal();
    });
    render(state);
  });

  viewerPrevious.addEventListener('click', () => { if (active) move(active, -1); });
  viewerNext.addEventListener('click', () => { if (active) move(active, 1); });
  viewer.addEventListener('keydown', (event) => keyboard(event, active));
  enableSwipe(viewerStage, () => viewer.classList.contains('comic-viewer--zoomed') ? null : active);
  viewer.querySelector('[data-viewer-close]').addEventListener('click', () => viewer.close());
  zoom.addEventListener('click', () => {
    const zoomed = viewer.classList.toggle('comic-viewer--zoomed');
    zoom.setAttribute('aria-pressed', String(zoomed));
    zoom.textContent = zoomed ? 'Вписать' : 'Увеличить';
    viewerStage.scrollTo(0, 0);
  });
  viewer.addEventListener('close', () => {
    document.documentElement.classList.remove('comic-viewer-open');
    active = null;
    trigger?.focus({ preventScroll: true });
  });
})();

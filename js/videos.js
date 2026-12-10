(() => {
  'use strict';

  const filters = document.querySelector('[data-video-filters]');
  const cards = [...document.querySelectorAll('[data-video-category]')];
  const status = document.querySelector('[data-video-status]');
  if (!filters || !status) return;

  const buttons = [...filters.querySelectorAll('[data-video-filter]')];
  const categories = new Map(buttons.map(button => [button.dataset.videoFilter, button]));

  function applyCategory(category) {
    const selected = categories.get(category) || categories.get('interviews');
    const key = selected.dataset.videoFilter;
    let count = 0;

    cards.forEach(card => {
      card.hidden = card.dataset.videoCategory !== key;
      if (!card.hidden) count += 1;
    });
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(button === selected));
    });
    status.textContent = `${selected.textContent.trim()}. Показано видео: ${count}.`;
  }

  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-video-filter]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    const url = new URL(window.location.href);
    url.searchParams.set('category', button.dataset.videoFilter);
    window.history.pushState(null, '', url);
    applyCategory(button.dataset.videoFilter);
  });

  window.addEventListener('popstate', () => {
    applyCategory(new URL(window.location.href).searchParams.get('category'));
  });

  applyCategory(new URL(window.location.href).searchParams.get('category'));
  filters.hidden = false;
})();

(() => {
  'use strict';

  const grid = document.querySelector('.interviews__grid');
  const pagination = document.querySelector('.interviews-pagination');
  if (!grid || !pagination) return;

  const cards = [...grid.querySelectorAll('.interviews__item')];
  const pageSize = 6;
  const pageCount = Math.ceil(cards.length / pageSize);
  if (!pageCount) return;

  const pages = pagination.querySelector('.interviews-pagination__pages');
  const previous = pagination.querySelector('[data-page-step="-1"]');
  const next = pagination.querySelector('[data-page-step="1"]');
  const status = document.querySelector('.interviews__status');
  let currentPage = 1;

  for (let page = 1; page <= pageCount; page += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'interviews-pagination__button';
    button.dataset.page = String(page);
    button.textContent = String(page);
    button.setAttribute('aria-label', `Страница ${page} из ${pageCount}`);
    button.setAttribute('aria-controls', 'interviews-list');
    pages.append(button);
  }

  function render(moveFocus = false) {
    const value = Number(new URL(window.location.href).searchParams.get('page'));
    currentPage = Number.isSafeInteger(value) ? Math.max(1, Math.min(pageCount, value)) : 1;
    const start = (currentPage - 1) * pageSize;
    cards.forEach((card, index) => {
      card.hidden = index < start || index >= start + pageSize;
    });
    pages.querySelectorAll('[data-page]').forEach(button => {
      if (Number(button.dataset.page) === currentPage) {
        button.setAttribute('aria-current', 'page');
      } else {
        button.removeAttribute('aria-current');
      }
    });
    previous.disabled = currentPage === 1;
    next.disabled = currentPage === pageCount;
    previous.hidden = previous.disabled;
    next.hidden = next.disabled;
    status.textContent = `Страница ${currentPage} из ${pageCount}. Интервью ${start + 1}–${Math.min(start + pageSize, cards.length)} из ${cards.length}.`;
    if (moveFocus) {
      grid.focus({ preventScroll: true });
      grid.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  pagination.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const page = button.dataset.page ? Number(button.dataset.page) : currentPage + Number(button.dataset.pageStep);
    if (page === currentPage || page < 1 || page > pageCount) return;
    const url = new URL(window.location.href);
    url.searchParams.set('page', String(page));
    window.history.pushState(null, '', url);
    render(true);
  });

  window.addEventListener('popstate', () => render(true));
  render();
  pagination.hidden = false;
})();

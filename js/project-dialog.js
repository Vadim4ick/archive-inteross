(() => {
  'use strict';

  const dialog = document.querySelector('[data-project-dialog]');
  const grid = document.querySelector('#project-grid');
  if (!dialog || !grid || typeof dialog.showModal !== 'function') return;

  const title = dialog.querySelector('[data-dialog-title]');
  const meta = dialog.querySelector('[data-dialog-meta]');
  const logo = dialog.querySelector('[data-dialog-logo]');
  const body = dialog.querySelector('[data-dialog-body]');
  let trigger = null;
  let closing = false;
  let closeTimer = null;

  function finishClose(event) {
    if (event && (event.target !== dialog || event.propertyName !== 'transform')) return;
    dialog.removeEventListener('transitionend', finishClose);
    clearTimeout(closeTimer);
    if (dialog.open) dialog.close();
  }

  function closeProject() {
    if (!dialog.open || closing) return;
    closing = true;
    dialog.classList.remove('project-dialog--visible');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishClose();
      return;
    }

    dialog.addEventListener('transitionend', finishClose);
    const duration = parseFloat(getComputedStyle(dialog).getPropertyValue('--dialog-duration'));
    closeTimer = setTimeout(finishClose, duration + 50);
  }

  function openProject(button) {
    if (dialog.open) return;
    const card = button.closest('[data-project-category]');
    const name = button.querySelector('.project-card__title').textContent.trim();
    const years = button.querySelector('.project-card__years').textContent.trim();
    const category = card.dataset.projectCategory;
    const filter = document.querySelector(`[data-project-filter="${category}"]`);
    const image = button.querySelector('.project-card__image');
    const slug = button.dataset.projectId;
    const template = document.querySelector(`[data-project-details="${slug}"]`);

    trigger = button;
    title.textContent = name;
    meta.textContent = `Реализованный проект · ${filter.textContent.trim()} · ${years}`;
    logo.src = image.getAttribute('src').replace('/Прямоугольник/', '/Квадарт/');
    body.replaceChildren();

    if (template) {
      body.append(template.content.cloneNode(true));
    } else {
      const section = document.createElement('section');
      section.className = 'project-dialog__section';
      const heading = document.createElement('h3');
      heading.className = 'project-dialog__subtitle';
      heading.textContent = 'О проекте';
      const description = document.createElement('p');
      description.textContent = button.querySelector('.project-card__description').textContent;
      section.append(heading, description);
      body.append(section);
    }

    document.documentElement.classList.add('project-dialog-open');
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.getBoundingClientRect();
    dialog.classList.add('project-dialog--visible');
  }

  grid.addEventListener('click', (event) => {
    const button = event.target.closest('.project-card');
    if (!button) return;
    openProject(button);
  });

  dialog.querySelector('[data-dialog-close]').addEventListener('click', closeProject);

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeProject();
  });

  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
      closeProject();
    }
  });

  dialog.addEventListener('close', () => {
    dialog.removeEventListener('transitionend', finishClose);
    clearTimeout(closeTimer);
    closing = false;
    dialog.classList.remove('project-dialog--visible');
    document.documentElement.classList.remove('project-dialog-open');
    trigger?.focus({ preventScroll: true });
  });
})();

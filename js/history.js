(() => {
  'use strict';

  const navigation = document.querySelector('[data-history-periods]');
  const links = [...document.querySelectorAll('[data-history-link]')];
  const sections = [...document.querySelectorAll('[data-history-period]')];
  if (!navigation || !links.length || !sections.length) return;

  const mobile = window.matchMedia('(max-width: 767px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeId = '';
  let scheduled = false;

  function scrollOffset() {
    return mobile.matches ? navigation.getBoundingClientRect().height + 24 : 32;
  }

  function activate(id) {
    if (activeId === id) return;
    activeId = id;

    links.forEach((link) => {
      const active = link.hash === `#${id}`;
      link.classList.toggle('history-periods__link--active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');

      if (active && mobile.matches) {
        const linkBounds = link.getBoundingClientRect();
        const navBounds = navigation.getBoundingClientRect();
        navigation.scrollTo({
          left: navigation.scrollLeft + linkBounds.left - navBounds.left - (navigation.clientWidth - linkBounds.width) / 2,
          behavior: reducedMotion.matches ? 'auto' : 'smooth',
        });
      }
    });
  }

  function updateActivePeriod() {
    scheduled = false;
    const threshold = scrollOffset() + Math.min(window.innerHeight * 0.18, 120);
    let current = sections[0];
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= threshold) current = section;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1];
    }
    activate(current.id);
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(updateActivePeriod);
  }

  navigation.addEventListener('click', (event) => {
    const link = event.target.closest('[data-history-link]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    window.history.replaceState(null, '', link.hash);
    window.scrollTo({
      top: target.getBoundingClientRect().top + window.scrollY - scrollOffset(),
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  });

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  updateActivePeriod();
})();

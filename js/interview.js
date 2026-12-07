const shareButton = document.querySelector('.interview-tools__share');
const shareStatus = document.querySelector('.interview-tools__status');

if (shareButton) {
  shareButton.hidden = false;
  shareButton.addEventListener('click', async () => {
    const url = window.location.href;
    const title = document.querySelector('h1').textContent;
    try {
      if (navigator.share && window.location.protocol !== 'file:') {
        await navigator.share({ title, url });
      } else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        shareStatus.textContent = 'Ссылка скопирована';
      } else {
        window.prompt('Скопируйте ссылку на интервью:', url);
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        window.prompt('Скопируйте ссылку на интервью:', url);
      }
    }
  });
}

const relatedList = document.querySelector('.interview-related__list');
const relatedControls = document.querySelector('.interview-related__controls');
if (relatedList && relatedControls) {
  relatedControls.hidden = false;
  const [previous, next] = relatedControls.querySelectorAll('button');
  const updateControls = () => {
    previous.disabled = relatedList.scrollLeft <= 1;
    next.disabled = relatedList.scrollLeft + relatedList.clientWidth >= relatedList.scrollWidth - 2;
  };
  relatedControls.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const step = relatedList.children[1].offsetLeft - relatedList.children[0].offsetLeft;
    relatedList.scrollBy({
      left: Number(button.dataset.direction) * step,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  });
  relatedList.addEventListener('scroll', updateControls, { passive: true });
  window.addEventListener('resize', updateControls);
  updateControls();
}

(() => {
  const style = document.createElement('style');
  style.textContent = `
    .project__carousel img.carousel__slide { cursor: zoom-in; }
    #portfolioViewer { position: fixed; inset: 0; margin: 0; width: 100%; height: 100%; max-width: none; max-height: none; box-sizing: border-box; border: 0; padding: 16px; background: #171717; color: white; }
    #portfolioViewer:not([open]) { display: none; }
    #portfolioViewer[open] { display: grid; grid-template-rows: auto minmax(0,1fr) auto; gap: 12px; }
    #portfolioViewer::backdrop { background: #171717; }
    .pv-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .pv-stage { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: 8px; min-height: 0; }
    .pv-stage img { width: 100%; height: 100%; min-height: 0; object-fit: contain; }
    #portfolioViewer button { border: 0; border-radius: 50%; background: #fff; color: #222; width: 42px; height: 42px; font: 28px/1 sans-serif; cursor: pointer; }
    #portfolioViewer button:focus-visible { outline: 3px solid #75d8ff; }
    .pv-bottom { text-align: center; max-height: 25vh; overflow: auto; }
    .pv-bottom p { color: white; margin: 4px 0; font-size: 16px; }
    .pv-count { opacity: .75; }
  `;
  document.head.append(style);
  const dialog = document.createElement('dialog');
  dialog.id = 'portfolioViewer';
  dialog.setAttribute('aria-labelledby', 'pvTitle');
  dialog.innerHTML = `<div class="pv-top"><strong id="pvTitle"></strong><button type="button" class="pv-close" aria-label="Close image viewer">×</button></div><div class="pv-stage"><button type="button" class="pv-prev" aria-label="Previous photo">‹</button><img alt=""><button type="button" class="pv-next" aria-label="Next photo">›</button></div><div class="pv-bottom" aria-live="polite"><p class="pv-caption"></p><p class="pv-count"></p></div>`;
  document.body.append(dialog);
  const photo = dialog.querySelector('img');
  const close = dialog.querySelector('.pv-close');
  const prev = dialog.querySelector('.pv-prev');
  const next = dialog.querySelector('.pv-next');
  let items = [], index = 0, opener, oldOverflow;
  function render() {
    const item = items[index];
    photo.src = item.dataset.src;
    photo.alt = item.dataset.alt || item.dataset.caption || 'Project photo';
    dialog.querySelector('.pv-caption').textContent = item.dataset.caption || '';
    dialog.querySelector('.pv-count').textContent = `${index + 1} / ${items.length}`;
    prev.hidden = next.hidden = items.length < 2;
  }
  function move(delta) { index = (index + delta + items.length) % items.length; render(); }
  function open(img, carousel) {
    items = [...carousel.querySelectorAll('.carousel__sources [data-src]')].filter(n => !/\.(mp4|webm|ogg)(\?.*)?$/i.test(n.dataset.src));
    index = items.findIndex(n => new URL(n.dataset.src, document.baseURI).href === img.src);
    if (index < 0) return;
    opener = img;
    dialog.querySelector('#pvTitle').textContent = carousel.closest('.project')?.querySelector('h2')?.textContent || 'Project gallery';
    render();
    oldOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    close.focus();
  }
  document.querySelectorAll('.project__carousel').forEach(carousel => {
    carousel.querySelectorAll('.carousel__track img').forEach(img => {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', `Enlarge ${img.alt}`);
      img.addEventListener('click', () => open(img, carousel));
      img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img, carousel); } });
    });
  });
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog || e.target.classList.contains('pv-stage')) dialog.close(); });
  dialog.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); move(e.key === 'ArrowLeft' ? -1 : 1); } });
  dialog.addEventListener('close', () => { document.body.style.overflow = oldOverflow; opener?.focus({preventScroll:true}); });
})();

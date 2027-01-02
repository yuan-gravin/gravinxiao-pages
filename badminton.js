(() => {
  const dialog = document.querySelector('[data-bm-lightbox]');
  const triggers = [...document.querySelectorAll('[data-bm-photo]')];
  if (!dialog || !triggers.length || typeof dialog.showModal !== 'function') return;

  const img = dialog.querySelector('[data-bm-lb-img]');
  const counterEl = dialog.querySelector('[data-bm-lb-counter]');
  const closeBtn = dialog.querySelector('[data-bm-lb-close]');
  const prevBtn = dialog.querySelector('[data-bm-lb-prev]');
  const nextBtn = dialog.querySelector('[data-bm-lb-next]');

  let current = 0;
  let lastTrigger = null;

  const render = (index) => {
    current = (index + triggers.length) % triggers.length;
    const btn = triggers[current];
    const thumb = btn.querySelector('img');
    img.src = btn.dataset.bmSrc || thumb?.currentSrc || thumb?.src || '';
    img.alt = thumb?.alt || '';
    counterEl.textContent = `${current + 1} / ${triggers.length}`;
  };

  const open = (index, trigger) => {
    lastTrigger = trigger;
    render(index);
    dialog.showModal();
    closeBtn?.focus({ preventScroll: true });
  };

  const step = (delta) => {
    if (dialog.open) render(current + delta);
  };

  triggers.forEach((btn, idx) => {
    btn.addEventListener('click', () => open(idx, btn));
  });

  prevBtn?.addEventListener('click', () => step(-1));
  nextBtn?.addEventListener('click', () => step(1));
  closeBtn?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    }
  });

  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus({ preventScroll: true });
    }
  });
})();

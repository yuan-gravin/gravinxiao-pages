(() => {
  const motionMedia = matchMedia('(prefers-reduced-motion: reduce)');
  const isReduced = () => motionMedia.matches;
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const en = document.documentElement.lang.startsWith('en');

  // Keep --mast-h aligned with actual sticky header height for the 2px reading line
  const mast = document.querySelector('.mast');
  const syncMastHeight = () => {
    if (!mast) return;
    document.documentElement.style.setProperty('--mast-h', `${mast.offsetHeight}px`);
  };
  syncMastHeight();
  addEventListener('resize', syncMastHeight, { passive: true });
  document.fonts?.ready?.then(syncMastHeight);

  // Research archive filter: sliding underline indicator + URL sync (?category=)
  const filter = document.querySelector('[data-filters]');
  if (filter) {
    const buttons = [...filter.querySelectorAll('button')];
    const rows = [...document.querySelectorAll('.work-row[data-kind]')];
    const status = document.querySelector('[data-count]');
    const ink = filter.querySelector('.filter-ink');
    filter.hidden = false;
    const valid = new Set(buttons.map((b) => b.dataset.filter));
    let current = new URLSearchParams(location.search).get('category');
    if (!valid.has(current)) current = 'all';

    const syncInk = (instant = false) => {
      if (!ink) return;
      const wrapped = buttons.some((b) => Math.abs(b.offsetTop - buttons[0].offsetTop) > 4);
      filter.classList.toggle('is-wrapped', wrapped);
      if (wrapped) return;
      const active = buttons.find((b) => b.getAttribute('aria-pressed') === 'true') || buttons[0];
      if (instant) {
        const prev = ink.style.transition;
        ink.style.transition = 'none';
        ink.style.width = `${active.offsetWidth}px`;
        ink.style.transform = `translateX(${active.offsetLeft}px)`;
        void ink.offsetWidth;
        ink.style.transition = prev;
      } else {
        ink.style.width = `${active.offsetWidth}px`;
        ink.style.transform = `translateX(${active.offsetLeft}px)`;
      }
    };

    const apply = (key, { pushUrl = false, animate = false } = {}) => {
      current = valid.has(key) ? key : 'all';
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === current)));
      const shown = [];
      rows.forEach((r) => {
        const hide = current !== 'all' && !r.dataset.kind.split(' ').includes(current);
        r.hidden = hide;
        if (!hide) shown.push(r);
      });
      if (status) {
        status.textContent = en
          ? `${shown.length} of ${rows.length} works shown`
          : `显示 ${shown.length} / ${rows.length} 项作品`;
      }
      syncInk(!animate);
      if (animate && !isReduced() && typeof Element.prototype.animate === 'function') {
        shown.forEach((row, i) => {
          row.animate(
            [{ opacity: 0.45, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: 190, delay: Math.min(i * 18, 90), easing: EASE, fill: 'backwards' }
          );
        });
      }
      if (pushUrl) {
        const url = new URL(location.href);
        if (current === 'all') url.searchParams.delete('category');
        else url.searchParams.set('category', current);
        history.replaceState(null, '', url);
      }
    };

    buttons.forEach((b) => {
      b.addEventListener('click', () => {
        if (b.getAttribute('aria-pressed') === 'true') return;
        apply(b.dataset.filter, { pushUrl: true, animate: true });
      });
    });

    apply(current, { pushUrl: false, animate: false });
    document.fonts?.ready?.then(() => syncInk(true));
    addEventListener('resize', () => syncInk(true), { passive: true });
  }

  // 2px burgundy reading progress line strictly on long-form prose pages
  const line = document.querySelector('.reading-line');
  const prose = document.querySelector('article.prose');
  if (line && prose && !isReduced()) {
    let frame = false;
    const update = () => {
      frame = false;
      const h = document.documentElement.scrollHeight - innerHeight;
      line.style.transform = `scaleX(${h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0})`;
    };
    addEventListener('scroll', () => {
      if (!frame) {
        frame = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    addEventListener('resize', update, { passive: true });
    update();
  } else if (line) {
    line.hidden = true;
  }
})();

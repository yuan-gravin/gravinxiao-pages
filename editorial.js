(() => {
  const lang = document.documentElement.lang;
  const buttons = [...document.querySelectorAll('.atlas-controls button')];
  const controls = document.querySelector('.atlas-controls');
  const cards = [...document.querySelectorAll('.atlas-entry')];
  const grid = document.querySelector('.atlas-grid');
  const count = document.querySelector('.atlas-count');
  if (controls && grid && count) {
    controls.hidden = false;
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const category = button.dataset.kind;
        if (button.getAttribute('aria-pressed') === 'true') return;
        for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
        for (const c of cards) c.hidden = category !== 'all' && c.dataset.category !== category;
        const visible = cards.filter(c => !c.hidden).length;
        count.textContent = lang === 'en' ? visible + ' works shown' : '显示 ' + visible + ' 项作品';
        grid.classList.remove('atlas-shift');
        requestAnimationFrame(() => grid.classList.add('atlas-shift'));
      });
    }
  }
  const quarters = [...document.querySelectorAll('[data-quarter]')];
  const comparison = document.querySelector('.market-interact');
  const selected = document.querySelector('.market-selection');
  if (comparison && selected) {
    comparison.hidden = false;
    const cash = lang === 'en' ? ['RMB 72.45m', 'RMB 71.63m'] : ['7,244.53 万元', '7,163.01 万元'];
    quarters.forEach((b, i) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      quarters.forEach(k => k.setAttribute('aria-pressed', String(k === b)));
      selected.textContent = (i === 0 ? 'Q2 · 92.34% · ' : 'Q3 · 85.57% · ') + cash[i];
      selected.classList.remove('moved');
      requestAnimationFrame(() => requestAnimationFrame(() => selected.classList.add('moved')));
    }));
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => {
      for (const item of entries) {
        if (!item.isIntersecting) continue;
        if (!reduced.matches) item.target.classList.add('motion-seen');
        obs.unobserve(item.target);
      }
    }, {threshold: .25});
    document.querySelectorAll('.chapter-head,.market-board,.field-photograph').forEach(x => obs.observe(x));
  }
  const progress = document.querySelector('.folio-progress');
  const nav = [...document.querySelectorAll('.folio-nav nav a')];
  const chapters = nav.map(a => document.getElementById(a.hash.slice(1)));
  let queued = false;
  function update() {
    queued = false;
    if (progress && !reduced.matches) {
      const h = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, Math.max(0, scrollY / h)) : 0) + ')';
    }
    let n = -1;
    chapters.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= innerHeight * .34) n = i; });
    nav.forEach((a, i) => {
      if (i === n) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  addEventListener('scroll', queue, {passive: true});
  addEventListener('resize', queue);
  update();
})();

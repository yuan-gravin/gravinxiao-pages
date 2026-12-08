(() => {
  document.documentElement.classList.add('js');
  const lang = document.documentElement.lang;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Archive category filter
  const controls = document.querySelector('.atlas-controls');
  const buttons = [...document.querySelectorAll('.atlas-controls button')];
  const entries = [...document.querySelectorAll('.atlas-entry')];
  const count = document.querySelector('.atlas-count');
  if (controls && entries.length && count) {
    controls.hidden = false;
    const updateCount = (visible) => {
      count.textContent = lang === 'en'
        ? `${visible} of ${entries.length} works shown`
        : `显示 ${visible} / ${entries.length} 项作品`;
    };
    updateCount(entries.length);
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const category = button.dataset.kind;
        if (button.getAttribute('aria-pressed') === 'true') return;
        for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
        for (const row of entries) {
          row.hidden = category !== 'all' && row.dataset.category !== category;
        }
        updateCount(entries.filter((row) => !row.hidden).length);
      });
    }
  }

  // 2. 508056 REIT Q2/Q3 data board interactive state toggle
  const interact = document.querySelector('.market-interact');
  const quarters = [...document.querySelectorAll('[data-quarter]')];
  const selected = document.querySelector('.market-selection');
  const q2Rows = [...document.querySelectorAll('.bar-row.q2')];
  const q3Rows = [...document.querySelectorAll('.bar-row.q3')];
  if (interact && quarters.length && selected) {
    interact.hidden = false;
    const summary = lang === 'en'
      ? {
          q2: 'Q2 · 92.34% occupancy · RMB 72.45m distributable cash',
          q3: 'Q3 · 85.57% occupancy · RMB 71.63m distributable cash',
        }
      : {
          q2: 'Q2 · 出租率 92.34% · 可分配金额 7,244.53 万元',
          q3: 'Q3 · 出租率 85.57% · 可分配金额 7,163.01 万元',
        };
    const applyQuarter = (q) => {
      quarters.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.quarter === q)));
      q2Rows.forEach((row) => {
        row.dataset.active = String(q === 'q2');
        row.dataset.dim = String(q !== 'q2');
      });
      q3Rows.forEach((row) => {
        row.dataset.active = String(q === 'q3');
        row.dataset.dim = String(q !== 'q3');
      });
      selected.textContent = summary[q];
      if (!reducedMotion) {
        selected.classList.remove('moved');
        requestAnimationFrame(() => requestAnimationFrame(() => selected.classList.add('moved')));
      }
    };
    quarters.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.getAttribute('aria-pressed') === 'true') return;
        applyQuarter(btn.dataset.quarter);
      });
    });
  }

  // 3a. Single restrained Wuyuan lead photo clip-path reveal on scroll
  const fieldPhoto = document.querySelector('.field-photograph');
  if (fieldPhoto) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
      fieldPhoto.classList.add('is-revealed');
    } else {
      const observer = new IntersectionObserver((items) => {
        for (const item of items) {
          if (item.isIntersecting) {
            fieldPhoto.classList.add('is-revealed');
            observer.disconnect();
            break;
          }
        }
      }, { threshold: 0.18 });
      observer.observe(fieldPhoto);
    }
  }

  // 3b. Scroll-spy nav highlight
  const navLinks = [...document.querySelectorAll('.folio-nav nav a[href^="#"]')];
  const chapters = navLinks.map((a) => document.getElementById(a.hash.slice(1)));
  let queued = false;
  function updateSpy() {
    queued = false;
    let activeIdx = -1;
    chapters.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= innerHeight * 0.36) {
        activeIdx = i;
      }
    });
    navLinks.forEach((link, i) => {
      if (i === activeIdx) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function queueSpy() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(updateSpy);
    }
  }
  addEventListener('scroll', queueSpy, { passive: true });
  addEventListener('resize', queueSpy);
  updateSpy();
})();

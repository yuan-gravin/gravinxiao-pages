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

  const menu = document.querySelector('.folio-menu');
  menu?.querySelector('nav').addEventListener('click', (event) => {
    if (!event.target.closest('a[href^="#"]')) return;
    menu.open = false;
  });
  menu?.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });

  // Optional one-shot motion. Content stays visible while waiting to enter the viewport.
  if (!reducedMotion && 'IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
    const reveal = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) continue;
        entry.target.animate(
          [{ opacity: 0.78, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 300, easing: 'ease-out' }
        );
      }
    }, { threshold: 0.15 });
    document.querySelectorAll('[data-reveal]').forEach((element) => reveal.observe(element));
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
  const navLinks = [...document.querySelectorAll('.mast .folio-menu nav a[href^="#"]')];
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
    if (chapters.at(-1)?.getBoundingClientRect().bottom <= innerHeight + 1) {
      activeIdx = chapters.length - 1;
    }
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

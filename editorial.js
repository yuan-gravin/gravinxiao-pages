(() => {
  document.documentElement.classList.add('js');
  const lang = document.documentElement.lang;
  const motionMedia = matchMedia('(prefers-reduced-motion: reduce)');
  const isReduced = () => motionMedia.matches;
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  // 1. Archive category filter: sliding underline indicator + URL sync (?category=)
  const controls = document.querySelector('.atlas-controls');
  const buttons = [...document.querySelectorAll('.atlas-controls button')];
  const entries = [...document.querySelectorAll('.atlas-entry')];
  const count = document.querySelector('.atlas-count');
  const ink = controls?.querySelector('.filter-ink');

  if (controls && buttons.length && entries.length && count) {
    controls.hidden = false;
    const valid = new Set(buttons.map((b) => b.dataset.kind));
    let current = new URLSearchParams(location.search).get('category');
    if (!valid.has(current)) current = 'all';

    const syncInk = (instant = false) => {
      if (!ink) return;
      const wrapped = buttons.some((b) => Math.abs(b.offsetTop - buttons[0].offsetTop) > 4);
      controls.classList.toggle('is-wrapped', wrapped);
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

    const applyFilter = (category, { pushUrl = false, animate = false } = {}) => {
      current = valid.has(category) ? category : 'all';
      for (const b of buttons) {
        b.setAttribute('aria-pressed', String(b.dataset.kind === current));
      }
      const shown = [];
      for (const row of entries) {
        const hide = current !== 'all' && row.dataset.category !== current;
        row.hidden = hide;
        if (!hide) shown.push(row);
      }
      count.textContent = lang === 'en'
        ? `${shown.length} of ${entries.length} works shown`
        : `显示 ${shown.length} / ${entries.length} 项作品`;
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

    for (const button of buttons) {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        applyFilter(button.dataset.kind, { pushUrl: true, animate: true });
      });
    }

    applyFilter(current, { pushUrl: false, animate: false });
    document.fonts?.ready?.then(() => syncInk(true));
    addEventListener('resize', () => syncInk(true), { passive: true });
  }

  // 1b. Coursework track filter: sliding underline indicator inside collapsible .coursework-details
  const courseDetails = document.querySelector('.coursework-details');
  const courseControls = document.querySelector('.course-controls');
  const courseButtons = [...document.querySelectorAll('.course-controls button')];
  const courseItems = [...document.querySelectorAll('.course-item')];
  const courseLedger = document.querySelector('.course-ledger');
  const courseCount = document.querySelector('.course-count');
  const courseInk = courseControls?.querySelector('.filter-ink');
  let syncCourseInkFn = null;

  if (courseControls && courseButtons.length && courseItems.length && courseCount) {
    courseControls.hidden = false;
    const validTracks = new Set(courseButtons.map((b) => b.dataset.track));

    const syncCourseInk = (instant = false) => {
      if (!courseInk) return;
      if (courseDetails && !courseDetails.open) return;
      const wrapped = courseButtons.some((b) => Math.abs(b.offsetTop - courseButtons[0].offsetTop) > 4);
      courseControls.classList.toggle('is-wrapped', wrapped);
      if (wrapped) return;
      const active = courseButtons.find((b) => b.getAttribute('aria-pressed') === 'true') || courseButtons[0];
      if (instant) {
        const prev = courseInk.style.transition;
        courseInk.style.transition = 'none';
        courseInk.style.width = `${active.offsetWidth}px`;
        courseInk.style.transform = `translateX(${active.offsetLeft}px)`;
        void courseInk.offsetWidth;
        courseInk.style.transition = prev;
      } else {
        courseInk.style.width = `${active.offsetWidth}px`;
        courseInk.style.transform = `translateX(${active.offsetLeft}px)`;
      }
    };
    syncCourseInkFn = syncCourseInk;

    const applyTrack = (track, { animate = false } = {}) => {
      const next = validTracks.has(track) ? track : 'all';
      for (const b of courseButtons) {
        b.setAttribute('aria-pressed', String(b.dataset.track === next));
      }
      courseLedger?.classList.toggle('is-filtered', next !== 'all');
      const shown = [];
      for (const row of courseItems) {
        const hide = next !== 'all' && row.dataset.track !== next;
        row.hidden = hide;
        if (!hide) shown.push(row);
      }
      courseCount.textContent = lang === 'en'
        ? `Showing ${shown.length} of ${courseItems.length} courses`
        : `显示 ${shown.length} / ${courseItems.length} 门课程`;
      syncCourseInk(!animate);
      if (animate && !isReduced() && typeof Element.prototype.animate === 'function') {
        shown.forEach((row, i) => {
          row.animate(
            [{ opacity: 0.45, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: 180, delay: Math.min(i * 12, 84), easing: EASE, fill: 'backwards' }
          );
        });
      }
    };

    for (const button of courseButtons) {
      button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        applyTrack(button.dataset.track, { animate: true });
      });
    }

    applyTrack('all', { animate: false });
    courseDetails?.addEventListener('toggle', () => {
      if (courseDetails.open) requestAnimationFrame(() => syncCourseInk(true));
    });
    document.fonts?.ready?.then(() => syncCourseInk(true));
    addEventListener('resize', () => syncCourseInk(true), { passive: true });
  }

  // 2. Smooth <details> disclosure for AI pipeline audit log & coursework ledger
  const bindSmoothDetails = (detailsEl, onAfterOpen) => {
    if (!detailsEl) return;
    const summary = detailsEl.querySelector('summary');
    let anim = null;
    summary?.addEventListener('click', (e) => {
      if (isReduced() || typeof detailsEl.animate !== 'function') return;
      e.preventDefault();
      if (anim) {
        anim.cancel();
        anim = null;
      }
      detailsEl.style.overflow = 'hidden';
      const startHeight = detailsEl.offsetHeight;
      if (detailsEl.open) {
        const endHeight = summary.offsetHeight;
        anim = detailsEl.animate(
          { height: [`${startHeight}px`, `${endHeight}px`] },
          { duration: 200, easing: EASE }
        );
        anim.onfinish = () => {
          detailsEl.open = false;
          detailsEl.style.height = '';
          detailsEl.style.overflow = '';
          anim = null;
        };
      } else {
        detailsEl.open = true;
        onAfterOpen?.();
        const endHeight = detailsEl.offsetHeight;
        anim = detailsEl.animate(
          { height: [`${startHeight}px`, `${endHeight}px`] },
          { duration: 220, easing: EASE }
        );
        anim.onfinish = () => {
          detailsEl.style.height = '';
          detailsEl.style.overflow = '';
          onAfterOpen?.();
          anim = null;
        };
      }
    });
  };
  bindSmoothDetails(document.querySelector('.workflow-details'));
  bindSmoothDetails(courseDetails, () => syncCourseInkFn?.(true));

  // 3. Chapter menu keyboard close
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

  // 4. Optional one-shot reveal (content remains visible before entering viewport)
  if (!isReduced() && 'IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
    const reveal = new IntersectionObserver((items, observer) => {
      for (const entry of items) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (isReduced()) continue;
        entry.target.animate(
          [{ opacity: 0.78, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 280, easing: EASE }
        );
      }
    }, { threshold: 0.14 });
    document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));
  }

  // 5. Restrained Wuyuan lead photo clip-path reveal on scroll
  const fieldPhoto = document.querySelector('.field-photograph');
  if (fieldPhoto) {
    if (isReduced() || !('IntersectionObserver' in window)) {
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

  // 6. Scroll-spy highlight in chapter menu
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
  addEventListener('resize', queueSpy, { passive: true });
  updateSpy();
})();

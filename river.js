(() => {
  const en = document.documentElement.lang.startsWith('en');
  const tr = (zh, eng) => (en ? eng : zh);
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  /* Hero waterfront pen sketch + interactive pins + restrained scroll parallax */
  const cover = document.querySelector('.cover');
  if (cover) {
    const art = document.createElement('div');
    art.className = 'river';
    cover.append(art);

    const stops = [
      [
        54, 54, 'experience/#cushman',
        tr('一份估价报告', 'A valuation report'),
        tr(
          '九份租约，租金里有的含物业费，有的不含。怎样把它们放在一起比较？',
          'Nine leases, some with management fees included. How do you make the rents comparable?'
        ),
        tr('看我在戴德梁行的工作', 'See my work at Cushman & Wakefield'),
      ],
      [
        75, 65, 'research/glp/',
        tr('仓库空了，分派呢？', 'Vacancies and distributions'),
        tr(
          '季末出租率下降 6.77 个百分点，整季可供分配金额却只降约 1.1%。时间口径是关键。',
          'Quarter-end occupancy fell 6.77 points. Distributable cash for the quarter fell just 1.1%. The time windows matter.'
        ),
        tr('读中金普洛斯笔记', 'Read the GLP note'),
      ],
      [
        86, 32, 'about/#life',
        tr('沿水岸望向陆家嘴', 'Looking toward Lujiazui'),
        tr(
          '这幅钢笔素描取材于我拍的上海水岸。沿着老房子的屋顶看过去，烟囱和摩天楼挤在一起。',
          'This pen sketch began as my waterfront photo. Follow the roofline and a chimney joins the skyscrapers.'
        ),
        tr('看我的城市与阅读', 'Explore my life and books'),
      ],
    ];

    const waves = Array.from({ length: 28 }, (_, i) => {
      const x = 620 + ((i * 139) % 1040);
      const y = 785 + ((i * 31) % 82);
      const fill = i % 4 ? '#f7f4ee' : 'rgba(54, 40, 35, 0.28)';
      return (
        `<path class="wake" style="animation-delay:-${(i % 13) * 0.39}s" fill="${fill}" ` +
        `d="M${x} ${y}l28 -1.5 34 1 -21 1.5 -18 -0.5 -23 0.5Z"/>`
      );
    }).join('');

    art.innerHTML = `<svg viewBox="0 0 1774 887" aria-hidden="true">${waves}<g class="gulls" fill="#362823"><path class="wing" d="M0 0Q18 0 24 11Q37 -4 51 -3Q32 3 24 18Q15 5 0 0"/><g transform="translate(-46 27) scale(.65)"><path class="wing" style="animation-delay:-1s" d="M0 0Q18 0 24 11Q37 -4 51 -3Q32 3 24 18Q15 5 0 0"/></g></g></svg>
<button type="button" class="guide">${tr('点开画中三处 ↘', 'Explore the sketch ↘')}</button>
${stops.map(([x, y, , title], i) => `<button type="button" class="pin" style="--x:${x}%;--y:${y}%" aria-expanded="false" aria-controls="river-note" aria-label="${title}"><span>${i + 1}</span></button>`).join('')}
<aside class="card" hidden id="river-note"><strong></strong><p></p><a></a><button type="button" aria-label="${tr('关闭', 'Close')}">×</button></aside>
<button type="button" class="pause"></button>`;

    const pins = [...art.querySelectorAll('.pin')];
    const card = art.querySelector('.card');
    const link = card.querySelector('a');
    const pause = art.querySelector('.pause');
    let current = -1;

    function close(restore = false) {
      if (current < 0) return;
      pins[current].setAttribute('aria-expanded', 'false');
      card.hidden = true;
      if (restore) pins[current].focus({ preventScroll: true });
      current = -1;
    }

    function show(i) {
      const same = i === current;
      close();
      if (same) return;
      current = i;
      const [, , path, title, body, cta] = stops[i];
      pins[i].setAttribute('aria-expanded', 'true');
      card.querySelector('strong').textContent = title;
      card.querySelector('p').textContent = body;
      link.href = location.protocol === 'file:'
        ? path.replace('/#', '/index.html#').replace(/\/$/, '/index.html')
        : path;
      link.textContent = cta;
      card.hidden = false;
      if (!media.matches && typeof card.animate === 'function') {
        card.animate(
          [{ opacity: 0.4, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 190, easing: EASE }
        );
      }
      link.focus({ preventScroll: true });
    }

    pins.forEach((p, i) => {
      p.onclick = () => show(i);
    });
    art.querySelector('.guide').onclick = () => show(0);
    card.querySelector('button').onclick = () => close(true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close(true);
    });
    document.addEventListener('click', (e) => {
      if (!art.contains(e.target) || e.target === art) close();
    });

    /* Subtle scroll parallax controlled by pause toggle & prefers-reduced-motion */
    let parallaxQueued = false;
    function updateParallax() {
      parallaxQueued = false;
      if (media.matches || art.classList.contains('still') || scrollY > innerHeight * 1.1) {
        art.style.setProperty('--river-shift', '0px');
        return;
      }
      const shift = Math.min(18, Math.max(0, scrollY * 0.04));
      art.style.setProperty('--river-shift', `${shift.toFixed(1)}px`);
    }
    function queueParallax() {
      if (!parallaxQueued) {
        parallaxQueued = true;
        requestAnimationFrame(updateParallax);
      }
    }

    function motion(off) {
      art.classList.toggle('still', off);
      pause.textContent = off ? '▷' : 'Ⅱ';
      pause.title = off ? tr('播放动效', 'Play motion') : tr('暂停动效', 'Pause motion');
      pause.setAttribute('aria-label', pause.title);
      updateParallax();
    }
    motion(media.matches);
    media.onchange = () => motion(media.matches);
    pause.onclick = () => motion(!art.classList.contains('still'));
    addEventListener('scroll', queueParallax, { passive: true });
  }

  /* #life interactive bookshelf with keyboard nav & gentle note crossfade */
  const shelf = document.querySelector('.bookshelf-spines');
  const spines = [...document.querySelectorAll('.book-spine')];
  const noteCard = document.querySelector('.book-note');
  const noteIndex = document.querySelector('[data-book-index]');
  const noteTitle = document.querySelector('[data-book-title]');
  const noteAuthor = document.querySelector('[data-book-author]');
  const noteBody = document.querySelector('[data-book-body]');

  if (spines.length && noteTitle && noteAuthor && noteBody) {
    const selectBook = (btn, moveFocus = false) => {
      if (btn.getAttribute('aria-pressed') === 'true') {
        if (moveFocus) btn.focus();
        return;
      }
      spines.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (noteIndex) noteIndex.textContent = btn.dataset.index || '';
      noteTitle.textContent = btn.dataset.title || '';
      noteAuthor.textContent = btn.dataset.author || '';
      noteBody.textContent = btn.dataset.note || '';
      if (noteCard && !media.matches && typeof noteCard.animate === 'function') {
        noteCard.animate(
          [{ opacity: 0.42, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 190, easing: EASE }
        );
      }
      if (moveFocus) btn.focus();
    };

    spines.forEach((btn) => {
      btn.addEventListener('click', () => selectBook(btn));
    });

    shelf?.addEventListener('keydown', (e) => {
      const idx = spines.indexOf(document.activeElement);
      if (idx < 0) return;
      let next = -1;
      if (e.key === 'ArrowRight') next = (idx + 1) % spines.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + spines.length) % spines.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = spines.length - 1;
      if (next >= 0) {
        e.preventDefault();
        selectBook(spines[next], true);
      }
    });
  }
})();

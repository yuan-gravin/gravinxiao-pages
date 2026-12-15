(() => {
  if (!['https://gravinxiao.com', 'https://www.gravinxiao.com'].includes(location.origin)
      || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.top !== window) return;

  // Only canonical paths and fixed event labels leave the site.
  const canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) return;
  const page = new URL(canonical.href).pathname;
  function count(event) {
    const data = new URLSearchParams({p: event || page, t: event || document.title});
    if (event) data.set('e', 'true');
    if (/^https?:\/\//.test(document.referrer)) data.set('r', new URL(document.referrer).origin);
    fetch('https://yuan1217.goatcounter.com/count?' + data, {
      mode: 'no-cors', credentials: 'omit', keepalive: true,
      cache: 'no-store', referrerPolicy: 'no-referrer'
    }).catch(() => {});
  }

  count();
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (a) {
      if (a.hostname === 'www.linkedin.com') return count('linkedin');
      if (a.origin !== location.origin) return;
      if (a.pathname === '/resume.pdf') return count('resume-zh');
      if (a.pathname === '/resume-en.pdf') return count('resume-en');
      if (a.matches('.folio-language, .lang, .mast-lang')) return count(a.hreflang === 'en' ? 'switch-en' : 'switch-zh');
      const research = a.pathname.match(/^\/(?:en\/)?research\/([a-z-]+)\/(?:index\.html)?$/);
      if (research && a.pathname !== location.pathname) {
        const section = ['#range', '#jiangsu'].includes(a.hash) ? '-' + a.hash.slice(1) : '';
        count('research-' + research[1] + section);
      }
    } else if (page.endsWith('/research/tools/')) {
      if (e.target.closest('[data-ref]')) count('lab-policy');
      if (e.target.closest('#print')) count('lab-print');
    }
  });
  document.addEventListener('toggle', e => {
    if (e.target.open && e.target.matches('.workflow-details')) count('workflow-open');
  }, true);
  if (page.endsWith('/research/tools/')) {
    document.addEventListener('change', e => {
      if (e.target.closest('#visit')) count('lab-scenario');
      else if (e.target.matches('#model')) count('lab-model');
      else if (e.target.matches('#region, #topic')) count('lab-filter');
    });
  }
})();

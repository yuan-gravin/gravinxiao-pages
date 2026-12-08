(() => {
 const filter = document.querySelector('[data-filters]');
 if (filter) {
   const buttons = [...filter.querySelectorAll('button')];
   const rows = [...document.querySelectorAll('.work-row[data-kind]')];
   const status = document.querySelector('[data-count]');
   filter.hidden = false;
   const apply = key => {
     buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));
     rows.forEach(r => { r.hidden = key !== 'all' && !r.dataset.kind.split(' ').includes(key); });
     const n=rows.filter(r => !r.hidden).length;
     if(status) status.textContent = document.documentElement.lang === 'en' ? n + ' entries shown' : '显示 ' + n + ' 条';
   };
   buttons.forEach(b => b.addEventListener('click', () => apply(b.dataset.filter)));
   apply('all');
 }
 const line = document.querySelector('.reading-line');
 if (line && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
   let frame=false;
   const update=()=>{ const h=document.documentElement.scrollHeight-innerHeight;
      line.style.transform = 'scaleX('+(h>0 ? Math.min(1,Math.max(0,scrollY/h)) : 0)+')'; frame=false; };
   addEventListener('scroll',()=>{ if(!frame){frame=true; requestAnimationFrame(update);}},{passive:true});
   addEventListener('resize',update); update();
 }
})();

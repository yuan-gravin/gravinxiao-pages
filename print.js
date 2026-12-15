(()=>{
const chapters=['experience','ai-workflow','markets','field','notes','archive','education','honors','life']
function draw(el,n){
 if(!el)return
 const cut=document.createElement('span')
 cut.className='cut'
 cut.setAttribute('aria-hidden','true')
 cut.style.setProperty('--cx',n%3*50+'%')
 cut.style.setProperty('--cy',Math.floor(n/3)*50+'%')
 if(el.closest('#life') && el.closest('.folio-section'))el.before(cut)
 else{el.classList.add('print-head');el.prepend(cut)}
 if('IntersectionObserver'in window){
 const io=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){cut.classList.add('arrive');io.disconnect()}})
 io.observe(cut)
 }
}
if(document.querySelector('.cover')){
 chapters.forEach((id,n)=>draw(document.querySelector('#'+id+(n===8?' h2':' .chapter-head')),n))
}else{
 const h=document.querySelector('main h1')
 if(!h)return
 const head=h.parentElement
 const n=Number(document.documentElement.dataset.plate)
 if(head.matches('main,article')){const wrap=document.createElement('div');h.before(wrap);wrap.append(h);draw(wrap,n)}
 else draw(head,n)
}
})()

(()=>{
const cover=document.querySelector('.cover'),en=document.documentElement.lang.startsWith('en')
const tr=(zh,eng)=>en?eng:zh
cover.querySelector('.cover-head').prepend(cover.querySelector('.cover-portrait'))
const art=document.createElement('div')
art.className='river'
cover.append(art)
const stops=[
[54,54,'experience/#cushman',tr('一份估价报告','A valuation report'),tr('九份租约，租金里有的含物业费，有的不含。怎样把它们放在一起比较？','Nine leases, some with management fees included. How do you make the rents comparable?'),tr('看我在戴德梁行的工作','See my work at Cushman & Wakefield')],
[75,65,'research/glp/',tr('仓库空了，分派呢？','Vacancies and distributions'),tr('季末出租率下降 6.77 个百分点，整季可供分配金额却只降约 1.1%。时间口径是关键。','Quarter-end occupancy fell 6.77 points. Distributable cash for the quarter fell just 1.1%. The time windows matter.'),tr('读中金普洛斯笔记','Read the GLP note')],
[86,32,'about/#life',tr('沿水岸望向陆家嘴','Looking toward Lujiazui'),tr('这幅版画取材于我拍的上海水岸。沿着老房子的屋顶看过去，烟囱和摩天楼挤在一起。','This print began as my waterfront photo. Follow the roofline and a chimney joins the skyscrapers.'),tr('看我的城市与阅读','Explore my life and books')]]
const waves=Array.from({length:35},(_,i)=>{
 const x=590+i*137%1080,y=807+i*29%74
 return '<path class="wake" style="animation-delay:-'+(i%13)*.39+'s" fill="'+(i%5?'#fcf0df':'#82242a')+'" d="M'+x+' '+y+'l31 -3 37 2 -23 3 -19 -1 -26 1Z"/>'
}).join('')
art.innerHTML=`<svg viewBox="0 0 1774 887" aria-hidden="true">${waves}<g class="gulls" fill="#362823"><path class="wing" d="M0 0Q18 0 24 11Q37 -4 51 -3Q32 3 24 18Q15 5 0 0"/><g transform="translate(-46 27) scale(.65)"><path class="wing" style="animation-delay:-1s" d="M0 0Q18 0 24 11Q37 -4 51 -3Q32 3 24 18Q15 5 0 0"/></g></g></svg>
<button class="guide">${tr('点开画中三处 ↘','Explore the print ↘')}</button>
${stops.map(([x,y,,title],i)=>`<button class="pin" style="--x:${x}%;--y:${y}%" aria-expanded="false" aria-controls="river-note" aria-label="${title}"><span>0${i+1}</span></button>`).join('')}
<aside class="card" hidden id="river-note"><strong></strong><p></p><a></a><button aria-label="${tr('关闭','Close')}">×</button></aside>
<button class="pause"></button>`
const pins=[...art.querySelectorAll('.pin')],card=art.querySelector('.card'),link=card.querySelector('a'),pause=art.querySelector('.pause')
let current=-1
function close(restore=false){
 if(current<0)return
 pins[current].setAttribute('aria-expanded','false')
 card.hidden=true
 if(restore)pins[current].focus({preventScroll:true})
 current=-1
}
function show(i){
 const same=i===current
 close()
 if(same)return
 current=i
 const [,,path,title,body,cta]=stops[i]
 pins[i].setAttribute('aria-expanded','true')
 card.querySelector('strong').textContent=title
 card.querySelector('p').textContent=body
 link.href=path.replace('/#','/index.html#').replace(/\/$/,'/index.html')
 link.textContent=cta+' →'
 card.hidden=false
 link.focus({preventScroll:true})
}
pins.forEach((p,i)=>p.onclick=()=>show(i))
art.querySelector('.guide').onclick=()=>show(0)
card.querySelector('button').onclick=()=>close(true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')close(true)})
document.addEventListener('click',e=>{if(!art.contains(e.target)||e.target===art)close()})
const media=matchMedia('(prefers-reduced-motion: reduce)')
function motion(off){
 art.classList.toggle('still',off)
 pause.textContent=off?'▷':'Ⅱ'
 pause.title=off?tr('播放动效','Play motion'):tr('暂停动效','Pause motion')
 pause.setAttribute('aria-label',pause.title)
}
motion(media.matches)
media.onchange=()=>motion(media.matches)
pause.onclick=()=>motion(!art.classList.contains('still'))
})()

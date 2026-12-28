// Own plain-JS effects, in the spirit of React Bits (count up, spotlight, click spark).
let lastP=0,lastTab='';
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const PATH='M8 92 C50 88 60 70 92 72 S135 66 160 48 S205 52 232 34 S270 30 292 12';
function enhance(){const m=document.querySelector('main'),b=biz();
if(S.tab=='Home'&&b&&!m.querySelector('.climb')){const all=b.tasks.filter(t=>t.p==b.phase),done=all.filter(t=>t.s=='COMPLETED').length,p=(b.phase+(all.length?done/all.length*.9:0))/8*100;
m.querySelector('h1').insertAdjacentHTML('afterend',`<figure class="climb"><svg viewBox="0 0 300 100" role="img" aria-label="Phase ${b.phase+1} of 8, ${PHASES[b.phase][0]}"><path class="land" d="${PATH} L300 100 L0 100Z"/><path class="trailway" d="${PATH}"/><path class="walked" pathLength="100" d="${PATH}" style="stroke-dasharray:${lastP} 100"/><path class="flag" d="M292 12V1l-11 4 11 4"/><circle class="you" r="6" style="offset-path:path('${PATH}');offset-distance:${lastP}%"/></svg><figcaption>Camp ${b.phase+1} of 8: ${PHASES[b.phase][0]}</figcaption></figure>`);
const w=m.querySelector('.walked'),y=m.querySelector('.you');y.getBoundingClientRect();requestAnimationFrame(()=>{w.style.strokeDasharray=p+' 100';y.style.offsetDistance=p+'%'});lastP=p}
if(S.tab!=lastTab){lastTab=S.tab;if(!still())m.querySelectorAll('.score b,dd,.big').forEach(el=>{const t=el.textContent,n=t.match(/\d[\d,]*/);if(!n)return;const to=+n[0].replace(/,/g,'');if(!to)return;const t0=performance.now();
const step=now=>{const k=Math.min(1,(now-t0)/600),v=Math.round(to*(1-(1-k)**3));el.textContent=t.replace(n[0],v.toLocaleString('en-IN'));k<1?requestAnimationFrame(step):el.textContent=t};requestAnimationFrame(step)})}}
new MutationObserver(enhance).observe(document.querySelector('main'),{childList:true});
addEventListener('pointermove',e=>{const c=e.target.closest?.('.next');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')});
addEventListener('pointerdown',e=>{if(still()||!e.target.closest('button,.task>input'))return;for(let i=0;i<8;i++){const s=document.createElement('i');s.className='spark';s.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;--r:${i*45}deg`;document.body.append(s);setTimeout(()=>s.remove(),450)}});

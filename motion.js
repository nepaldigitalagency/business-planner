let lastP=0;
const PATH='M8 92 C50 88 60 70 92 72 S135 66 160 48 S205 52 232 34 S270 30 292 12';
function enhance(){const m=document.querySelector('main'),b=biz();
if(S.tab=='Home'&&b&&!m.querySelector('.climb')){const all=b.tasks.filter(t=>t.p==b.phase),done=all.filter(t=>t.s=='COMPLETED').length,p=(b.phase+(all.length?done/all.length*.9:0))/8*100;
m.querySelector('h1').insertAdjacentHTML('afterend',`<figure class="climb"><svg viewBox="0 0 300 100" role="img" aria-label="Phase ${b.phase+1} of 8, ${PHASES[b.phase][0]}"><path class="land" d="${PATH} L300 100 L0 100Z"/><path class="trailway" d="${PATH}"/><path class="walked" pathLength="100" d="${PATH}" style="stroke-dasharray:${lastP} 100"/><path class="flag" d="M292 12V1l-11 4 11 4"/><circle class="you" r="6" style="offset-path:path('${PATH}');offset-distance:${lastP}%"/></svg><figcaption>Phase ${b.phase+1} of 8: ${PHASES[b.phase][0]}</figcaption></figure>`);
const w=m.querySelector('.walked'),y=m.querySelector('.you');y.getBoundingClientRect();requestAnimationFrame(()=>{w.style.strokeDasharray=p+' 100';y.style.offsetDistance=p+'%'});lastP=p}}
new MutationObserver(enhance).observe(document.querySelector('main'),{childList:true});

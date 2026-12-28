const F=document.createElement('div');F.id='focus';F.hidden=true;document.body.append(F);
let ac,out,nodes=[],loop,sound='Off',mins=25;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function quiet(){clearInterval(loop);nodes.forEach(n=>n.stop());nodes=[];sound='Off'}
function audio(){ac=ac||new AudioContext();ac.resume();if(!out){out=ac.createGain();out.gain.value=.5;out.connect(ac.destination)}return ac}
function note(f,len,vol){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+len/4);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len)}
function play(name){quiet();if(name=='Off')return;audio();sound=name;
if(name=='Calm notes'){const n=[220,261.6,293.7,329.6,392,440],one=()=>note(n[Math.random()*n.length|0],6,.12);one();loop=setInterval(one,2200);return}
const buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=buf.getChannelData(0);let last=0;
for(let i=0;i<d.length;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=name=='Deep noise'?last*3.5:w*.12+(Math.random()<.0008?w*.7:0)}
const s=ac.createBufferSource(),low=ac.createBiquadFilter();s.buffer=buf;s.loop=true;low.frequency.value=name=='Rain'?3500:600;s.connect(low).connect(out);s.start();nodes=[s]}
function paint(){const running=!!S.timer,b=S.biz[running?S.timer.biz:S.active],t=b?.tasks.find(t=>t.s!='COMPLETED'&&t.s!='BLOCKED'&&t.due<=day());
F.innerHTML=`<button class="link" data-fclose>Close</button><h2>${esc(t?t.t:'Focus time')}</h2><div id="ring"><span id="big">${running?left():mins+':00'}</span></div>
${running?'<button class="primary" data-stop>Stop and save</button>':`<div class="chips">${[5,10,25,50].map(m=>`<button data-len="${m}" aria-pressed="${m==mins}">${m} min</button>`).join('')}</div><button class="primary" data-go>Start</button>`}
<p class="mute">Sound</p><div class="chips">${['Off','Rain','Deep noise','Calm notes'].map(n=>`<button data-sound="${n}" aria-pressed="${n==sound}">${n}</button>`).join('')}</div>
<label>Volume<input type="range" id="vol" min="0" max="1" step=".05" value="${out?out.gain.value:.5}"></label><p class="mute">Put your phone on Do Not Disturb. Just start: 5 minutes counts.</p>`;ring()}
function ring(){const r=F.querySelector('#ring');if(!r||!S.timer)return;const all=(S.timer.len||25)*60000;r.style.setProperty('--p',Math.min(100,100-(S.timer.end-Date.now())/all*100)+'%');F.querySelector('#big').textContent=left()}
function party(){if(calm())return;for(let i=0;i<36;i++){const c=document.createElement('i');c.className='bit';c.style.cssText=`left:${Math.random()*100}vw;background:hsl(${Math.random()*360} 80% 58%);animation-delay:${Math.random()*.3}s`;document.body.append(c);setTimeout(()=>c.remove(),2000)}}
function chime(){if(!ac)return;[523,659,784].forEach((f,i)=>setTimeout(()=>note(f,1.5,.25),i*220))}
function score(){const b=biz();if(!b)return'';const done=b.tasks.filter(t=>t.s=='COMPLETED'),f=b.focus||[],days=new Set([...done.map(t=>t.doneAt),...f.map(x=>x.date)]);
let n=0,i=days.has(day())?0:-1;while(days.has(plus(i-n)))n++;const pts=done.length*10+f.reduce((s,x)=>s+x.min,0);
return `<div class="score"><span><b>${n}</b> day streak</span><span><b>${pts}</b> points</span><span><b>Level ${1+(pts/100|0)}</b></span></div>`}
const openFocus=()=>{F.hidden=false;paint()};
document.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset;if(!d)return;
if('fclose' in d){F.hidden=true;quiet()}else if(d.len){mins=+d.len;paint()}else if(d.sound){play(d.sound);paint()}
else if('go' in d){audio();S.timer={end:Date.now()+mins*60000,len:mins,biz:S.active};up();paint()}else if(d.finish)party()});
document.addEventListener('input',e=>{if(e.target.id=='vol'){audio();out.gain.value=+e.target.value}});
document.addEventListener('change',e=>{if(e.target.dataset.done&&e.target.checked)party()});
setInterval(ring,1000);

const KEY='planner1',STATUS=['NOT STARTED','IN PROGRESS','COMPLETED','BLOCKED','MOVED TO TOMORROW','NEEDS REVIEW'];
const PHASES=[['Research','Research 10 competitors|Identify customer segments and their problems|Compare competitor pricing|Write the market research report'],
['Validate','Prepare interview questions|List 10 potential customers|Make a sample or prototype|Talk to 5 potential customers|Record answers and objections|Decide: continue, change or drop'],
['Set up','Choose a business name|Define the service and customer|Set packages and prices|Create a business email and portfolio'],
['Build','Create the service|Write the delivery steps|Make templates and samples|Test the whole workflow'],
['Find customers','Build a prospect list|Write personal outreach messages|Contact 5 prospects|Follow up and record replies'],
['First sale','Agree deliverables, deadline and payment|Deliver the work|Ask for feedback|Write up the result'],
['Automate','Time each manual task|Pick tasks safe to automate|Test one free tool with human approval'],
['Grow','Offer a monthly package|Ask for referrals|Review prices and delivery time']];
const blank={tab:'Home',active:null,biz:{},q:'',free:''};
let S;try{S={...blank,...JSON.parse(localStorage.getItem(KEY))}}catch{S={...blank}}
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=(d=new Date())=>d.toLocaleDateString('en-CA');
const tomorrow=()=>{const d=new Date();d.setDate(d.getDate()+1);if(d.getDay()==6)d.setDate(d.getDate()+1);return day(d)};
const save=quiet=>{if(!quiet&&typeof onSave=='function')onSave();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{alert('Could not save on this device. Export a backup.')}};
const biz=()=>S.biz[S.active];
const npr=n=>'NPR '+n.toLocaleString('en-IN');
function addTasks(){const b=biz(),have=b.tasks.filter(t=>t.p==b.phase&&!t.own).length;
PHASES[b.phase][1].split('|').slice(have,have+3).forEach(x=>b.tasks.push({p:b.phase,t:x,s:STATUS[0],due:day(),note:''}))}
const opened=new Set();let toast='',undo=null;
const nice=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
const plus=n=>{const d=new Date();d.setDate(d.getDate()+n);return day(d)};
const human=s=>s[0]+s.slice(1).toLowerCase();
const STAGES=['To contact','Contacted','Replied','Interested','Paying','Not interested'];
const ICON={Home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',Ideas:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 2h6s0-1 1-2a6 6 0 0 0-4-10z',Records:'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3',Progress:'M5 20v-8M12 20V4M19 20v-11'};
const need=t=>`<h1>${t}</h1><p class="mute">Choose a business first.</p><button class="primary" data-tab="Ideas">See ideas</button>`;
const list_=a=>`<div class="list">${a.join('')}</div>`;
const meter=(v,m)=>`<div class="meter"><i style="width:${m?Math.max(0,Math.min(100,v/m*100)):0}%"></i></div>`;
const fold=(k,title,html)=>`<details class="fold" data-k="${k}" ${opened.has(k)?'open':''}><summary>${title}</summary>${html}</details>`;
const left=()=>{const s=Math.max(0,Math.ceil((S.timer.end-Date.now())/1000));return String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const task=(t,i)=>{const k='t'+S.active+'.'+i,done=t.s=='COMPLETED';return `<div class="task"><input type="checkbox" data-done="${i}" aria-label="Mark done: ${esc(t.t)}" ${done?'checked':''}>${fold(k,`<span class="${done?'struck':''}">${esc(t.t)}</span><small>${!done&&t.due<day()?'Carried over from '+nice(t.due):nice(t.due)}${t.s!=STATUS[0]?', '+human(t.s).toLowerCase():''}</small>`,
`<label>Status<select data-s="${i}">${STATUS.map(s=>`<option value="${s}" ${s==t.s?'selected':''}>${human(s)}</option>`).join('')}</select></label><label>Notes and blockers<textarea data-note="${i}" rows="2">${esc(t.note)}</textarea></label>${done?'':`<button data-move="${i}">Move to tomorrow</button>`}`)}</div>`};
const VIEWS={
Home(){const b=biz();if(!b)return `<h1>Start one business</h1><p class="mute">These three rank highest in your list.</p>${list_(IDEAS.slice(0,3).map(x=>`<div class="line"><span class="grow">${esc(x.n)}<small>${esc(x.buyer)}</small></span><button data-start="${x.r}">Start</button></div>`))}<button class="link" data-tab="Ideas">See all 100 ideas</button>`;
const inPhase=b.tasks.filter(t=>t.p==b.phase),d=inPhase.filter(t=>t.s=='COMPLETED').length,open=[],later=[],done=[];
b.tasks.forEach((t,i)=>(t.s=='COMPLETED'?done:t.due>day()?later:open).push(i));
const n=open.find(i=>b.tasks[i].s!='BLOCKED'),ids=Object.keys(S.biz);
return `${ids.length>1?`<select id="switch" aria-label="Business">${ids.map(r=>`<option value="${r}" ${+r==S.active?'selected':''}>${esc(IDEAS[r-1].n)}</option>`).join('')}</select>`:`<small>${esc(IDEAS[S.active-1].n)}</small>`}<h1>Today</h1>${score()}${meter(d,inPhase.length)}<small>${d} of ${inPhase.length} ${PHASES[b.phase][0].toLowerCase()} tasks done</small>
${n==null?`<div class="next"><small>Nothing due today</small><b>Ready for more?</b><button class="primary" data-more>Add next tasks</button></div>`:`<div class="next"><small>Do this next</small><b>${esc(b.tasks[n].t)}</b><button class="primary" data-finish="${n}">Mark as done</button><div class="two">${S.timer?`<button class="link" data-stop>Stop timer <span id="clock">${left()}</span></button><button class="link" data-focus>Sounds</button>`:'<button class="link" data-focus>Focus mode</button>'}<button class="link" data-move="${n}">Tomorrow</button></div></div>`}
${open.filter(i=>i!==n).length?'<h2>After that</h2>'+list_(open.filter(i=>i!==n).map(i=>task(b.tasks[i],i))):''}${n!=null?fold('n','Task details and notes',list_([task(b.tasks[n],n)])):''}
<form data-own class="add"><input name="t" required placeholder="Add your own task" aria-label="New task"><button>Add</button></form><button class="link" data-more>Add next phase tasks</button>
${later.length?fold('later',`Coming up (${later.length})`,list_(later.map(i=>task(b.tasks[i],i)))):''}${done.length?fold('done',`Done (${done.length})`,list_(done.map(i=>task(b.tasks[i],i)))):''}`},
Ideas(){return `<h1>Ideas</h1><p class="mute">Scores out of 100 rank what to try first. Prices and timelines are unverified estimates.</p><input id="q" type="search" aria-label="Search ideas" placeholder="Search name or buyer" value="${esc(S.q)}"><div class="chips">${[['','All'],['Free-start','Free to start'],['Free-pilot-only','Free pilot only']].map(([v,l])=>`<button data-free="${v}" aria-pressed="${S.free==v}">${l}</button>`).join('')}</div><div id="list">${list()}</div>`},
Records(){const b=biz();if(!b)return need('Records');
const due=b.people.filter(p=>p.follow&&p.follow<=day()&&!['Paying','Not interested'].includes(p.stage));
const person=(p,i)=>`<div class="item">${fold('p'+i,`${esc(p.name)}<small>${esc(p.stage)}${p.follow?', follow up '+nice(p.follow):''}</small>`,`<label>Stage<select data-stage="${i}">${STAGES.map(s=>`<option ${s==p.stage?'selected':''}>${s}</option>`).join('')}</select></label><label>Follow up on<input type="date" data-follow="${i}" value="${p.follow||''}"></label><label>Note<input data-pnote="${i}" value="${esc(p.note)}"></label><button data-copy="${i}">Copy a message to send</button><button class="link danger" data-del="people.${i}">Delete customer</button>`)}</div>`;
return `<h1>Records</h1>${due.length?'<h2>Follow up today</h2>'+list_(due.map(p=>`<div class="line"><span class="grow">${esc(p.name)}<small>${esc(p.note||p.stage)}</small></span><button data-followed="${b.people.indexOf(p)}">Done, again in 3 days</button></div>`)):''}
<h2>Customers</h2>${b.people.length?list_(b.people.map(person)):'<p class="mute">Add the first person you plan to contact.</p>'}
${fold('addp','Add a customer',`<form data-add="people" class="stack"><label>Name<input name="name" required></label><label>Stage<select name="stage">${STAGES.map(s=>`<option>${s}</option>`).join('')}</select></label><label>Follow up on<input name="follow" type="date" value="${plus(3)}"></label><label>Note<input name="note"></label><button class="primary">Add customer</button></form>`)}
<h2>Money</h2>${b.money.length?list_(b.money.map((m,i)=>`<div class="line"><span class="grow"><b class="${m.type=='Income'?'in':'out'}">${m.type=='Income'?'+':'−'} ${npr(+m.amt)}</b><small>${nice(m.date)}${m.note?', '+esc(m.note):''}</small></span><button class="link danger" data-del="money.${i}">Delete</button></div>`)):'<p class="mute">No money recorded yet.</p>'}
${fold('addm','Add income or expense',`<form data-add="money" class="stack"><label>Type<select name="type"><option>Income</option><option>Expense</option></select></label><label>Amount in NPR<input name="amt" type="number" min="0" step="any" inputmode="decimal" required></label><label>What for<input name="note"></label><button class="primary">Save entry</button></form>`)}`},
Progress(){const b=biz();if(!b)return need('Progress');const since=plus(-6),month=day().slice(0,7);
const sum=(k,m)=>b.money.filter(x=>x.type==k&&(!m||x.date.startsWith(m))).reduce((s,x)=>s+ +x.amt,0),inc=sum('Income',month),all=sum('Income')-sum('Expense'),c=(...s)=>b.people.filter(p=>s.includes(p.stage)).length;
const table=r=>`<dl class="list">${r.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,mins=(b.focus||[]).filter(f=>f.date>=since).reduce((s,f)=>s+f.min,0);
return `<h1>Progress</h1><h2>Last 7 days</h2>${table([['Tasks finished',b.tasks.filter(t=>t.s=='COMPLETED'&&t.doneAt>=since).length],['Focus time',(mins/60|0)+' h '+mins%60+' min'],['Customers added',b.people.filter(p=>p.date>=since).length]])}
<h2>This month</h2><div class="big">${npr(inc)}</div><small>income${b.goal?', goal '+npr(b.goal):''}</small>${b.goal?meter(inc,b.goal):''}<form data-goal class="add"><input name="g" type="number" min="0" inputmode="numeric" placeholder="Monthly income goal" aria-label="Monthly income goal in NPR" required><button>Set goal</button></form>
<h2>All time</h2>${table([['Profit',npr(all)],['Contacted',c('Contacted','Replied','Interested','Paying','Not interested')],['Interested',c('Interested')],['Paying',c('Paying')]])}
<h2>Business phases</h2>${list_(PHASES.map((p,i)=>`<button class="phase" data-phase="${i}" aria-current="${i==b.phase}"><b>${i+1}</b><span class="grow">${p[0]}</span><small>${i==b.phase?'Current':'Switch'}</small></button>`))}<button data-report>Copy weekly report</button>`},
Settings(){return `<h1>Settings</h1>${account()}<h2>Backup</h2><p class="mute">Save a copy of your data as a file, or restore one.</p><button data-export>Export backup</button><label>Restore from file<input type="file" id="imp" accept=".json"></label>`}};
const list=()=>{const r=IDEAS.filter(x=>(!S.free||x.free==S.free)&&(x.n+x.buyer).toLowerCase().includes(S.q.toLowerCase()));return r.length?list_(r.map(x=>`<div class="item">${fold('i'+x.r,`${x.r}. ${esc(x.n)}<small>${esc(x.buyer)}, score ${x.s}</small>`,`<p>${esc(x.offer)}</p><dl class="facts">${[['Difficulty',x.diff],['Cost to start',x.free],['Price estimate',x.price],['Time to income estimate',x.time],['Tools',x.stack],['Check by hand',x.check],['First client',x.first]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><button class="primary" data-start="${x.r}">${S.biz[x.r]?'Open':'Start'} this business</button>`)}</div>`)):'<p class="mute">No ideas match. Try a shorter search.</p>'};
function draw(){if(!VIEWS[S.tab])S.tab='Home';$('nav').innerHTML=Object.keys(ICON).map(t=>`<button data-tab="${t}" ${t==S.tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[t]}"/></svg>${t}</button>`).join('');$('main').innerHTML=VIEWS[S.tab]();$('#toast').innerHTML=toast?`<span>${esc(toast)}</span>${undo?'<button data-undo>Undo</button>':''}`:''}
const up=()=>{save();draw()};
let hide;const say2=(m,u)=>{toast=m;undo=u||null;clearTimeout(hide);hide=setTimeout(()=>{toast='';draw()},5000)};
function finish(i){const t=biz().tasks[i],old={s:t.s,doneAt:t.doneAt};Object.assign(t,{s:'COMPLETED',doneAt:day()});say2('Task done',()=>Object.assign(t,old))}
function endTimer(){const len=S.timer.len||25,m=Math.min(len,Math.round((Date.now()-(S.timer.end-len*60000))/60000)),b=S.biz[S.timer.biz];if(b&&m>0)(b.focus=b.focus||[]).push({date:day(),min:m});S.timer=null;say2(m+' minutes saved. Take a short break.');if(m>=len){chime();party()}quiet();up();if(!F.hidden)paint()}
setInterval(()=>{if(!S.timer)return;if(Date.now()>=S.timer.end)endTimer();else if($('#clock'))$('#clock').textContent=left()},1000);
const copy=(text,ok)=>navigator.clipboard.writeText(text).then(()=>say2(ok),()=>say2('Could not copy on this device')).then(draw);
document.addEventListener('toggle',e=>{const k=e.target.dataset?.k;if(k)e.target.open?opened.add(k):opened.delete(k)},true);
document.addEventListener('click',e=>{const el=e.target.closest('button');if(!el)return;const d=el.dataset,b=biz();
if(d.tab){const go=()=>{S.tab=d.tab;up();scrollTo(0,0)};document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches?document.startViewTransition(go):go()}
else if(d.start){S.active=+d.start;if(!S.biz[d.start]){S.biz[d.start]={phase:0,tasks:[],people:[],money:[]};addTasks()}S.tab='Home';up();scrollTo(0,0)}
else if(d.free!=null){S.free=d.free;up()}
else if(d.finish){finish(d.finish);up()}else if('undo' in d){undo&&undo();toast='';up()}
else if('focus' in d)openFocus();else if('stop' in d)endTimer();
else if(d.phase){if(+d.phase!=b.phase&&confirm('Switch to phase: '+PHASES[d.phase][0]+'?')){b.phase=+d.phase;if(!b.tasks.some(t=>t.p==b.phase))addTasks();up()}}
else if('more' in d){const n=b.tasks.length;addTasks();if(n==b.tasks.length)say2('All tasks for this phase are added. Switch phase in Progress.');up()}
else if(d.move){Object.assign(b.tasks[d.move],{s:'MOVED TO TOMORROW',due:tomorrow()});say2('Moved to '+nice(tomorrow()));up()}
else if(d.followed){b.people[d.followed].follow=plus(3);up()}
else if(d.copy){const p=b.people[d.copy],x=IDEAS[S.active-1];copy(`Namaste ${p.name}, I am starting a service: ${x.n}. ${x.offer} Could we talk for 10 minutes this week?`,'Message copied. Read and edit it before sending.')}
else if('report' in d){const t=b.tasks.filter(t=>t.s=='COMPLETED'&&t.doneAt>=plus(-6));copy(`${IDEAS[S.active-1].n}, week to ${nice(day())}\nTasks finished: ${t.length}\n${t.map(t=>'- '+t.t).join('\n')}\nStill open: ${b.tasks.filter(t=>t.s!='COMPLETED').length}\nPaying customers: ${b.people.filter(p=>p.stage=='Paying').length}`,'Report copied')}
else if(d.del){const [k,i]=d.del.split('.');if(confirm('Delete this entry?')){b[k].splice(i,1);opened.clear();up()}}
else if('export' in d){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)]));a.download='planner-backup-'+day()+'.json';a.click()}});
document.addEventListener('change',async e=>{const el=e.target,d=el.dataset,b=biz();
if(d.done){el.checked?finish(d.done):b.tasks[d.done].s=STATUS[0];up()}
else if(d.s){const t=b.tasks[d.s];t.s=el.value;if(t.s=='COMPLETED')t.doneAt=day();if(t.s=='MOVED TO TOMORROW')t.due=tomorrow();up()}
else if(d.note){b.tasks[d.note].note=el.value;save()}
else if(d.stage){b.people[d.stage].stage=el.value;up()}else if(d.follow){b.people[d.follow].follow=el.value;up()}else if(d.pnote){b.people[d.pnote].note=el.value;save()}
else if(el.id=='switch'){S.active=+el.value;opened.clear();up()}
else if(el.id=='imp'){try{const n=JSON.parse(await el.files[0].text());if(!n.biz)throw 0;if(confirm('Replace data on this device with the backup?')){S={...blank,...n};up()}}catch{alert('That file is not a planner backup.')}}});
document.addEventListener('input',e=>{if(e.target.id=='q'){S.q=e.target.value;$('#list').innerHTML=list()}});
document.addEventListener('submit',e=>{const f=e.target,o=Object.fromEntries(new FormData(f)),b=()=>biz();
if(f.dataset.add){e.preventDefault();b()[f.dataset.add].unshift({...o,date:day()});opened.delete('addp');opened.delete('addm');say2('Saved');up()}
else if('own' in f.dataset){e.preventDefault();b().tasks.push({p:b().phase,t:o.t,s:STATUS[0],due:day(),note:'',own:1});up()}
else if('goal' in f.dataset){e.preventDefault();b().goal=+o.g;say2('Goal saved');up()}});
addEventListener('load',()=>{draw();sync()});if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

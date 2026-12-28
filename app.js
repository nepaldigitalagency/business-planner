const KEY='planner1',STATUS=['NOT STARTED','IN PROGRESS','COMPLETED','BLOCKED','MOVED TO TOMORROW','NEEDS REVIEW'];
const PHASES=[['Research','Research 10 competitors|Identify customer segments and their problems|Compare competitor pricing|Write the market research report'],
['Validate','Prepare interview questions|List 10 potential customers|Make a sample or prototype|Talk to 5 potential customers|Record answers and objections|Decide: continue, change or drop'],
['Set up','Choose a business name|Define the service and customer|Set packages and prices|Create a business email and portfolio'],
['Build','Create the service|Write the delivery steps|Make templates and samples|Test the whole workflow'],
['Find customers','Build a prospect list|Write personal outreach messages|Contact 5 prospects|Follow up and record replies'],
['First sale','Agree deliverables, deadline and payment|Deliver the work|Ask for feedback|Write up the result'],
['Automate','Time each manual task|Pick tasks safe to automate|Test one free tool with human approval'],
['Grow','Offer a monthly package|Ask for referrals|Review prices and delivery time']];
const blank={tab:'Today',active:null,biz:{},q:'',free:''};
let S;try{S={...blank,...JSON.parse(localStorage.getItem(KEY))}}catch{S={...blank}}
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=(d=new Date())=>d.toLocaleDateString('en-CA');
const tomorrow=()=>{const d=new Date();d.setDate(d.getDate()+1);if(d.getDay()==6)d.setDate(d.getDate()+1);return day(d)};
const save=quiet=>{if(!quiet&&typeof onSave=='function')onSave();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{alert('Could not save on this device. Export a backup.')}};
const biz=()=>S.biz[S.active];
const npr=n=>'NPR '+n.toLocaleString('en-IN');
function addTasks(){const b=biz(),have=b.tasks.filter(t=>t.p==b.phase).length;
PHASES[b.phase][1].split('|').slice(have,have+3).forEach(x=>b.tasks.push({p:b.phase,t:x,s:STATUS[0],due:day(),note:''}))}
const opened=new Set();
const nice=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
const human=s=>s[0]+s.slice(1).toLowerCase();
const ICON={Today:'M5 4h14v16H5z M8 12l3 3 5-6',Ideas:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10c1 1 1 2 1 2h6s0-1 1-2a6 6 0 0 0-4-10z',Customers:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 7M18 15c3 1 4 3 4 6',Money:'M3 7h18v12H3zM3 7l13-3v3M16 13h2',Dashboard:'M4 20V10M10 20V4M16 20v-7M22 20H2'};
const need=(t,p)=>`<h1>${t}</h1><p class="mute">${p}</p><button class="primary" data-tab="Ideas">Choose an idea</button>`;
const sel=(n,o,v)=>`<select name="${n}">${o.map(s=>`<option value="${s}" ${s==v?'selected':''}>${human(s)}</option>`).join('')}</select>`;
const task=(t,i)=>{const late=t.s!='COMPLETED'&&t.due<day(),k='t'+S.active+'.'+i;return `<div class="task"><input type="checkbox" data-done="${i}" aria-label="Mark completed: ${esc(t.t)}" ${t.s=='COMPLETED'?'checked':''}><details data-k="${k}" ${opened.has(k)?'open':''} class="${t.s=='COMPLETED'?'done':''}"><summary><b>${esc(t.t)}</b><small class="${late?'late':''}">${late?'Carried over from '+nice(t.due):nice(t.due)}${t.s!=STATUS[0]?', '+human(t.s).toLowerCase():''}</small></summary>
<div class="body"><label>Status<select data-s="${i}">${STATUS.map(s=>`<option value="${s}" ${s==t.s?'selected':''}>${human(s)}</option>`).join('')}</select></label><label>Notes and blockers<textarea data-note="${i}" rows="2">${esc(t.note)}</textarea></label>${t.s=='COMPLETED'?'':`<button data-move="${i}">Move to tomorrow</button>`}</div></details></div>`};
const list_=a=>`<div class="list">${a.join('')}</div>`;
const VIEWS={
Today(){const b=biz();if(!b)return `<h1>Pick one business to test</h1><p class="mute">Start with one. These three rank highest in your list.</p>${list_(IDEAS.slice(0,3).map(x=>`<div class="line"><span class="grow"><b>${esc(x.n)}</b><br><small>${esc(x.buyer)}, score ${x.s}</small></span><button data-start="${x.r}">Start</button></div>`))}<button class="quiet" data-tab="Ideas">See all 100 ideas</button>`;
const open=[],later=[],done=[];b.tasks.forEach((t,i)=>(t.s=='COMPLETED'?done:t.due>day()?later:open).push(task(t,i)));
return `<h1>${esc(IDEAS[S.active-1].n)}</h1><p class="mute">Phase ${b.phase+1} of 8: ${PHASES[b.phase][0]}</p><div class="trail">${PHASES.map((p,i)=>`<button class="${i<b.phase?'past':i==b.phase?'now':''}" data-phase="${i}" aria-label="Phase ${i+1}: ${p[0]}" title="${p[0]}"></button>`).join('')}</div>
<h2>Due today</h2>${open.length?list_(open):'<p class="mute">Nothing due. Add the next tasks when you are ready.</p>'}<button class="primary" data-more>Add next tasks</button>
${later.length?'<h2>Coming up</h2>'+list_(later):''}${done.length?`<h2>Completed (${done.length})</h2>`+list_(done):''}`},
Ideas(){return `<h1>100 ideas</h1><p class="mute">Scores rank what to try first. Prices and timelines are unverified estimates.</p><div class="row"><label class="grow">Search<input id="q" type="search" placeholder="Name or buyer" value="${esc(S.q)}"></label><label>Cost to start<select id="free"><option value="">Any</option><option value="Free-start" ${S.free=='Free-start'?'selected':''}>Free to start</option><option value="Free-pilot-only" ${S.free=='Free-pilot-only'?'selected':''}>Free pilot only</option></select></label></div><div id="list">${list()}</div>`},
Customers(){const b=biz();if(!b)return need('Customers','Start a business, then record who you contact.');const st=['To contact','Contacted','Replied','Interested','Paying','Not interested'];
return `<h1>Customers</h1>${b.people.length?list_(b.people.map((p,i)=>`<div class="line"><span class="grow"><b>${esc(p.name)}</b><br><small>${esc(p.note)}</small></span><select data-stage="${i}" aria-label="Stage for ${esc(p.name)}">${st.map(s=>`<option ${s==p.stage?'selected':''}>${s}</option>`).join('')}</select><button class="quiet" data-del="people.${i}">Delete</button></div>`)):'<p class="mute">No customers yet. Add the first person you plan to contact.</p>'}
<h2>Add a customer</h2><form data-add="people" class="row"><label class="grow">Name<input name="name" required></label><label>Stage<select name="stage">${st.map(s=>`<option>${s}</option>`).join('')}</select></label><label class="grow">Note<input name="note"></label><button class="primary">Add customer</button></form>`},
Money(){const b=biz();if(!b)return need('Money','Start a business, then record income and expenses.');
return `<h1>Money</h1>${b.money.length?list_(b.money.map((m,i)=>`<div class="line"><span class="grow"><b class="${m.type=='Income'?'in':'out'}">${m.type=='Income'?'+':'−'} ${npr(+m.amt)}</b><br><small>${nice(m.date)}${m.note?', '+esc(m.note):''}</small></span><button class="quiet" data-del="money.${i}">Delete</button></div>`)):'<p class="mute">No entries yet.</p>'}
<h2>Add an entry</h2><form data-add="money" class="row"><label>Type<select name="type"><option>Income</option><option>Expense</option></select></label><label class="grow">Amount in NPR<input name="amt" type="number" min="0" step="any" inputmode="decimal" required></label><label class="grow">What for<input name="note"></label><button class="primary">Add entry</button></form>`},
Dashboard(){const b=biz();let h='<h1>Dashboard</h1>';if(b){const d=b.tasks.filter(t=>t.s=='COMPLETED').length,n=b.tasks.length,sum=k=>b.money.filter(m=>m.type==k).reduce((a,m)=>a+ +m.amt,0),c=(...s)=>b.people.filter(p=>s.includes(p.stage)).length,
table=r=>`<dl class="list">${r.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,bar=(v,max,cls='')=>`<div class="meter ${cls}"><i style="width:${max?v/max*100:0}%"></i></div>`,inc=sum('Income'),exp=sum('Expense'),top=Math.max(inc,exp);
h+=`<section class="full"><p class="mute">${esc(IDEAS[S.active-1].n)}, phase ${b.phase+1} of 8</p><b>${d} of ${n} added tasks completed</b>${bar(d,n)}</section>
<section><h2>Money</h2><p>Revenue ${npr(inc)}</p>${bar(inc,top,'earn')}<p>Expenses ${npr(exp)}</p>${bar(exp,top,'spend')}${table([['Profit',npr(inc-exp)]])}</section>
<section><h2>Customers</h2>${table([['Contacted',c('Contacted','Replied','Interested','Paying','Not interested')],['Interested',c('Interested')],['Paying',c('Paying')]])}</section>`}
return h+'<section>'+account()+'</section><section><h2>Backup</h2><p class="mute">Save a copy of your data as a file, or restore one.</p><div class="row"><button data-export>Export backup</button><label>Restore from file<input type="file" id="imp" accept=".json"></label></div></section>'}};
const list=()=>{const r=IDEAS.filter(x=>(!S.free||x.free==S.free)&&(x.n+x.buyer).toLowerCase().includes(S.q.toLowerCase()));return r.length?list_(r.map(x=>`<details class="idea" data-k="i${x.r}" ${opened.has('i'+x.r)?'open':''}><summary><span class="rank">${x.r}</span><span><b>${esc(x.n)}</b><small>${esc(x.buyer)}</small></span><span class="score" title="Score out of 100">${x.s}</span></summary><div class="body"><p>${esc(x.offer)}</p><dl class="facts">${[['Difficulty',x.diff],['Cost to start',x.free],['Price estimate',x.price],['Time to income estimate',x.time],['Tools',x.stack],['Check by hand',x.check],['First client',x.first]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><button class="primary" data-start="${x.r}">${S.biz[x.r]?'Open':'Start'} this business</button></div></details>`)):'<p class="mute">No ideas match. Try a shorter search.</p>'};
function draw(){$('nav').innerHTML=Object.keys(VIEWS).map(t=>`<button data-tab="${t}" ${t==S.tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[t]}"/></svg>${t}</button>`).join('');$('main').className=S.tab=='Dashboard'?'wide':'';$('main').innerHTML=VIEWS[S.tab]()}
document.addEventListener('toggle',e=>{const k=e.target.dataset?.k;if(k)e.target.open?opened.add(k):opened.delete(k)},true);
const up=()=>{save();draw()};
document.addEventListener('click',e=>{const el=e.target.closest('button');if(!el)return;const d=el.dataset,b=biz();
if(d.tab){const go=()=>{S.tab=d.tab;up();scrollTo(0,0)};document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches?document.startViewTransition(go):go()}else if(d.start){S.active=+d.start;if(!S.biz[d.start]){S.biz[d.start]={phase:0,tasks:[],people:[],money:[]};addTasks()}S.tab='Today';up()}
else if(d.phase){if(confirm('Switch to phase: '+PHASES[d.phase][0]+'?')){b.phase=+d.phase;if(!b.tasks.some(t=>t.p==b.phase))addTasks();up()}}
else if('more' in d){addTasks();up()}else if(d.move){Object.assign(b.tasks[d.move],{s:'MOVED TO TOMORROW',due:tomorrow()});up()}
else if(d.del){const [k,i]=d.del.split('.');if(confirm('Delete this entry?')){b[k].splice(i,1);up()}}
else if('export' in d){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)]));a.download='planner-backup-'+day()+'.json';a.click()}});
document.addEventListener('change',async e=>{const el=e.target,d=el.dataset,b=biz();
if(d.stage){b.people[d.stage].stage=el.value;up()}else if(d.done){b.tasks[d.done].s=el.checked?'COMPLETED':STATUS[0];up()}else if(d.s){b.tasks[d.s].s=el.value;if(el.value=='MOVED TO TOMORROW')b.tasks[d.s].due=tomorrow();up()}
else if(d.note){b.tasks[d.note].note=el.value;save()}else if(el.id=='free'){S.free=el.value;up()}
else if(el.id=='imp'){try{const n=JSON.parse(await el.files[0].text());if(!n.biz)throw 0;if(confirm('Replace data on this device with the backup?')){S={...blank,...n};up()}}catch{alert('That file is not a planner backup.')}}});
document.addEventListener('input',e=>{if(e.target.id=='q'){S.q=e.target.value;$('#list').innerHTML=list()}});
document.addEventListener('submit',e=>{if(!e.target.dataset.add)return;e.preventDefault();const f=e.target;biz()[f.dataset.add].unshift({...Object.fromEntries(new FormData(f)),date:day()});up()});
setTimeout(()=>{draw();sync()});if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

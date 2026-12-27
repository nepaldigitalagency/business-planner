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
const task=(t,i)=>`<div class="item"><div class="row"><input type="checkbox" data-done="${i}" aria-label="Completed" ${t.s=='COMPLETED'?'checked':''}><b class="grow">${esc(t.t)}</b></div>
<small>${PHASES[t.p][0]}, due ${t.due}${t.s!='COMPLETED'&&t.due<day()?' (carried forward)':''}</small>
<div class="row"><select data-s="${i}">${STATUS.map(s=>`<option ${s==t.s?'selected':''}>${s}</option>`).join('')}</select><button data-move="${i}">Move to tomorrow</button></div>
<textarea data-note="${i}" rows="1" placeholder="Notes, blockers, next action">${esc(t.note)}</textarea></div>`;
const VIEWS={
Today(){const b=biz();if(!b)return '<h2>Pick your first business</h2><p>Open Ideas and start one. Its tasks will show here.</p>';
const open=[],later=[],done=[];b.tasks.forEach((t,i)=>(t.s=='COMPLETED'?done:t.due>day()?later:open).push(task(t,i)));
return `<h2>${esc(IDEAS[S.active-1].n)}</h2><div class="trail">${PHASES.map((p,i)=>`<button class="${i<=b.phase?'on':''}" data-phase="${i}" aria-label="${p[0]}"><i></i>${i+1}</button>`).join('')}</div><p>Phase ${b.phase+1}: ${PHASES[b.phase][0]}</p>
${open.join('')||'<p>Nothing due today.</p>'}<button class="main" data-more>Add next tasks</button>
${later.length?'<h2>Coming up</h2>'+later.join(''):''}${done.length?`<h2>Completed (${done.length})</h2>`+done.join(''):''}`},
Ideas(){return `<div class="row"><input id="q" class="grow" placeholder="Search name or buyer" value="${esc(S.q)}"><select id="free"><option value="">All</option>${['Free-start','Free-pilot-only'].map(f=>`<option ${S.free==f?'selected':''}>${f}</option>`).join('')}</select></div><small>Scores are priority judgements. Prices and timelines are unverified estimates.</small><div id="list">${list()}</div>`},
Customers(){const b=biz();if(!b)return '<p>Start a business first.</p>';
return `<form data-add="people" class="row"><input name="name" required placeholder="Customer name" class="grow"><select name="stage">${['To contact','Contacted','Replied','Interested','Paying','Not interested'].map(s=>`<option>${s}</option>`)}</select><input name="note" placeholder="Note" class="grow"><button class="main">Add customer</button></form>`+b.people.map((p,i)=>`<div class="item row"><span class="grow"><b>${esc(p.name)}</b><br><small>${esc(p.stage)}. ${esc(p.note)}</small></span><button data-del="people.${i}">Delete</button></div>`).join('')},
Money(){const b=biz();if(!b)return '<p>Start a business first.</p>';
return `<form data-add="money" class="row"><select name="type"><option>Income</option><option>Expense</option></select><input name="amt" type="number" min="0" step="any" required placeholder="Amount in NPR"><input name="note" placeholder="What for" class="grow"><button class="main">Add entry</button></form>`+b.money.map((m,i)=>`<div class="item row"><span class="grow"><b>${m.type} ${npr(+m.amt)}</b><br><small>${m.date}. ${esc(m.note)}</small></span><button data-del="money.${i}">Delete</button></div>`).join('')},
Dashboard(){const b=biz();let h='';if(b){const d=b.tasks.filter(t=>t.s=='COMPLETED').length,sum=k=>b.money.filter(m=>m.type==k).reduce((a,m)=>a+ +m.amt,0),c=(...s)=>b.people.filter(p=>s.includes(p.stage)).length;
h='<div class="item"><dl>'+[['Tasks completed',d],['Tasks pending',b.tasks.length-d],['Customers contacted',c('Contacted','Replied','Interested','Paying','Not interested')],['Interested',c('Interested')],['Paying',c('Paying')],['Revenue',npr(sum('Income'))],['Expenses',npr(sum('Expense'))],['Profit',npr(sum('Income')-sum('Expense'))]].map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')+'</dl></div>'}
return h+account()+'<h2>Backup</h2><p>Keep a copy of your data as a file.</p><div class="row"><button data-export>Export backup</button><label>Import backup <input type="file" id="imp" accept=".json"></label></div>'}};
const list=()=>IDEAS.filter(x=>(!S.free||x.free==S.free)&&(x.n+x.buyer).toLowerCase().includes(S.q.toLowerCase())).map(x=>`<details class="item"><summary><b>#${x.r} ${esc(x.n)}</b> <small>${x.s}/100</small></summary><p>${esc(x.offer)}</p><small>Buyer: ${esc(x.buyer)}<br>${esc(x.free)}, difficulty ${esc(x.diff)}<br>Price estimate: ${esc(x.price)}<br>Time to income estimate: ${esc(x.time)}<br>Tools: ${esc(x.stack)}<br>Check by hand: ${esc(x.check)}<br>First client: ${esc(x.first)}</small><p><button class="main" data-start="${x.r}">${S.biz[x.r]?'Open':'Start'} this business</button></p></details>`).join('');
function draw(){$('nav').innerHTML=Object.keys(VIEWS).map(t=>`<button data-tab="${t}" ${t==S.tab?'aria-current="page"':''}>${t}</button>`).join('');$('main').innerHTML=VIEWS[S.tab]()}
const up=()=>{save();draw()};
document.addEventListener('click',e=>{const el=e.target.closest('button');if(!el)return;const d=el.dataset,b=biz();
if(d.tab){S.tab=d.tab;up()}else if(d.start){S.active=+d.start;if(!S.biz[d.start]){S.biz[d.start]={phase:0,tasks:[],people:[],money:[]};addTasks()}S.tab='Today';up()}
else if(d.phase){if(confirm('Switch to phase: '+PHASES[d.phase][0]+'?')){b.phase=+d.phase;if(!b.tasks.some(t=>t.p==b.phase))addTasks();up()}}
else if('more' in d){addTasks();up()}else if(d.move){Object.assign(b.tasks[d.move],{s:'MOVED TO TOMORROW',due:tomorrow()});up()}
else if(d.del){const [k,i]=d.del.split('.');if(confirm('Delete this entry?')){b[k].splice(i,1);up()}}
else if('export' in d){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)]));a.download='planner-backup-'+day()+'.json';a.click()}});
document.addEventListener('change',async e=>{const el=e.target,d=el.dataset,b=biz();
if(d.done){b.tasks[d.done].s=el.checked?'COMPLETED':STATUS[0];up()}else if(d.s){b.tasks[d.s].s=el.value;if(el.value=='MOVED TO TOMORROW')b.tasks[d.s].due=tomorrow();up()}
else if(d.note){b.tasks[d.note].note=el.value;save()}else if(el.id=='free'){S.free=el.value;up()}
else if(el.id=='imp'){try{const n=JSON.parse(await el.files[0].text());if(!n.biz)throw 0;if(confirm('Replace data on this device with the backup?')){S={...blank,...n};up()}}catch{alert('That file is not a planner backup.')}}});
document.addEventListener('input',e=>{if(e.target.id=='q'){S.q=e.target.value;$('#list').innerHTML=list()}});
document.addEventListener('submit',e=>{if(!e.target.dataset.add)return;e.preventDefault();const f=e.target;biz()[f.dataset.add].unshift({...Object.fromEntries(new FormData(f)),date:day()});up()});
setTimeout(()=>{draw();sync()});if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

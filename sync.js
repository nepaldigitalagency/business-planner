const SB='https://orpdjrwcmdqhwmsqzlay.supabase.co',PK='sb_publishable_K_GcK6r-OHk1B0qx-9kNgQ_buthArGW',AK='planner-auth';
let auth=null,msg='',timer,queue=Promise.resolve();
try{auth=JSON.parse(localStorage.getItem(AK))}catch{}
const keep=a=>{auth=a;a?localStorage.setItem(AK,JSON.stringify(a)):localStorage.removeItem(AK)};
async function call(path,opt={},token){const r=await fetch(SB+path,{...opt,headers:{apikey:PK,'Content-Type':'application/json',...(token&&{Authorization:'Bearer '+token}),...opt.headers}});
const t=await r.text(),j=t?JSON.parse(t):null;if(!r.ok)throw Error(j?.msg||j?.message||j?.error_description||'Request failed ('+r.status+')');return j}
const session=j=>keep({token:j.access_token,refresh:j.refresh_token,exp:Date.now()+(j.expires_in-60)*1000,id:j.user.id,email:j.user.email});
const body=()=>JSON.stringify({active:S.active,biz:S.biz});
function say(m){msg=m;const el=$('#syncmsg');if(el)el.textContent=m}
async function pullPush(){if(!auth)return;
if(Date.now()>auth.exp)session(await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:auth.refresh})}));
const [row]=await call('/rest/v1/planner_state?select=data,updated_at&user_id=eq.'+auth.id,{},auth.token);
const dirty=Object.keys(S.biz).length&&body()!==S.sent;
if(row&&Number(row.updated_at)!==S.base&&(!dirty||JSON.stringify({active:row.data.active,biz:row.data.biz})===body()||confirm('Your account has different data from another device. OK uses the account copy. Cancel keeps this device\'s copy and replaces the account copy.'))){
Object.assign(S,{active:row.data.active,biz:row.data.biz,base:Number(row.updated_at)});S.sent=body();save(true);draw()}
else if(!row||body()!==S.sent){const sent=body(),ts=Date.now();
await call('/rest/v1/planner_state?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:JSON.stringify({user_id:auth.id,data:JSON.parse(sent),updated_at:ts})},auth.token);
S.sent=sent;S.base=ts;save(true)}
say('Synced at '+new Date().toLocaleTimeString())}
const sync=()=>queue=queue.then(pullPush).catch(e=>say('Not synced: '+e.message+'. Your changes are saved on this device.'));
const onSave=()=>{clearTimeout(timer);timer=setTimeout(sync,1500)};
const account=()=>`<h2>Sync</h2>${auth?`<p>Signed in as ${esc(auth.email)}</p><div class="row"><button data-sync>Sync now</button><button data-out>Sign out</button></div>`:`<form id="login" class="row"><label class="grow">Email<input name="email" type="email" required autocomplete="email"></label><label class="grow">Password (8 or more)<input name="password" type="password" minlength="8" required></label><button class="primary" value="in">Sign in</button><button value="up">Create account</button></form>`}<p id="syncmsg" role="status">${esc(msg)}</p>`;
document.addEventListener('submit',async e=>{if(e.target.id!='login')return;e.preventDefault();const up=e.submitter?.value=='up';say('Working…');
try{const j=await call(up?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
if(j.access_token){session(j);draw();sync()}else say('Check your email, tap the confirmation link, then come back and sign in.')}catch(x){say(x.message)}});
document.addEventListener('click',async e=>{const d=e.target.closest('button')?.dataset;if(!d)return;
if('sync' in d)sync();else if('out' in d&&confirm('Sign out and clear planner data from this device?')){clearTimeout(timer);await sync();
if(body()!==S.sent&&!confirm('The latest changes have not synced and will be lost. Sign out anyway?'))return;keep(null);S={...blank};msg='';save(true);draw()}});
addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});

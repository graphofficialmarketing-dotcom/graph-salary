// ล็อกอินและเชื่อมฐานข้อมูล Supabase (ใช้เฉพาะเวอร์ชัน GitHub)
{
const cf=window.PAYROLL_CONFIG||{},url=(cf.url||'').trim().replace(/\/(rest\/v1\/?)?$/,''),key=(cf.key||'').trim();
let secret=/^sb_secret_/.test(key);try{secret||=JSON.parse(atob(key.split('.')[1])).role==='service_role'}catch{}
if(url&&key){
const st=document.createElement('style');st.textContent=`body.locked{display:grid;grid-template-columns:1fr;place-items:center;min-height:100vh;background:#0b0b0b}body.locked #side,body.locked main{display:none}#gate{background:var(--card);border-top:4px solid #d4ae3a;border-radius:10px;padding:28px;width:min(400px,calc(100vw - 32px));display:grid;gap:14px}#gate h1{font-size:28px}#gate label,#pwd label{display:grid;gap:4px;font-size:14px}#acct{margin-top:auto;padding:12px;display:grid;gap:4px;font-size:13px;color:#cfcabb;overflow-wrap:anywhere}#acct button{padding-inline:0!important;min-height:40px;font-weight:400}.min #acct{display:none}@media(max-width:700px){#acct,.min #acct{display:flex;flex-wrap:wrap;align-items:center;gap:0 16px;padding:4px 0 0;margin:0}#side #acct button{width:auto}}`;document.head.append(st);
const g=document.createElement('form');g.id='gate';g.innerHTML='<h1>ตรวจไฟล์เงินเดือน</h1><label>อีเมล<input id="g-e" type="email" autocomplete="username" required></label><label>รหัสผ่าน<input id="g-p" type="password" autocomplete="current-password" required></label><p class="msg sm" id="g-m" role="alert"></p><button class="p" id="g-b">เข้าสู่ระบบ</button>';
document.body.classList.add('locked');document.body.prepend(g);const E=i=>document.getElementById(i),say=t=>E('g-m').textContent=t;
let open;const ready=new Promise(r=>open=r);
if(secret){say('config.js ใส่ Secret key อยู่ ซึ่งอันตรายมาก ให้ลบ key นี้ใน Supabase แล้วใช้ Publishable key แทน');E('g-b').disabled=true}
else{
// เก็บการล็อกอินเฉพาะแท็บนี้ ปิดแท็บแล้วต้องล็อกอินใหม่
const sb=supabase.createClient(url,key,{auth:{storage:window.sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const ck=({data,error,status})=>{if(!error)return data;const c=error.code;throw{code:c==='42501'||status===401||status===403?'invalid_argument':!status||status>=500||status===429?'unavailable':'failed',message:error.message}};
const T=()=>sb.from('docs'),subs=new Set,poke=()=>{for(const f of subs)f()},coll=p=>p.split('/').slice(0,-1).join('/');
const snap=(p,d)=>({id:p.split('/').pop(),exists:!!d,data:()=>d||undefined,metadata:{fromCache:false,hasPendingWrites:false}});
const watch=(read,next,fail)=>{let last,busy=false,again=false;const f=async()=>{if(busy){again=true;return}busy=true;try{const[s,v]=await read(),j=JSON.stringify(v);if(j!==last){last=j;next(s)}}catch(e){if(last===undefined){subs.delete(f);fail?.(e)}}busy=false;if(again){again=false;f()}};subs.add(f);f();return()=>subs.delete(f)};
const doc=p=>{const get=async()=>ck(await T().select('data').eq('path',p).maybeSingle())?.data;return{id:p,get:async()=>snap(p,await get()),
 set:async d=>{ck(await T().upsert({path:p,coll:coll(p),data:d},{onConflict:'path'}));if(!/^(files|staffparts)\//.test(p))poke()},
 delete:async()=>{ck(await T().delete().eq('path',p));if(!/^(files|staffparts)\//.test(p))poke()},
 onSnapshot:(n,f)=>watch(async()=>{const d=await get();return[snap(p,d),d||null]},n,f)}};
const collection=c=>{let by='at',max=300;const q={orderBy:f=>(by=f,q),limit:n=>(max=n,q),onSnapshot:(n,f)=>watch(async()=>{const r=ck(await T().select('path,data').eq('coll',c)).sort((a,b)=>b.data[by]-a.data[by]).slice(0,max);return[{docs:r.map(x=>snap(x.path,x.data))},r]},n,f)};return q};
setInterval(()=>{if(!document.hidden)poke()},45000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poke()});
const enter=async user=>{const ok=await sb.rpc('is_payroll_member');if(ok.error){say(ok.status===404?'ยังไม่ได้รัน setup.sql ใน Supabase':'เชื่อมต่อฐานข้อมูลไม่ได้ ถ้าใช้แพ็กเกจฟรี โปรเจกต์อาจถูกพักไว้ ให้ผู้ดูแลเปิดใน Supabase');return}
 if(!ok.data){await sb.auth.signOut();say('บัญชีนี้ยังไม่ได้รับสิทธิ์ ให้ผู้ดูแลเพิ่มอีเมลในตาราง members');return}
 g.remove();document.body.classList.remove('locked');const a=document.createElement('div');a.id='acct';const n=document.createElement('span');n.textContent=user.email;a.append(n);
 for(const[t,f]of[['เปลี่ยนรหัสผ่าน',chg],['ออกจากระบบ',async()=>{await sb.auth.signOut({scope:'local'});location.reload()}]]){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;a.append(b)}E('side').append(a);
 sb.auth.onAuthStateChange(e=>{if(e==='SIGNED_OUT')location.reload()});open({doc,collection});dispatchEvent(new Event('resize'))};
const chg=()=>{const d=document.createElement('dialog');d.id='pwd';d.innerHTML='<form style="display:grid;gap:14px"><h2>เปลี่ยนรหัสผ่าน</h2><label>รหัสผ่านใหม่ (อย่างน้อย 10 ตัว)<input id="p-n" type="password" minlength="10" autocomplete="new-password" required></label><p class="sm" id="p-m" role="alert"></p><div class="row"><button class="p">บันทึก</button><button type="button" id="p-c">ปิด</button></div></form>';document.body.append(d);d.onclose=()=>d.remove();d.showModal();E('p-c').onclick=()=>d.close();d.querySelector('form').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.updateUser({password:E('p-n').value});E('p-m').textContent=error?'เปลี่ยนไม่สำเร็จ: '+error.message:'เปลี่ยนรหัสผ่านแล้ว'}};
g.onsubmit=async e=>{e.preventDefault();say('');E('g-b').disabled=true;try{const{data,error}=await sb.auth.signInWithPassword({email:E('g-e').value.trim(),password:E('g-p').value});if(error)say(error.status===400?'อีเมลหรือรหัสผ่านไม่ถูกต้อง':error.status===429?'ลองหลายครั้งเกินไป รอสักครู่แล้วลองใหม่':'เชื่อมต่อไม่ได้ ถ้าใช้แพ็กเกจฟรี โปรเจกต์อาจถูกพักไว้ ให้ผู้ดูแลเปิดใน Supabase');else await enter(data.user)}catch{say('เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่')}if(g.isConnected){E('g-p').value='';E('g-b').disabled=false}};
sb.auth.getSession().then(({data})=>{if(data.session)enter(data.session.user)})}
window.PayrollCloud={use:n=>n==='db'?ready:Promise.resolve(null)};
}}

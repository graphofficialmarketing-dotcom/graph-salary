// ตรรกะการอ่านและเทียบข้อมูล (ไม่ยุ่งกับหน้าจอ)
const Core=(()=>{
const s=v=>v==null?'':String(v).replace(/[๐-๙]/g,c=>'๐๑๒๓๔๕๖๗๘๙'.indexOf(c)).replace(/[​-‍﻿]/g,'').replace(/[ \s]+/g,' ').replace(/ํ([่-๋]?)า/g,'$1ำ').trim();
const digits=v=>s(v).replace(/\D/g,'');
const num=v=>{const t=s(v).replace(/[,฿\s]|บาท/g,'');return /^-?\d+(\.\d+)?$/.test(t)?+t:null};
const TITLE=/^(นางสาว|นาง|นาย|น\.\s?ส\.|ว่าที่\s?ร\.?\s?ต\.?|ดร\.|คุณ|mr\.?\s|mrs\.?\s|miss\s|ms\.?\s|mr\.|mrs\.|ms\.)\s*/i;
const nameKey=v=>s(v).replace(TITLE,'').toLowerCase().replace(/[\s.\-_,()]/g,'');
const skel=v=>nameKey(v).replace(/[ัิ-ฺ็-๎]/g,'').replace(/ำ/g,'า');
const idKey=v=>s(v).toUpperCase().replace(/[\s\-]/g,'').replace(/\.0$/,'').replace(/^([A-Z]*)0+(?=\d)/,'$1');
const sim=(a,b)=>{if(!a||!b)return 0;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return 1-p[b.length]/Math.max(a.length,b.length)};
const BANKS=[['กสิกรไทย','004','kbank|kasikorn|กสิกร'],['กรุงเทพ','002','bbl|bangkok ?bank|กรุงเทพ'],['กรุงไทย','006','ktb|krung ?thai|กรุงไทย'],['ไทยพาณิชย์','014','scb|siam commercial|ไทยพาณิชย์'],['กรุงศรี','025','bay|krungsri|ayudhya|กรุงศรี'],['ทหารไทยธนชาต','011','ttb|tmb|ทหารไทย|ธนชาต|ทีทีบี'],['ออมสิน','030','gsb|ออมสิน'],['ธ.ก.ส.','034','baac|ธ\\.?ก\\.?ส|เพื่อการเกษตร'],['ยูโอบี','024','uob|ยูโอบี'],['ซีไอเอ็มบี','022','cimb|ซีไอเอ็มบี'],['ธอส.','033','ghb|ธอส|อาคารสงเคราะห์'],['แลนด์ แอนด์ เฮ้าส์','073','lh ?bank|แลนด์'],['เกียรตินาคินภัทร','069','kkp|เกียรตินาคิน'],['ทิสโก้','067','tisco|ทิสโก้']].map(b=>({n:b[0],c:b[1],r:new RegExp(/^[a-z]{3,4}\|/.test(b[2])?b[2].replace(/^([a-z]+)/,'\\b$1\\b'):b[2],'i')}));
const bank=v=>{const t=s(v);if(!t)return'';const c=/^\d{1,3}$/.test(t)&&BANKS.find(b=>b.c===t.padStart(3,'0'));return c?c.n:(BANKS.find(b=>b.r.test(t))||{n:t}).n};
const resigned=v=>/ลาออก|พ้น|เลิกจ้าง|ให้ออก|resign|terminat|inactive|left|ไม่ทำงาน/i.test(s(v));

const F={id:'รหัสพนักงาน',name:'ชื่อ (หรือชื่อเต็ม)',last:'นามสกุล (ถ้าแยกช่อง)',acct:'เลขที่บัญชี',bank:'ธนาคาร',amount:'ยอดเงินโอน',dept:'แผนก',pos:'ตำแหน่ง',salary:'เงินเดือน',status:'สถานะ'};
const KIND={db:['id','name','last','dept','pos','bank','acct','salary','status'],ba:['id','name','last','bank','acct','amount']};
const RX={
 id:[/^(รหัสพนักงาน|เลขที่พนักงาน|รหัสประจำตัวพนักงาน|employee(id|no|code|number)|emp(id|no|code)|staff(id|no|code))/,/^(รหัส|code|id)$/],
 last:[/^(นามสกุล|สกุล|lastname|surname)/],
 name:[/^(ชื่อนามสกุล|ชื่อสกุล|ชื่อและนามสกุล|ชื่อเต็ม|fullname|ชื่อพนักงาน|employeename)/,/^(ชื่อผู้รับ|ชื่อบัญชี|ชื่อเจ้าของบัญชี|beneficiaryname|receivername|payeename|accountname)/,/^(ชื่อ|name|firstname)/],
 acct:[/(เลขที่บัญชี|เลขบัญชี|หมายเลขบัญชี|account(no|number)|acc?t?(no|number)|acno|acnumber)/,/^(บัญชีธนาคาร|บัญชี|account|acct)$/],
 bank:[/^(ธนาคาร|ชื่อธนาคาร|bankname|bank)$/,/^(รหัสธนาคาร|bankcode|receivingbank|beneficiarybank|ธนาคาร)/],
 amount:[/(สุทธิ|netpay|netsalary|netamount|^net$)/,/^(จำนวนเงิน|ยอดเงิน|ยอดโอน|จำนวนโอน|เงินโอน|amount|transferamount|paymentamount)/,/^(เงินเดือน|salary)/],
 dept:[/^(แผนก|ฝ่าย|department|dept|หน่วยงาน)/],pos:[/^(ตำแหน่ง|position|jobtitle)/],salary:[/^(เงินเดือน|ฐานเงินเดือน|salary|basesalary|basicsalary)/],status:[/^(สถานะ|status)/]};
const hk=v=>s(v).toLowerCase().replace(/[^a-z0-9฀-๿]/g,'');
const guess=(hdr,kind)=>{const m={},used={};for(const pass of [0,1,2])for(const f of KIND[kind]){if(m[f]!=null||!RX[f][pass])continue;const i=hdr.findIndex((h,i)=>!used[i]&&RX[f][pass].test(hk(h)));if(i>=0){m[f]=i;used[i]=1}}return m};
const findHeader=(g,kind)=>{let best={i:-1,n:0,m:{}};g.slice(0,40).forEach((r,i)=>{const m=guess(r,kind),n=Object.keys(m).length;if(n>best.n&&r.filter(x=>s(x)).length>1)best={i,n,m}});return best.n>1?best:{i:-1,n:0,m:{}}};
const TOTAL=/^(รวม|ยอดรวม|จำนวนเงินรวม|total|grandtotal|sumtotal)/;
// แปลงตาราง -> รายการ, พร้อมแถวที่ข้ามและยอดรวมในเอกสาร
const extract=(g,hi,m)=>{const rows=[],skip=[];let total=null;g.forEach((r,i)=>{if(i<=hi)return;const t=r.map(s);if(!t.some(Boolean))return;const c=f=>m[f]==null?'':t[m[f]]||'';
 const ln=r.ln||i+1,first=t.find(Boolean);
 if(t.some(x=>TOTAL.test(hk(x)))&&!c('acct')){const a=num(c('amount'))??t.map(num).filter(x=>x!=null).pop();if(a!=null)total=a;else skip.push({ln,t:t.filter(Boolean).join('  ')});return}
 const o={ln,id:c('id'),name:[c('name'),c('last')].filter(Boolean).join(' '),acct:c('acct'),bank:bank(c('bank')),dept:c('dept'),pos:c('pos'),salary:num(c('salary')),amount:num(c('amount')),status:resigned(c('status'))?'ลาออก':'ทำงานอยู่'};
 if(!o.acct&&!(o.name&&(o.id||o.amount!=null||m.acct!=null))&&!(o.id&&o.amount!=null)){skip.push({ln,t:t.filter(Boolean).join('  ')});return}
 rows.push(o)});return{rows,skip,total}};

// PDF: บรรทัดข้อความ -> ตารางแบบเดียวกับ Excel
const pdfGrid=(lines,ids)=>{const cand=[],skip=[];let total=null,maxA=1;
 for(const L of lines){let t=s(L.t);const raw=t;if(!t)continue;
  if(TOTAL.test(hk(t))||/(ยอดรวม|รวมทั้งสิ้น|grand total)/i.test(t)){const a=(t.match(/\d[\d,]*\.\d{2}(?!\d)/g)||[]).pop();if(a){total=num(a);continue}}
  const am=[];t=t.replace(/(^|\s)(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+\.\d{2})(?=\s|$|฿|บาท)/g,(_,p,a)=>{am.push(a);return p+' '});
  const ac=[];t=t.replace(/(^|\s)(\d{3} \d \d{5} \d|[\dxX*][\dxX*\-]{8,18}[\dxX*])(?=\s|$)/g,(_,p,a)=>{const n=a.replace(/[- ]/g,'');if(n.length<10||n.length>15||!/\d{2}/.test(n))return _;ac.push(a);return p+' '});
  const rank=a=>{const n=a.replace(/[- ]/g,'').length;return[10,12,11,15,14,13].indexOf(n)};ac.sort((a,b)=>rank(a)-rank(b));
  let id='';const tk=t.split(' ').filter(Boolean),ok=x=>/^[A-Za-z]{0,5}-?\d{1,9}$/.test(x);
  const seq=(x,i)=>i===0&&/^[1-9]\d{0,3}$/.test(x)&&(x.length<4||tk.slice(1).some(ok));let k=tk.findIndex((x,i)=>ok(x)&&!seq(x,i)&&ids.has(idKey(x)));
  if(k<0)k=tk.findIndex((x,i)=>ok(x)&&!seq(x,i)&&(/[A-Za-z]/.test(x)||x.length>3));if(k>=0)id=tk.splice(k,1)[0];
  const rest=tk.filter(x=>!/^[\d.,\-/():]+$/.test(x));let bk='';const nm=rest.filter(x=>{const b=bank(x.replace(/^(ธนาคาร|ธ\.)(?=[ก-ฮ]{3})/,''));if(BANKS.some(y=>y.n===b)&&!bk){bk=b;return false}return!/^(ธนาคาร|bank|THB|บาท)$/i.test(x)}).join(' ');
  cand.push({ln:L.ln,raw,am,ac:ac[0]||'',id,bk,nm,known:ids.has(idKey(id))&&!!id})}
 const need=cand.some(c=>c.ac&&c.am.length),g=[];
 for(const c of cand){if((c.ac&&(c.am.length||!need))||(c.known&&c.am.length)){maxA=Math.max(maxA,c.am.length);g.push(c)}else if(c.am.length||c.ac)skip.push({ln:c.ln,t:c.raw})}
 const out=[['รหัสพนักงาน','ชื่อ','ธนาคาร','เลขที่บัญชี',...Array.from({length:maxA},(_,i)=>maxA>1?`ยอดเงินช่องที่ ${i+1}`:'ยอดเงิน')]];
 for(const c of g){const r=[c.id,c.nm,c.bk,c.ac,...Array(maxA-c.am.length).fill(''),...c.am];r.ln=c.ln;out.push(r)}
 return{grid:out,map:{id:0,name:1,bank:2,acct:3,amount:3+maxA},skip,total}};

const acctCmp=(b,d)=>{const x=s(b).replace(/[^\dxX*]/g,''),y=digits(d);if(!x)return'none';if(!y)return'nodb';if(/[xX*]/.test(x))return x.length===y.length&&[...x].every((c,i)=>/\D/.test(c)||c===y[i])?'mask':'diff';if(x===y)return'ok';return x.length<y.length&&y===x.padStart(y.length,'0')?'zero':'diff'};
const LV={notfound:'err',acct:'err',noacct:'err',nodb:'err',bank:'err',resigned:'err',dup:'err',dupacct:'err',noamt:'err',zero:'warn',mask:'warn',name:'warn',idm:'warn',amt:'warn'};
const check=(db,ba,{tol=null,hasAmt=true}={})=>{
 const push=(m,k,v)=>k&&(m.get(k)||m.set(k,[]).get(k)).push(v),I=new Map,N=new Map,S=new Map,A=new Map;
 for(const e of db){push(I,idKey(e.id),e);push(N,nameKey(e.name),e);push(S,skel(e.name),e);push(A,digits(e.acct),e)}
 const out=ba.map(b=>{const is=[],add=(k,t)=>is.push({k,t,lv:LV[k]});
  const pick=l=>l&&(l.find(e=>['ok','zero','mask'].includes(acctCmp(b.acct,e.acct)))||l[0]);
  let e=b.id&&pick(I.get(idKey(b.id))),by='id';
  if(!e&&b.name){e=pick(N.get(nameKey(b.name)))||pick(S.get(skel(b.name)));by='name'}
  if(!e&&digits(b.acct).length>8&&!/[xX*]/.test(b.acct)){e=pick(A.get(digits(b.acct)));by='acct'}
  if(!e){let best=null,bs=.75;if(b.name)for(const d of db){const q=sim(skel(b.name),skel(d.name));if(q>bs){bs=q;best=d}}
   add('notfound','ไม่พบพนักงานในฐานข้อมูล'+(best?` (ชื่อใกล้เคียง: ${best.id} ${best.name})`:''))}
  else{
   if(b.id&&by!=='id')add('idm',`รหัส ${b.id} ไม่มีในฐานข้อมูล แต่${by==='name'?'ชื่อ':'เลขบัญชี'}ตรงกับ ${e.id}`);
   if(b.name&&by!=='name'&&nameKey(b.name)!==nameKey(e.name)&&skel(b.name)!==skel(e.name))add('name',`ชื่อไม่ตรง ในฐานข้อมูลคือ ${e.name}`);
   const c=acctCmp(b.acct,e.acct);
   if(c==='none')add('noacct','ไม่มีเลขที่บัญชีในไฟล์ Batch');else if(c==='nodb')add('nodb','ฐานข้อมูลยังไม่มีเลขที่บัญชีของคนนี้');
   else if(c==='diff'){const o=(A.get(digits(b.acct))||[]).find(x=>x!==e);add('acct','เลขที่บัญชีไม่ตรง'+(o?` เลขนี้เป็นของ ${o.id} ${o.name}`:''))}
   else if(c==='zero')add('zero','เลขบัญชีขาด 0 นำหน้า');else if(c==='mask')add('mask','ไฟล์ปิดเลขบัญชีบางหลัก ตรงเฉพาะหลักที่เห็น');
   if(b.bank&&e.bank&&bank(b.bank)!==bank(e.bank))add('bank',`ธนาคารไม่ตรง ในฐานข้อมูลคือ ${e.bank}`);
   if(e.status==='ลาออก')add('resigned','สถานะในฐานข้อมูลคือลาออก');
   if(tol!=null&&e.salary>0&&b.amount>0&&Math.abs(b.amount-e.salary)/e.salary*100>tol)add('amt',`ยอดต่างจากเงินเดือน ${b.amount>e.salary?'+':'−'}${Math.round(Math.abs(b.amount-e.salary)/e.salary*100)}%`)}
  if(hasAmt&&!(b.amount>0))add('noamt','ไม่มียอดเงิน หรือยอดไม่ถูกต้อง');
  return{b,e:e||null,is}});
 const E=new Map,C=new Map;out.forEach(r=>{push(E,r.e,r);if(!/[xX*]/.test(r.b.acct))push(C,digits(r.b.acct).replace(/^0+/,''),r)});
 for(const l of E.values())if(l.length>1)for(const r of l)r.is.push({k:'dup',lv:'err',t:`พนักงานซ้ำ ${l.length} รายการ (${typeof r.b.ln==='number'?'แถว ':''}${l.map(x=>x.b.ln).join(', ')})`});
 for(const l of C.values())if(l.length>1&&new Set(l.map(x=>x.e)).size>1)for(const r of l)r.is.push({k:'dupacct',lv:'err',t:`เลขบัญชีซ้ำกับ${typeof r.b.ln==='number'?'แถว ':' '}${l.filter(x=>x!==r).map(x=>x.b.ln).join(', ')}`});
 for(const r of out)r.lv=r.is.some(i=>i.lv==='err')?'err':r.is.length?'warn':'ok';
 return{rows:out,missing:db.filter(e=>e.status!=='ลาออก'&&!E.has(e))}};
const quality=db=>{const g=(f)=>{const m=new Map;for(const e of db){const k=f(e);if(k)(m.get(k)||m.set(k,[]).get(k)).push(e)}return[...m.values()].filter(l=>l.length>1)};
 return{noacct:db.filter(e=>e.status!=='ลาออก'&&!digits(e.acct)),odd:db.filter(e=>{const n=digits(e.acct).length;return n&&(n<10||n>15)}),dupAcct:g(e=>digits(e.acct)),dupId:g(e=>idKey(e.id))}};
return{s,digits,num,bank,idKey,nameKey,resigned,F,KIND,guess,findHeader,extract,pdfGrid,check,quality,acctCmp}})();
if(typeof module!=='undefined')module.exports=Core;

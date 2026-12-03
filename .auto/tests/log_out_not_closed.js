// แก้ไข → สมุด: an out leg never lands on an old record that sailed -CAP- or whose card is closed — it opens a new record
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await setup(p);const ops=[];
const old=[{col:'calls',id:'old1',doc:{date:'2026-11-20',vessel:'SC EMERALD',job:'SGZ400/70',eta:'20-11-0700',atd:'',pilotIn:'12',pilotOut:'-CAP-',capOut:'21-11-1500',status:'ปิดการเงิน',agent:'PTTED',shifts:[]}},
           {col:'calls',id:'old2',doc:{date:'2026-11-22',vessel:'SC PAILIN',job:'SGZ401/70',eta:'22-11-0700',atd:'',pilotIn:'12',pilotOut:'',status:'ปิดการเงิน',agent:'PTTED',shifts:[]}},
           {col:'calls',id:'open1',doc:{date:'2026-11-30',vessel:'TC GALAXY',eta:'30-11-0700',atd:'',pilotIn:'12',agent:'PTTED',shifts:[]}}];
await p.route('https://mock.test/**',async r=>{const u=new URL(r.request().url());
 if(u.searchParams.get('action')==='load')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,docs:old,seq:1,now:Date.now()})});
 if(r.request().method()==='POST'){try{const j=JSON.parse(r.request().postData());if(j.ops){ops.push(...j.ops);return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,seq:2,now:Date.now()})})}}catch(e){}}
 return r.fallback()});
await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(2000);
await p.evaluate(async()=>{const X='2026-12-02';const o=(ship)=>({side:'R',ship,X,no:'',loa:'193',drf:'4.0',t:'2-1900',berth:'PTT-B',pilot:'218',agent:'PTTED'});
 await writeLog([o('SC EMERALD'),o('SC PAILIN'),o('TC GALAXY')])});
const w=id=>ops.find(o=>o.id===id);const byShip=n=>ops.filter(o=>o.doc&&o.doc.vessel===n);
console.log(ops.map(o=>o.id+' '+(o.doc&&o.doc.vessel)+' atd='+(o.doc&&o.doc.atd)).join('\n'));
if(w('old1')||w('old2'))throw Error('out leg written into an old closed card');
if(byShip('SC EMERALD').length!==1||byShip('SC EMERALD')[0].doc.atd!=='02-12-1900')throw Error('no new record for SC EMERALD');
if(!w('open1')||w('open1').doc.atd!=='02-12-1900')throw Error('a real open inbound record must still get its ATD');
if(errs.length)throw Error(errs.join('|'));console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

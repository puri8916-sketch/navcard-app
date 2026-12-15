// แก้ไข → สมุด: an out / shift leg with no open record goes on the ship's card that already got an ATD within a day,
// when that card is not closed (no ปิดการเงิน / ลำดับการปิด) and did not sail -CAP- (owner 15 Dec 2026: เรือเพิ่ม made new cards)
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,x)=>{if(!ok){bad++;console.log(w,'FAIL',n,JSON.stringify(x))}else console.log(w,'ok',n)};
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await setup(p);let docs=[];const ops=[];
 await p.route('https://mock.test/**',async r=>{const u=new URL(r.request().url());if(u.searchParams.get('action')==='load')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,docs,seq:1,now:Date.now()})});
  if(r.request().method()==='POST'){try{const j=JSON.parse(r.request().postData());if(j.ops){ops.push(...j.ops);return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,seq:2,now:Date.now()})})}}catch(e){}}return r.fallback()});
 await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(1500);
 const X='2026-12-13', d=(c)=>({col:'calls',id:c.id,doc:c});
 const base={date:X,agent:'BFF',agentOut:'BFF',shifts:[],status:'',closeNo:''};
 const run=async(cards,list)=>{docs=cards.map(d);ops.length=0;await p.evaluate(()=>{try{localStorage.removeItem('navsync_v1')}catch(e){}});
   await p.evaluate(l=>writeLog(l),list);return ops.map(o=>({id:o.id,atd:o.doc.atd,shifts:(o.doc.shifts||[]).map(s=>s.order+' '+s.fromBerth+'>'+s.berth),eta:o.doc.eta}));};
 const out={side:'R',ship:'SK ARCTIK',X,no:'พ',loa:'213',drf:'',t:'2200',berth:'PSB-1',pilot:'218',agent:'BFF'};
 const sh={...out,t:'1700',berth:'PSB-1<>PTT-A'};
 // 1. card sailed 2030 (re-timed to 2200): same card, ATD → 2200
 let r=await run([{...base,id:'cA',vessel:'SK ARCTIK',eta:'11-12-1200',atd:'13-12-2030',shifts:[{order:'13-12-1700',fromBerth:'PSB-2',berth:'PTT-A'}]}],[out]);
 ck(w,'out → same card',r.length===1&&r[0].id==='cA'&&r[0].atd==='13-12-2200',r);
 // 2. shift already on the card (same time) → nothing new
 r=await run([{...base,id:'cA',vessel:'SK ARCTIK',eta:'11-12-1200',atd:'13-12-2030',shifts:[{order:'13-12-1700',fromBerth:'PSB-2',berth:'PTT-A'}]}],[sh]);
 ck(w,'same shift → no new card',r.length===0,r);
 // 3. a new shift time on that card → added to it
 r=await run([{...base,id:'cA',vessel:'SK ARCTIK',eta:'11-12-1200',atd:'13-12-2030'}],[{...sh,t:'1800'}]);
 ck(w,'new shift → same card',r.length===1&&r[0].id==='cA'&&r[0].shifts.includes('13-12-1800 PSB-1>PTT-A'),r);
 // 4. card closed (ปิดการเงิน) → new card
 r=await run([{...base,id:'cA',vessel:'SK ARCTIK',eta:'11-12-1200',atd:'13-12-2030',status:'ปิดการเงิน'}],[out]);
 ck(w,'closed card → new',r.length===1&&r[0].id!=='cA',r);
 // 5. card has ลำดับการปิด → new card
 r=await run([{...base,id:'cA',vessel:'SK ARCTIK',eta:'11-12-1200',atd:'13-12-2030',closeNo:'14/2'}],[out]);
 ck(w,'numbered card → new',r.length===1&&r[0].id!=='cA',r);
 // 6. sailed -CAP- → new card (SC EMERALD rule)
 r=await run([{...base,id:'cA',vessel:'SK ARCTIK',eta:'11-12-1200',atd:'',pilotOut:'-CAP-',capOut:'13-12-1900'}],[out]);
 ck(w,'CAP card → new',r.length===1&&r[0].id!=='cA',r);
 // 7. ATD days ago (another visit) → new card
 r=await run([{...base,id:'cA',vessel:'SK ARCTIK',eta:'09-12-1200',atd:'10-12-0800'}],[out]);
 ck(w,'old visit → new',r.length===1&&r[0].id!=='cA',r);
 // 8. an open card still wins over a sailed one
 r=await run([{...base,id:'cA',vessel:'SK ARCTIK',eta:'11-12-1200',atd:'13-12-2030'},{...base,id:'cB',vessel:'SK ARCTIK',eta:'13-12-2100',atd:''}],[out]);
 ck(w,'open card first',r.length===1&&r[0].id==='cB'&&r[0].atd==='13-12-2200',r);
 ck(w,'no page errors',!errs.length,errs);await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

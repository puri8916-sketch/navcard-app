// แก้ไข → สมุด: an arrival re-timed within 12 h fixes the open card (no 2nd card); the save box says what บันทึก will do per ship (owner 15 Dec 2026)
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,x)=>{if(!ok){bad++;console.log(w,'FAIL',n,JSON.stringify(x))}else console.log(w,'ok',n)};
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await setup(p);let docs=[];const ops=[];
 await p.route('https://mock.test/**',async r=>{const u=new URL(r.request().url());if(u.searchParams.get('action')==='load')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,docs,seq:1,now:Date.now()})});
  if(r.request().method()==='POST'){try{const j=JSON.parse(r.request().postData());if(j.ops){ops.push(...j.ops);return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,seq:2,now:Date.now()})})}}catch(e){}}return r.fallback()});
 await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(1500);
 const X='2026-12-13', base={date:X,agent:'PTTED',agentOut:'PTTED',shifts:[],status:'',closeNo:'',atd:''};
 const run=async(cards,list)=>{docs=cards.map(c=>({col:'calls',id:c.id,doc:c}));ops.length=0;await p.evaluate(()=>{try{localStorage.removeItem('navsync_v1')}catch(e){}});
   await p.evaluate(l=>writeLog(l),list);return ops.map(o=>({id:o.id,eta:o.doc.eta,atd:o.doc.atd,berth:o.doc.berth}));};
 const inn={side:'L',ship:'TC JUPITER',X,no:'5',loa:'213',drf:'4.3',t:'2300',pob:'2300',berth:'PSB-4',pilot:'189',agent:'PTTED'};
 let r=await run([{...base,id:'cA',vessel:'TC JUPITER',eta:'13-12-2200',berth:'PSB-4'}],[inn]);
 ck(w,'arrival re-timed → same card',r.length===1&&r[0].id==='cA'&&r[0].eta==='13-12-2300',r);
 r=await run([{...base,id:'cA',vessel:'TC JUPITER',eta:'12-12-0800',berth:'PSB-4'}],[inn]);
 ck(w,'arrival 15 h apart → new card',r.length===1&&r[0].id!=='cA',r);
 r=await run([{...base,id:'cA',vessel:'TC JUPITER',eta:'13-12-2200',atd:'13-12-2330'}],[inn]);
 ck(w,'card already sailed → new card',r.length===1&&r[0].id!=='cA',r);
 r=await run([{...base,id:'cA',vessel:'TC JUPITER',eta:'13-12-2300'}],[inn]);
 ck(w,'same arrival → nothing',r.length===0,r);
 // the save box
 docs=[{...base,id:'cA',vessel:'TC JUPITER',eta:'13-12-2200'},{...base,id:'cB',vessel:'SK ARCTIK',eta:'11-12-1200',atd:'13-12-2030'},{...base,id:'cC',vessel:'BAHTERA MULIA',eta:'13-12-1000'}].map(c=>({col:'calls',id:c.id,doc:c}));
 await p.evaluate(()=>{try{localStorage.removeItem('navsync_v1')}catch(e){}});
 await p.evaluate(X=>askLog([
   {side:'L',ship:'TC JUPITER',X,t:'2300',pob:'2300',berth:'PSB-4',pilot:'189',agent:'PTTED',drf:'4.5'},
   {side:'R',ship:'SK ARCTIK',X,t:'2200',berth:'PSB-1',pilot:'218',agent:'BFF',drf:'4.5'},
   {side:'R',ship:'BAHTERA MULIA',X,t:'1500',berth:'PTT-A<>PSB-4',pilot:'234',agent:'PTTED',drf:'4.5'},
   {side:'L',ship:'NEW SHIP',X,t:'1800',pob:'1800',berth:'PSB-2',pilot:'178',agent:'BFF',drf:'4.5'},
   {side:'R',ship:'NEW SHIP',X,t:'2330',berth:'PSB-2',pilot:'178',agent:'BFF',drf:'4.5'}]),X);
 await p.waitForTimeout(800);
 const t=await p.locator('.lg-box .lg-row').evaluateAll(rs=>rs.map(r=>r.querySelector('b').textContent+' | '+(r.querySelector('.lg-plan')||{}).textContent));
 console.log(t.join('\n'));
 const has=(n,s)=>t.some(x=>x.startsWith(n)&&x.includes(s));
 ck(w,'box: arrival fix',has('TC JUPITER','แก้เวลาเข้าในการ์ดเดิม (เข้า 13-12-2200 → 13-12-2300)'),t);
 ck(w,'box: out fix',has('SK ARCTIK','แก้เวลาออกในการ์ดเดิม (ออก 13-12-2030 → 13-12-2200)'),t);
 ck(w,'box: shift open card',has('BAHTERA MULIA','ลงการ์ด เข้า 13-12-1000'),t);
 ck(w,'box: new + its out',has('NEW SHIP','สร้างการ์ดใหม่')&&has('NEW SHIP','ลงการ์ดใหม่ของขาเข้าข้างบน'),t);
 if(w===390) await p.screenshot({path:process.argv[2]||'/dev/null'}).catch(()=>{});
 await p.click('.lg-box [data-a="ok"]');await p.waitForTimeout(800);
 const ids=ops.map(o=>o.id+':'+o.doc.vessel);console.log(ids);
 ck(w,'saved: no duplicate cards',ops.filter(o=>o.doc.vessel==='TC JUPITER').length===1&&ops.find(o=>o.doc.vessel==='TC JUPITER').id==='cA'&&ops.filter(o=>o.doc.vessel==='NEW SHIP').length===1,ids);
 ck(w,'no page errors',!errs.length,errs);await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

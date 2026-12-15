// สมุด › ⚠ การ์ดซ้ำ: finds duplicate open cards of one ship (overlapping / never sailed then came in again / sailed twice), merge / delete / ไม่ซ้ำ (owner 15 Dec 2026)
const {chromium}=require('playwright');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,x)=>{if(!ok){bad++;console.log(w,'FAIL',n,JSON.stringify(x))}else console.log(w,'ok',n)};
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript({path:R+'sync_client.js'});await p.goto('file://'+R+'pilot_log.html');await p.waitForTimeout(800);
 await p.evaluate(()=>{const C=(id,d)=>SyncStore.put('calls',id,{date:'2026-12-13',agent:'PTTED',shifts:[],status:'',closeNo:'',atd:'',eta:'',...d});
  C('j1',{vessel:'TC JUPITER',eta:'13-12-2200',berth:'PSB-4',pilotIn:'189',draughtIn:'4.3'});
  C('j2',{vessel:'TC JUPITER',eta:'13-12-2300',berth:'PSB-4',pilotIn:'178',atd:'14-12-0445',pilotOut:'234'});
  C('s1',{vessel:'SK ARCTIK',date:'2026-12-11',eta:'11-12-1200',atd:'13-12-2030',shifts:[{order:'13-12-1700',fromBerth:'PSB-2',berth:'PTT-A'}]});
  C('s2',{vessel:'SK ARCTIK',atd:'13-12-2200',shifts:[{order:'13-12-1700',fromBerth:'PSB-1',berth:'PTT-A'}]});
  C('m1',{vessel:'BAHTERA MULIA',eta:'13-12-1000',atd:'13-12-2100'});
  C('m2',{vessel:'BAHTERA MULIA',atd:'13-12-2200'});
  C('v1',{vessel:'BAHTERA TIARA',eta:'13-12-0700',atd:'13-12-0900'});          // two real visits the same day
  C('v2',{vessel:'BAHTERA TIARA',eta:'13-12-1500',atd:'13-12-2000'});
  C('i1',{vessel:'ENA CRYSTAL',eta:'13-12-0800',atd:'13-12-1800',invOut:true}); // แยกใบแจ้งหนี้
  C('i2',{vessel:'ENA CRYSTAL',eta:'13-12-0800',atd:'13-12-1800',invIn:true,agent:'BFF'});
  C('c1',{vessel:'ORNELLA',eta:'13-12-0730',atd:'13-12-2300',status:'ปิดการเงิน'});   // closed
  C('c2',{vessel:'ORNELLA',atd:'13-12-1900'}); });
 await p.waitForTimeout(600);
 const n=await p.evaluate(()=>dupGroups().map(g=>g.map(c=>c.id).join('+')));console.log(w,n);
 ck(w,'groups',JSON.stringify(n.slice().sort())===JSON.stringify(['j1+j2','m1+m2','s1+s2']),n);
 ck(w,'button shown',await p.locator('#dupBtn').isVisible()&&(await p.locator('#dupN').textContent())==='3');
 await p.click('#dupBtn');await p.waitForTimeout(300);
 if(w===390)await p.screenshot({path:process.argv[2]||'/dev/null'}).catch(()=>{});
 ck(w,'box',await p.locator('.dup-g').count()===3);
 await p.click('[data-keep$="|j1"]');await p.waitForTimeout(500);
 const j=await p.evaluate(()=>({all:Object.keys(SyncStore.all('calls')),j1:SyncStore.all('calls').j1}));
 ck(w,'merge keeps j1 + ATD from j2, j2 gone',!j.all.includes('j2')&&j.j1.atd==='14-12-0445'&&j.j1.eta==='13-12-2200'&&j.j1.pilotOut==='234',j.j1);
 ck(w,'editor opened',await p.locator('#fShip').isVisible()&&(await p.inputValue('#fShip'))==='TC JUPITER');
 await p.keyboard.press('Escape');await p.evaluate(()=>{try{closeEditor()}catch(e){}});
 await p.evaluate(()=>dupShow());await p.waitForTimeout(200);
 p.once('dialog',d=>d.accept());await p.click('[data-del$="|s2"]');await p.waitForTimeout(500);
 ck(w,'delete s2',!(await p.evaluate(()=>'s2' in SyncStore.all('calls'))));
 const gi=await p.locator('.dup-g').count();ck(w,'one group left',gi===1,gi);
 await p.click('[data-ign]');await p.waitForTimeout(300);
 ck(w,'ไม่ซ้ำ hides it',await p.locator('#dupBtn').isHidden());
 ck(w,'no page errors',!errs.length,errs);await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

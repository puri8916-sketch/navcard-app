// จัดตาราง: ETA and POB of an inbound ship move together — typing either changes the other; a new ship with only POB gets ETA = POB (owner 17 Dec 2026)
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,x)=>{if(!ok){bad++;console.log(w,'FAIL',n,JSON.stringify(x))}else console.log(w,'ok',n)};
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await setup(p);await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(1500);
 await p.click('#tab-work');await p.waitForTimeout(600);
 const mv=id=>p.evaluate(id=>{const m=S.mv.find(x=>x.id===id);return m&&{t:m.datetime,pob:m.pob}},id);
 const D=await p.evaluate(()=>S.D);
 const set=async(k,v)=>{const i=p.locator(`#grid input[data-k="${k}"]`);await i.click();await i.fill(v);await i.press('Tab');await p.waitForTimeout(250);};
 await set('a1:pob','1930');let m=await mv('a1');
 ck(w,'POB → ETA follows',m.t===D+' 19:30'&&m.pob===D+' 19:30',m);
 await set('a1:t','2000');m=await mv('a1');
 ck(w,'ETA → POB follows',m.t===D+' 20:00'&&m.pob===D+' 20:00',m);
 // new inbound ship, only POB typed
 const sh=p.locator('#grid input[data-k="newL:ship"]');await sh.click();await sh.fill('SEA GAMMA');
 const pb=p.locator('#grid input[data-k="newL:pob"]');await pb.click();await pb.fill('2130');await pb.press('Enter');await p.waitForTimeout(400);
 const n=await p.evaluate(()=>S.mv.filter(x=>x.ship==='SEA GAMMA'&&x.type==='IN').map(x=>({t:x.datetime,pob:x.pob})));
 ck(w,'new ship: only POB → ETA = POB',n.some(x=>x.t===D+' 21:30'&&x.pob===D+' 21:30'),n);
 ck(w,'no page errors',!errs.length,errs);await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

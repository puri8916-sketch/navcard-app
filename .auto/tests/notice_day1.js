// แจ้งเรือขาดย้ายท่า: วัน-เวลา accepts a 1-digit day (2-1630), 21630 → 2-1630 on leaving
const {chromium}=require('playwright'); const {setup}=require('./mock');
(async()=>{ const b=await chromium.launch(); let bad=0;
 for(const w of [1280,390]){ const p=await b.newPage({viewport:{width:w,height:800}});
  await p.addInitScript(()=>{window.__ONLY__='notice'}); await setup(p);
  await p.goto('file://'+process.cwd()+'/schedule.html'); await p.waitForTimeout(800);
  const n=p.locator('#ntList .nt-card').first().locator('[data-k="n"]'); await n.fill('2'); await n.press('Enter'); await p.waitForTimeout(300);
  const dt=p.locator('#ntList .nt-dt');
  const cases=[['2-1630','2-1630'],['21630','2-1630'],['301630','30-1630'],['2.0800','2-0800'],['02-1630','02-1630']];
  for(const [typed,want] of cases){ const f=dt.nth(0); await f.fill(''); await f.pressSequentially(typed); await f.press('Tab'); await p.waitForTimeout(100);
    const v=await f.inputValue(); const ok=v===want; if(!ok) bad++; console.log(w,typed,'→',v,ok?'OK':'FAIL want '+want); }
  const txt=await p.evaluate(()=>{ const f=document.querySelectorAll('#ntList .nt-dt')[1]; return !!f; });
  await p.close(); }
 await b.close(); console.log(bad?'FAILED':'ALL OK'); process.exit(bad?1:0); })();

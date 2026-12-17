// แจ้งเรือขาดย้ายท่า: the day typed on leg 1 goes on to legs 2..n ("2-" waiting for the time) until a leg is typed by hand (owner 17 Dec 2026)
const {chromium}=require('playwright');const {setup}=require('./mock');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,x)=>{if(!ok){bad++;console.log(w,'FAIL',n,JSON.stringify(x))}else console.log(w,'ok',n)};
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__ONLY__='notice';try{localStorage.removeItem('sched_notice')}catch(e){}});await setup(p);
 await p.goto('file://'+process.cwd()+'/schedule.html');await p.waitForTimeout(800);
 const c=p.locator('#ntList .nt-card').first();await c.locator('.nt-ship').fill('TAN CANG 89');
 const n=c.locator('[data-k="n"]');await n.fill('3');await n.press('Enter');await p.waitForTimeout(300);
 const dt=p.locator('#ntList .nt-dt'), vals=async()=>dt.evaluateAll(a=>a.map(x=>x.value));
 await dt.nth(0).pressSequentially('7-1200');await p.waitForTimeout(100);
 let v=await vals();ck(w,'legs 2,3 get the day',JSON.stringify(v)===JSON.stringify(['7-1200','7-','7-']),v);
 let t=await p.locator('#ntText').innerText();ck(w,'text: no half time',!/ย้าย 7-\n|ย้าย 7-$/m.test(t),t);
 await dt.nth(1).focus();await p.waitForTimeout(50);await p.keyboard.type('1800');await p.waitForTimeout(100);
 v=await vals();ck(w,'leg 2 typed after the day',v[1]==='7-1800'&&v[2]==='7-',v);
 await dt.nth(0).fill('');await dt.nth(0).pressSequentially('8-0900');await p.waitForTimeout(100);
 v=await vals();ck(w,'typed leg kept, the rest follow',v[1]==='7-1800'&&v[2]==='7-',v);
 await dt.nth(1).fill('');await dt.nth(1).pressSequentially('9-1000');await p.waitForTimeout(100);
 v=await vals();ck(w,'leg 2 day → leg 3',v[2]==='9-',v);
 await n.fill('4');await n.press('Enter');await p.waitForTimeout(300);
 v=await vals();ck(w,'added leg gets the day too',v.length===4&&v[3]==='9-',v);
 t=await p.locator('#ntText').innerText();ck(w,'text',/ย้าย 8-0900/.test(t)&&/ย้าย 9-1000/.test(t),t);
 ck(w,'no page errors',!errs.length,errs);await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

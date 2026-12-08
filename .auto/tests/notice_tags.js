// แจ้งเรือขาดย้ายท่า: the LINE text ends with the two tags (none when there is no ship)
const {chromium}=require('playwright');const {setup}=require('./mock');
(async()=>{const b=await chromium.launch();let bad=0;
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:800}});await p.addInitScript(()=>{window.__ONLY__='notice'});await setup(p);
 await p.goto('file://'+process.cwd()+'/schedule.html');await p.waitForTimeout(800);
 const empty=await p.locator('#ntText').innerText();
 const c=p.locator('#ntList .nt-card').first();await c.locator('.nt-ship').fill('TAN CANG 89');await c.locator('[data-k="ref"]').fill('RICM69120001289');
 const n=c.locator('[data-k="n"]');await n.fill('1');await n.press('Enter');await p.waitForTimeout(300);
 const dt=p.locator('#ntList .nt-dt').first();await dt.pressSequentially('7-1200');await dt.press('Tab');
 const t=await p.locator('#ntText').innerText();console.log(w,JSON.stringify(t));
 if(!t.trim().endsWith('@Gift Chananchida 🎁 @พี่หนึ่ง(BFF,PTT)')||!t.startsWith('TAN CANG 89 / RICM69120001289 ขาดย้าย 1 ขา')){bad++;console.log('FAIL text')}
 if(empty.includes('@Gift')){bad++;console.log('FAIL empty has tags')}
 await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

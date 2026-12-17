// แจ้งเรือขาดย้ายท่า › ✎ แก้ไขแท็ก: add / change / delete / move tags, saved in the sheet (prefs/noticeTags) + this browser (owner 17 Dec 2026)
const {chromium}=require('playwright');const {setup}=require('./mock');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,x)=>{if(!ok){bad++;console.log(w,'FAIL',n,JSON.stringify(x))}else console.log(w,'ok',n)};
for(const w of [1280,390]){const ctx=await b.newContext({viewport:{width:w,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__ONLY__='notice'});await setup(p);const ops=[];let sheet=null;
 await p.route('https://mock.test/**',async r=>{const u=new URL(r.request().url());if(u.searchParams.get('action')==='load')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,docs:sheet?[sheet]:[],seq:1,now:Date.now()})});
  if(r.request().method()==='POST'){try{const j=JSON.parse(r.request().postData());if(j.ops){ops.push(...j.ops);return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,seq:2,now:Date.now()})})}}catch(e){}}return r.fallback()});
 await p.goto('file://'+process.cwd()+'/schedule.html');await p.waitForTimeout(900);
 const c=p.locator('#ntList .nt-card').first();await c.locator('.nt-ship').fill('TAN CANG 89');await c.locator('.nt-ship').press('Tab');await p.waitForTimeout(200);
 let t=await p.locator('#ntText').innerText();ck(w,'default tags',t.trim().endsWith('@Gift Chananchida 🎁 @พี่หนึ่ง(BFF,PTT)'),t);
 await p.click('#ntTagEdit');await p.waitForTimeout(200);
 ck(w,'editor lists 2',await p.locator('.tag-row').count()===2);
 await p.locator('.tag-row').nth(0).locator('[data-a="del"]').click();
 await p.click('.lg-box [data-a="add"]');await p.keyboard.type('พี่ปลา การเงิน');
 await p.locator('.tag-row').nth(1).locator('[data-a="up"]').click();
 if(w===390)await p.screenshot({path:process.argv[2]||'/dev/null'}).catch(()=>{});
 await p.click('.lg-box [data-a="ok"]');await p.waitForTimeout(400);
 t=await p.locator('#ntText').innerText();ck(w,'new tags in text',t.trim().endsWith('@พี่ปลา การเงิน @พี่หนึ่ง(BFF,PTT)')&&!t.includes('Gift'),t);
 ck(w,'chips',(await p.locator('#ntTagList .nt-tag').allTextContents()).join('|')==='@พี่ปลา การเงิน|@พี่หนึ่ง(BFF,PTT)');
 const op=ops.find(o=>o.col==='prefs'&&o.id==='noticeTags');ck(w,'saved to the sheet',op&&op.doc.tags.length===2,op);
 // another device: the sheet's list wins on open
 sheet={col:'prefs',id:'noticeTags',doc:{tags:['@คนใหม่']},updated:Date.now()};
 await p.reload();await p.waitForTimeout(1200);
 ck(w,'sheet list on open',(await p.locator('#ntTagList .nt-tag').allTextContents()).join('|')==='@คนใหม่');
 // all removed → no tag line
 await p.click('#ntTagEdit');await p.locator('.tag-row [data-a="del"]').click();await p.click('.lg-box [data-a="ok"]');await p.waitForTimeout(300);
 t=await p.locator('#ntText').innerText();ck(w,'no tags → no line',!t.includes('@'),t);
 ck(w,'no page errors',!errs.length,errs);await ctx.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

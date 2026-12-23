// แก้ไข → สมุด: the save box needs Drf for every ticked เข้า / ออก — warning, the box stays until filled (owner 15 Dec 2026)
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,x)=>{if(!ok){bad++;console.log(w,'FAIL',n,JSON.stringify(x))}else console.log(w,'ok',n)};
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await setup(p);const ops=[];
 await p.route('https://mock.test/**',async r=>{const u=new URL(r.request().url());if(u.searchParams.get('action')==='load')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,docs:[],seq:1,now:Date.now()})});
  if(r.request().method()==='POST'){try{const j=JSON.parse(r.request().postData());if(j.ops){ops.push(...j.ops);return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,seq:2,now:Date.now()})})}}catch(e){}}return r.fallback()});
 await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(1500);
 const X='2026-12-13';
 await p.evaluate(X=>askLog([
   {side:'L',ship:'AAA ONE',X,t:'1800',pob:'1800',berth:'PSB-2',pilot:'178',agent:'BFF',drf:''},
   {side:'R',ship:'BBB TWO',X,t:'1900',berth:'PSB-1<>PTT-A',pilot:'218',agent:'BFF',drf:''},
   {side:'R',ship:'CCC THREE',X,t:'2000',berth:'PSB-3',pilot:'234',agent:'BFF',drf:'5.1'}]),X);
 await p.waitForTimeout(700);
 await p.click('.lg-box [data-a="ok"]');await p.waitForTimeout(300);
 ck(w,'box stays when Drf missing',await p.locator('.lg-box').count()===1&&ops.length===0);
 const err=await p.locator('.lg-err').textContent();ck(w,'warning names the ship',/AAA ONE/.test(err)&&!/BBB TWO|CCC THREE/.test(err),err);
 ck(w,'missing cell marked',await p.locator('.lg-drf.bad').count()===1);
 if(w===390)await p.screenshot({path:process.argv[2]||'/dev/null'}).catch(()=>{});
 await p.fill('input[data-d="0"]','abc');await p.click('.lg-box [data-a="ok"]');await p.waitForTimeout(300);
 ck(w,'not a number → still stays',await p.locator('.lg-box').count()===1);
 await p.fill('input[data-d="0"]','4.6');await p.press('input[data-d="0"]','Enter');await p.waitForTimeout(800);
 ck(w,'saved after filling',await p.locator('.lg-box').count()===0&&ops.some(o=>o.doc.vessel==='AAA ONE'&&o.doc.draughtIn==='4.6')&&ops.some(o=>o.doc.vessel==='CCC THREE'&&o.doc.draughtOut==='5.1'),ops.map(o=>[o.doc.vessel,o.doc.draughtIn,o.doc.draughtOut]));
 // unticked ship needs no Drf
 ops.length=0;await p.evaluate(X=>askLog([{side:'L',ship:'DDD FOUR',X,t:'1800',pob:'1800',berth:'PSB-2',pilot:'178',agent:'BFF',drf:''}]),X);await p.waitForTimeout(600);
 await p.click('.lg-box input[data-i="0"]');await p.click('.lg-box [data-a="ok"]');await p.waitForTimeout(300);
 ck(w,'untick asks to confirm',await p.locator('.lg-box').count()===1&&/DDD FOUR/.test(await p.locator('.lg-err').textContent()));
 await p.click('.lg-box [data-a="ok"]');await p.waitForTimeout(400);
 ck(w,'unticked → closes without Drf',await p.locator('.lg-box').count()===0&&ops.length===0);
 ck(w,'no page errors',!errs.length,errs);await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

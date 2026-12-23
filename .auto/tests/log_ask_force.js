// แก้ไข → สมุด (owner 23 Dec 2026): the box can't be escaped — Drf missing: red boxes from the start, button "กรอก Drf อีก n ลำ";
// reload / tab hidden+shown brings it back; unticking needs a 2nd press; ships deleted while the box is open come next
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,x)=>{if(!ok){bad++;console.log(w,'FAIL',n,JSON.stringify(x??''))}else console.log(w,'ok',n)};
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await setup(p);const ops=[];
 await p.route('https://mock.test/**',async r=>{const u=new URL(r.request().url());if(u.searchParams.get('action')==='load')return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,docs:[],seq:1,now:Date.now()})});
  if(r.request().method()==='POST'){try{const j=JSON.parse(r.request().postData());if(j.ops){ops.push(...j.ops);return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({ok:true,seq:2,now:Date.now()})})}}catch(e){}}return r.fallback()});
 await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(1500);
 const X='2026-12-22';
 await p.evaluate(X=>{askPut([]);askLog([{side:'L',ship:'AAA ONE',X,t:'1800',pob:'1800',berth:'PSB-2',pilot:'178',agent:'BFF',drf:''},
   {side:'R',ship:'BBB TWO',X,t:'1900',berth:'PSB-1<>PTT-A',pilot:'218',agent:'BFF',drf:''}])},X);await p.waitForTimeout(700);
 ck(w,'button counts missing Drf',(await p.locator('.lg-ok').textContent())==='กรอก Drf อีก 1 ลำ');
 ck(w,'missing box red from the start',await p.locator('.lg-drf.want').count()===1);
 ck(w,'banner shown',await p.locator('.lg-need').isVisible());
 if(w===390)await p.screenshot({path:(process.argv[2]||'/tmp')+'/force390.png'}).catch(()=>{});
 await p.reload();await p.waitForTimeout(2500);
 ck(w,'reload → asked again',(await p.locator('.lg-box .lg-row b').allTextContents()).join()==='AAA ONE,BBB TWO');
 // box removed by any means → tab shown again brings it back, only one box
 await p.evaluate(()=>document.querySelector('.crop-m').remove());
 await p.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('focus'))});await p.waitForTimeout(1200);
 ck(w,'tab back → asked again, once',await p.locator('.lg-box').count()===1);
 // a ship deleted while the box is open waits, then comes next
 await p.evaluate(X=>askLog([{side:'R',ship:'CCC THREE',X,t:'2000',berth:'PSB-3',pilot:'234',agent:'BFF',drf:'5.1'}]),X);await p.waitForTimeout(400);
 ck(w,'still one box',await p.locator('.lg-box').count()===1);
 await p.fill('input[data-d="0"]','4.5');ck(w,'button back to บันทึก',(await p.locator('.lg-ok').textContent())==='บันทึก');
 await p.uncheck('.lg-box input[data-i="1"]');await p.click('.lg-ok');await p.waitForTimeout(300);
 ck(w,'untick → confirm asked',await p.locator('.lg-box').count()===1&&/BBB TWO/.test(await p.locator('.lg-err').textContent())&&ops.length===0);
 await p.click('.lg-ok');await p.waitForTimeout(1500);
 ck(w,'AAA written, BBB not',ops.some(o=>o.doc&&o.doc.vessel==='AAA ONE')&&!ops.some(o=>o.doc&&o.doc.vessel==='BBB TWO'));
 ck(w,'next ship asked after',(await p.locator('.lg-box .lg-row b').allTextContents()).join()==='CCC THREE');
 await p.click('.lg-ok');await p.waitForTimeout(1200);
 ck(w,'all done',await p.locator('.lg-box').count()===0&&await p.evaluate(()=>askGet().length)===0);
 await p.reload();await p.waitForTimeout(2500);ck(w,'not asked after done',await p.locator('.lg-box').count()===0);
 ck(w,'no page errors',!errs.length,errs);await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

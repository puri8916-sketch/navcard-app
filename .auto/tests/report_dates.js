// รายงานSMS: the ตั้งแต่ / ถึง calendars open fully (not clipped by the toolbar box) and a day can be picked
const {chromium}=require('playwright');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript({path:R+'sync_client.js'});await p.goto('file://'+R+'pilot_log.html');await p.waitForTimeout(700);
await p.evaluate(()=>{document.getElementById('wordBtn').hidden=false});await p.click('#rptBtn');await p.click('#wordBtn');await p.waitForTimeout(300);
for(const [k,id] of [[0,'wFrom'],[1,'wTo']]){
  await p.locator('#wordBar .thdbtn').nth(k).click();await p.waitForTimeout(200);
  await p.locator('#wordBar .calpop:not([hidden]) [data-n="-1"]').click();await p.waitForTimeout(150);   // previous month
  const day=p.locator('#wordBar .calpop:not([hidden]) button.d:not(.out)',{hasText:/^1[05]$/}).first();
  const v=await day.getAttribute('data-v');
  // click where it is on screen (no scrolling of the toolbar box) — the user can only press what is visible
  const pt=await day.evaluate(d=>{const r=d.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,ok:document.elementFromPoint(x,y)===d}});
  if(!pt.ok)throw Error(id+': day '+v+' is covered/clipped on screen');await p.mouse.click(pt.x,pt.y);await p.waitForTimeout(200);
  const got=await p.inputValue('#'+id);console.log(w,id,got);if(got!==v)throw Error(id+' not set: '+got+' vs '+v);}
if(!/รายการ/.test(await p.textContent('#wInfo')))throw Error('info not updated');
// month name → month grid → pick ก.ย. of the previous year → day 5
await p.locator('#wordBar .thdbtn').first().click();await p.waitForTimeout(150);
const tapOn=async loc=>{const pt=await loc.evaluate(d=>{const r=d.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return {x,y,ok:document.elementFromPoint(x,y)===d||d.contains(document.elementFromPoint(x,y))}});if(!pt.ok)throw Error('covered');await p.mouse.click(pt.x,pt.y);await p.waitForTimeout(150)};
const pop='#wordBar .calpop:not([hidden])';
await tapOn(p.locator(pop+' .chm'));await tapOn(p.locator(pop+' [data-y="-1"]'));await tapOn(p.locator(pop+' [data-m="9"]'));
const head=await p.textContent(pop+' .chm');console.log(w,'header',head);if(!/กันยายน 2568/.test(head))throw Error('month pick: '+head);
await tapOn(p.locator(pop+' button.d:not(.out)',{hasText:/^5$/}).first());
if(await p.inputValue('#wFrom')!=='2025-09-05')throw Error('wFrom '+await p.inputValue('#wFrom'));
if(errs.length)throw Error(errs.join('|'));await p.close()}
console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

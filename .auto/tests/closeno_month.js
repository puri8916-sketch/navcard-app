// ลำดับการปิด: the month box (always shown) = closing month; a number typed with a month picked keeps that month (cnMon),
// filters by it (no mixing across months), badge shows the month; next-number hint counts only that month; old cards = ATD month
const {chromium}=require('playwright');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript({path:R+'sync_client.js'});await p.goto('file://'+R+'pilot_log.html');await p.waitForTimeout(700);
await p.evaluate(async()=>{const n=Date.now(),put=(id,d)=>SyncStore.put('calls',id,{t:n,updated:n,status:'',...d});
 await put('o1',{date:'2026-11-20',vessel:'NOV OLD',atd:'21-11-0800',closeNo:'18/1',cnAt:n-9e8});            // no cnMon → ATD month (Nov)
 await put('d1',{date:'2026-12-01',vessel:'DEC ONE',atd:'01-12-0900',closeNo:'1/1',cnAt:n});                 // Dec
 await put('x1',{date:'2026-11-30',vessel:'LATE NOV',atd:'01-12-0200'});});                                  // sailed Dec 1, belongs to Nov's round
await p.waitForTimeout(500);
if(await p.isHidden('#cfMon'))throw Error('month box hidden');
// pick พ.ย. then number LATE NOV
await p.evaluate(()=>{cfMonV='2026-11';renderLog()});await p.waitForTimeout(300);
await p.evaluate(()=>{scope='all';setSeg('scopeSeg','all');renderLog()});await p.waitForTimeout(300);
const ph=await p.evaluate(()=>{const i=document.querySelector('input.cnin[data-cid="x1"]');i.focus();return i.placeholder});console.log(w,'hint',ph);if(ph!=='18/2')throw Error('hint should count Nov only: '+ph);
await p.fill('input.cnin[data-cid="x1"]','18/2');await p.press('input.cnin[data-cid="x1"]','Enter');await p.waitForTimeout(600);
const mon=await p.evaluate(()=>allCalls.find(c=>c.id==='x1').cnMon);if(mon!=='2026-11')throw Error('cnMon '+mon);
const list=async m=>{await p.evaluate(m=>{cfMonV=m;closeF='18';document.getElementById('cf').value='18';renderLog()},m);await p.waitForTimeout(300);return (await p.locator('#view-log tbody').innerText())};
const nov=await list('2026-11'),dec=await list('2026-12');
console.log(w,'nov has LATE NOV',nov.includes('LATE NOV'),'dec has',dec.includes('LATE NOV'));
if(!nov.includes('LATE NOV')||!nov.includes('NOV OLD')||dec.includes('LATE NOV'))throw Error('month filter mixed');
await list('2026-11');const sv=await p.locator('tr[data-id="x1"] select.cnmon').inputValue();if(sv!=='2026-11')throw Error('month box '+sv);
// change this one card's month in its own box → saved, moves to the Dec list, editor not opened
await p.selectOption('tr[data-id="x1"] select.cnmon','2026-12');await p.waitForTimeout(600);
if(await p.evaluate(()=>allCalls.find(c=>c.id==='x1').cnMon)!=='2026-12')throw Error('row month not saved');
if(await p.locator('#sheet:not([hidden])').count())throw Error('editor opened');
if(!(await list('2026-12')).includes('LATE NOV')||(await list('2026-11')).includes('LATE NOV'))throw Error('row month not applied');
if(errs.length)throw Error(errs.join('|'));await p.close()}
console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

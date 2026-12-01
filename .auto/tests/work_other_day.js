// จัดตาราง: a ship typed (or re-timed) with a time of another day stays in the table it was typed in (note.day), not moved away
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const {log}=await setup(p);const saved=[];p.on('request',r=>{if(r.method()==='POST'){try{const j=JSON.parse(r.postData());if(j.action==='saveMovement')saved.push(j.m)}catch(e){}}});
await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(2000);await p.click('#tab-work');await p.waitForTimeout(800);
const ships=D=>p.evaluate(D=>S.mv.filter(m=>inWin(m,D||S.D)&&!+m.late).map(m=>m.ship).sort().join(','),D);
const D=await p.evaluate(()=>S.D),D3=await p.evaluate(()=>addDays(S.D,3)),day3=+D3.slice(8);
const toast=()=>p.evaluate(()=>document.getElementById('toast').textContent);
// 1) new ship, time 3 days later
const sel='#grid tr.newrow input[data-side="L"]';await p.fill(sel+'[data-k$=":ship"]','FAR SHIP');await p.fill(sel+'[data-k$=":t"]',day3+'-0900');await p.press(sel+'[data-k$=":t"]','Enter');await p.waitForTimeout(800);
console.log('toast:',await toast());
if(!(await ships()).includes('FAR SHIP'))throw Error('new ship left this table');if((await ships(D3)).includes('FAR SHIP'))throw Error('also in other day');
if(!(await p.locator('#grid input[value="FAR SHIP"]').count()))throw Error('not shown in the grid');
const far=await p.evaluate(()=>S.mv.find(m=>m.ship==='FAR SHIP'));if(JSON.parse(far.note).day!==D)throw Error('note.day '+far.note);
if(!saved.some(m=>m.ship==='FAR SHIP'&&/"day"/.test(m.note)))throw Error('override not sent to the sheet');
// 2) existing ship re-timed to 2 days later stays; back in the window → override cleared
const tsel='#grid input[data-k="a3:t"]';const day2=+(await p.evaluate(()=>addDays(S.D,2))).slice(8);
await p.fill(tsel,day2+'-1000');await p.press(tsel,'Tab');await p.mouse.click(5,5);await p.waitForTimeout(800);console.log('toast:',await toast());
if(!(await ships()).includes('SEA GAMMA'))throw Error('re-timed ship left');
await p.fill(tsel,(+D.slice(8))+'-2200');await p.press(tsel,'Tab');await p.mouse.click(5,5);await p.waitForTimeout(800);
const g=await p.evaluate(()=>S.mv.find(m=>m.id==='a3'));if(g.note&&/"day"/.test(g.note))throw Error('override not cleared');
if(errs.length)throw Error(errs.join('|'));console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

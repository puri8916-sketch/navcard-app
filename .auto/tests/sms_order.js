// รายงานSMS: ships that arrived before the period come first, oldest arrival first (also those sailing in the period), then period arrivals by ETA
const {chromium}=require('playwright');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript({path:R+'sync_client.js'});await p.goto('file://'+R+'pilot_log.html');await p.waitForTimeout(700);
const r=await p.evaluate(async()=>{const n=Date.now();const put=(id,d)=>SyncStore.put('calls',id,{t:n,updated:n,status:'',agent:'AG',...d});
 await put('a',{date:'2026-10-28',vessel:'A STAYS',eta:'28-10-0800',shifts:[{order:'05-11-1000',fromBerth:'MPP',berth:'PSB-1'}]});   // in port, shift in period
 await put('b',{date:'2026-10-20',vessel:'B OLDEST',eta:'20-10-0800',atd:'05-11-0900'});                                            // last month, sails 5th
 await put('c',{date:'2026-10-25',vessel:'C OLD',eta:'25-10-0800',atd:'02-11-0900'});                                                // last month, sails 2nd
 await put('d',{date:'2026-11-03',vessel:'D NEW',eta:'03-11-0700'});
 await put('e',{date:'2026-11-01',vessel:'E NEW',eta:'01-11-2200',atd:'04-11-0100'});
 await new Promise(r=>setTimeout(r,500));return wordRows('2026-11-01','2026-11-15').map(r=>r.c.vessel)});
console.log(r.join(' > '));const exp='B OLDEST > C OLD > A STAYS > E NEW > D NEW';
if(r.join(' > ')!==exp)throw Error('expected '+exp);
if(errs.length)throw Error(errs.join('|'));console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

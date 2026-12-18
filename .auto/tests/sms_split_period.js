// รายงานSMS: แยกใบแจ้งหนี้ records are printed only when their own leg is in the period (owner's 1-15 ธ.ค. 69 file)
const {chromium}=require('playwright');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,x)=>{if(!ok){bad++;console.log(w,'FAIL',n,JSON.stringify(x))}else console.log(w,'ok',n)};
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript({path:R+'sync_client.js'});await p.goto('file://'+R+'pilot_log.html');await p.waitForTimeout(700);
 const r=await p.evaluate(async()=>{const C=(id,d)=>SyncStore.put('calls',id,{shifts:[],status:'',...d,t:Number(id.slice(1))});
  // arrived last month, agent changed, sailed in the period
  C('c1',{date:'2026-11-30',vessel:'SEA MEADOW 08',eta:'30-11-0830',atd:'03-12-1130',berth:'PRATEEP',agent:'SPV',agentOut:'BFF',invOut:true});
  C('c2',{date:'2026-12-03',vessel:'SEA MEADOW 08',eta:'30-11-0830',atd:'03-12-1130',berth:'PRATEEP',agent:'BFF',agentOut:'BFF',invIn:true});
  // arrived in the period, agent changed, not sailed yet
  C('c3',{date:'2026-12-15',vessel:'MP PROWESS',eta:'15-12-0730',atd:'15-12-0730',berth:'PSB-2',agent:'BFF',agentOut:'SEAMOOR',invOut:true,shifts:[{order:'15-12-0915',fromBerth:'PSB-2',berth:'SOUTHERN'}]});
  C('c4',{date:'2026-12-15',vessel:'MP PROWESS',eta:'15-12-0730',atd:'',berth:'PSB-2',agent:'SEAMOOR',agentOut:'SEAMOOR',invIn:true});
  // both legs in the period: both records printed (owner's November file, VALLIANZ COMMANDER)
  C('c5',{date:'2026-12-05',vessel:'VALLIANZ COMMANDER',eta:'05-12-1530',atd:'10-12-1600',berth:'PRATEEP',agent:'BFF',agentOut:'SPV',invOut:true});
  C('c6',{date:'2026-12-10',vessel:'VALLIANZ COMMANDER',eta:'05-12-1530',atd:'10-12-1600',berth:'PRATEEP',agent:'SPV',agentOut:'SPV',invIn:true});
  await new Promise(r=>setTimeout(r,400));
  return wordRows('2026-12-01','2026-12-15').map(x=>[x.c.vessel,x.tin,x.tout,x.agent].join(' / '));});
 console.log(r.join('\n'));
 ck(w,'SEA MEADOW: only the out-only record',r.filter(x=>x.startsWith('SEA MEADOW')).length===1&&r.some(x=>x==='SEA MEADOW 08 / - / 3-1130 / BFF'),r);
 ck(w,'MP PROWESS: only the inbound record',r.filter(x=>x.startsWith('MP PROWESS')).length===1&&r.some(x=>x.startsWith('MP PROWESS / 15-0730')),r);
 ck(w,'VALLIANZ: both records',r.filter(x=>x.startsWith('VALLIANZ')).length===2,r);
 ck(w,'no page errors',!errs.length,errs);await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

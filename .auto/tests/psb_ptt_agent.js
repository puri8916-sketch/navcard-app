// นำเข้าตารางPSB › SHIFT TO PTT: PSB/anchorage ↔ PTT gets the ship's own agent; from/to a berth inside the port (SOUTHERN/TOWN → '') stays empty
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await setup(p);await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(2000);
const r=await p.evaluate(()=>{const T=addDays(todayYmd(),1),dt=h=>`${T} ${h}`;
 const rd={legs:[
  {src:'ptt',ship:'OCEAN BETA',dt:dt('08:00'),fromRaw:'PSB 2',toRaw:'PTT',from:'PSB-2',to:'PTT'},      // registry agent XYZ
  {src:'ptt',ship:'OCEAN BETA',dt:dt('10:00'),fromRaw:'PTT',toRaw:'PSB 2',from:'PTT',to:'PSB-2'},
  {src:'ptt',ship:'SEA GAMMA',dt:dt('09:00'),fromRaw:'SOUTHERN',toRaw:'PTT',from:'',to:'PTT'},        // inner berth → empty
  {src:'ptt',ship:'SEA GAMMA',dt:dt('11:00'),fromRaw:'PTT',toRaw:'SOUTHERN',from:'PTT',to:''},
  {src:'ptt',ship:'STAR DELTA',dt:dt('12:00'),fromRaw:'ANCHORAGE',toRaw:'PTT',from:'ANCHORAGE',to:'PTT'},
  {src:'in',ship:'STAR DELTA',m:40,dt:dt('06:00'),berth:'PSB-1',agent:'FILEAG'}]};                   // agent from the file wins
 return psbBuild(rd,new Map(),[]).list.filter(m=>m._src==='ptt').map(m=>`${m.ship} ${m.from}>${m.to} [${m.agent}]`)});
console.log(r.join('\n'));
const exp=['OCEAN BETA PSB-2>PTT-A [XYZ]','SEA GAMMA >PTT-A []','OCEAN BETA PTT-A>PSB-2 [XYZ]','SEA GAMMA PTT-A> []','STAR DELTA ANCHORAGE>PTT-A [FILEAG]'];
for(const e of exp)if(!r.includes(e))throw Error('missing: '+e);
if(errs.length)throw Error(errs.join('|'));console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

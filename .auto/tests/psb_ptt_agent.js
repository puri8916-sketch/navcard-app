// นำเข้าตารางPSB › SHIFT TO PTT: PSB/anchorage ↔ PTT gets the ship's own agent; from/to a berth inside the port (SOUTHERN/TOWN → '') stays empty
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await setup(p);await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(2000);
const r=await p.evaluate(()=>{for(const n of ['SC GALAXY','SC SKY']){const x={name:n,loa:'630',agent:'GULF'};S.ships.push(x);S.shipIdx.set(n,x);}const T=addDays(todayYmd(),1),dt=h=>`${T} ${h}`;
 const rd={legs:[
  {src:'ptt',ship:'OCEAN BETA',dt:dt('08:00'),fromRaw:'PSB 2',toRaw:'PTT',from:'PSB-2',to:'PTT'},      // registry agent XYZ
  {src:'ptt',ship:'OCEAN BETA',dt:dt('10:00'),fromRaw:'PTT',toRaw:'PSB 2',from:'PTT',to:'PSB-2'},
  {src:'ptt',ship:'SEA GAMMA',dt:dt('09:00'),fromRaw:'SOUTHERN',toRaw:'PTT',from:'',to:'PTT'},        // inner berth → empty
  {src:'ptt',ship:'SEA GAMMA',dt:dt('11:00'),fromRaw:'PTT',toRaw:'SOUTHERN',from:'PTT',to:''},
  {src:'ptt',ship:'STAR DELTA',dt:dt('12:00'),fromRaw:'ANCHORAGE',toRaw:'PTT',from:'ANCHORAGE',to:'PTT'},
  {src:'ptt',ship:'SC GALAXY',dt:dt('13:00'),fromRaw:'PSB 3',toRaw:'PTT',from:'PSB-3',to:'PTT'},      // SC (ยกเว้นนำร่อง): IN to PTT
  {src:'ptt',ship:'SC GALAXY',dt:dt('15:00'),fromRaw:'PTT',toRaw:'PSB 3',from:'PTT',to:'PSB-3'},      // … OUT from PTT
  {src:'sh',ship:'SC SKY',dt:dt('14:00'),fromRaw:'PSB 1',toRaw:'PTT',from:'PSB-1',to:'PTT'},
  {src:'in',ship:'STAR DELTA',m:40,dt:dt('06:00'),berth:'PSB-1',agent:'FILEAG'}]};                   // register agent wins over the file (owner 20 Dec 2026)
 return psbBuild(rd,new Map(),[]).list.filter(m=>m._src==='ptt'||m._src==='sh').map(m=>`${m.type} ${m.ship} ${m.from}>${m.to} [${m.agent}]`)});
console.log(r.join('\n'));
const exp=['SHIFT OCEAN BETA PSB-2>PTT-A [XYZ]','SHIFT SEA GAMMA >PTT-A []','SHIFT OCEAN BETA PTT-A>PSB-2 [XYZ]','SHIFT SEA GAMMA PTT-A> []','SHIFT STAR DELTA ANCHORAGE>PTT-A [QQ]',
  'IN SC GALAXY >PTT-A [GULF]','OUT SC GALAXY PTT-A> [GULF]','IN SC SKY >PTT- [GULF]'];
for(const e of exp)if(!r.includes(e))throw Error('missing: '+e);
if(errs.length)throw Error(errs.join('|'));console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

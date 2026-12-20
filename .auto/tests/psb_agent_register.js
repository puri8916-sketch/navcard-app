// นำเข้าตารางPSB: AGENT from the ship register wins over the file (MP PROSPECT file PTTED, register PTTEX); preview shows "ไฟล์: … → ใช้ทะเบียน"
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await setup(p);await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(2000);
const r=await p.evaluate(()=>{const x={name:'MP PROSPECT',loa:'300',agent:'PTTEX'};S.ships.push(x);S.shipIdx.set('MP PROSPECT',x);
 const T=addDays(todayYmd(),1),dt=h=>`${T} ${h}`;
 const rd={legs:[{src:'in',ship:'MP PROSPECT',m:90,dt:dt('12:00'),berth:'PSB-4',agent:'PTTED'},
  {src:'out',ship:'OCEAN BETA',m:90,dt:dt('13:00'),berth:'PSB-2',agent:'XYZ'},
  {src:'in',ship:'UNKNOWN ONE',m:90,dt:dt('14:00'),berth:'PSB-1',agent:'FILEAG'}]};
 const res=psbBuild(rd,new Map(),[]); return res.list.map(m=>`${m.type} ${m.ship} [${m.agent}] ${m._agFile||''}`)});
console.log(w,r.join(' | '));
for(const e of ['IN MP PROSPECT [PTTEX] PTTED','OUT OCEAN BETA [XYZ] ','IN UNKNOWN ONE [FILEAG] '])if(!r.includes(e))throw Error('missing: '+e);
if(errs.length)throw Error(errs.join('|'));await p.close()}
console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

// นำเข้าตารางPSB: a row whose ship name is left blank under a ship (03-04 Dec file: MP PROSPECT PTTOR → PSB#4 1430) = that ship's next leg
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const fs=require('fs');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await setup(p);await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{const rows=[];const put=(r,o)=>{rows[r]=rows[r]||[];for(const[c,v]of Object.entries(o))rows[r][+c]=v;};
 put(7,{2:'3-4 Dec 2026'});put(9,{2:'INBOUND',9:'OUTBOUND'});put(10,{2:'No',3:"SHIP'S NAME",4:'LOA',5:'ETA',6:'ETD',7:'BERTH',8:'AGENT',9:'No',10:"SHIP'S NAME",11:'LOA',12:'ETA',13:'ETD',14:'BERTH',15:'AGENT'});
 put(11,{2:1,3:'MP PROSPECT',5:'1600, 04/12',7:4});
 put(37,{3:'SHIFT TO PTT OIL TERMINAL'});put(38,{2:'No',3:"SHIP'S NAME",5:'From',6:'ETD',7:'To',8:'ETA'});
 put(39,{2:1,3:'BAHTERA TIARA',5:'STJ',6:'1100, 03/12',7:'PTTOR'});put(40,{3:'"',5:'PTTOR',6:'1630,  03/12',7:'PSB # 5'});
 put(41,{2:2,3:'MP PROSPECT',5:'PSB # 4',6:'0830,04/12',7:'PTTOR'});put(42,{5:'PTTOR',6:'1430, 04/12',7:'PSB # 4'});
 return psbRead({rows}).legs.filter(l=>l.src==='ptt').map(l=>`${l.ship} ${l.dt} ${l.from}>${l.to}`)});
const exp=['BAHTERA TIARA 2026-12-03 16:30 PTT>PSB-5','MP PROSPECT 2026-12-04 08:30 PSB-4>PTT','MP PROSPECT 2026-12-04 14:30 PTT>PSB-4'];
for(const e of exp)if(!r.includes(e)){bad++;console.log(w,'missing:',e,r);}
if(errs.length){bad++;console.log(errs);} await p.close();}
console.log(bad?'FAIL':'PASS');await b.close();process.exit(bad?1:0)})();

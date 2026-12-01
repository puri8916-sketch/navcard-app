// จัดตาราง: every empty cell of a ship is masked (like Pilot); typing clears the mask; empty draft rows are not masked
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const {st}=await setup(p);const m=st.mv.find(x=>x.ship==='SEA GAMMA');m.drf='';m.agent='';m.pilot='';
await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(2000);await p.click('#tab-work');await p.waitForTimeout(800);
const masked=await p.$$eval('#grid td.need input[data-k^="a3:"]',a=>a.map(i=>i.dataset.f).sort().join(','));
console.log(w,'masked',masked);if(masked!=='agent,drf,pilot')throw Error('masked '+masked);
const full=await p.$$eval('#grid td.need input[data-k^="a1:"]',a=>a.length);if(full)throw Error('filled ship masked');
const drafts=await p.$$eval('#grid td.need input[data-draft]',a=>a.length);if(drafts)throw Error('draft rows masked');
await p.fill('#grid input[data-k="a3:drf"]','7.5');const still=await p.$eval('#grid input[data-k="a3:drf"]',i=>i.closest('td').classList.contains('need'));if(still)throw Error('mask not cleared on typing');
if(w===1280&&process.argv[2])await p.screenshot({path:process.argv[2]});
if(errs.length)throw Error(errs.join('|'));await p.close()}
console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

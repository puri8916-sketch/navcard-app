// จัดตาราง: right-click › แทรกแถว (เพิ่มแถว) adds an empty row (even next to a separator), kept on redraw and in the print sheet;
// ลบแถว removes it; a ship typed into it is placed by time without errors
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();
for(const w of [1280,390]){const ctx=await b.newContext({viewport:{width:w,height:900},hasTouch:w<500});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await setup(p);await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(2000);await p.click('#tab-work');await p.waitForTimeout(800);
const lay=()=>p.evaluate(()=>arrangeRows(S.mv.filter(m=>inWin(m,S.D)&&!+m.late),S.D).map(r=>r.blank?'--':r.add?'+':(r.L?r.L.ship.split(' ')[0]:'.')+'/'+(r.R?r.R.ship.split(' ')[0]:'.')).join(' '));
const prRows=()=>p.evaluate(()=>sheetHTML(S.D).main.rows.length);
const pr0=await prRows();
const menu=async a=>{const c=p.locator('#grid input[data-k="a3:ship"]');await c.click();if(w<500){await p.click(`#gmenu [data-gm="${a}"]`)}else{await c.click({button:'right'});await p.click(`#gmenu [data-gm="${a}"]`)}await p.waitForTimeout(400)};
await menu('insblank');await menu('insblank');
let l=await lay();console.log(w,'after 2 inserts above:',l);if(!l.includes('-- + + SEA/.'))throw Error('rows not added above');
await menu('insbelow');l=await lay();console.log(w,'after insert below:',l);if(!l.includes('+ + SEA/. + --'))throw Error('row not added below');
await menu('delblank');l=await lay();if((l.match(/\+/g)||[]).length!==2)throw Error('ลบแถว (below) '+l);
await p.evaluate(()=>renderAll());if((await lay())!==l)throw Error('lost on redraw');
if(await prRows()!==pr0+2)throw Error('print rows '+(await prRows())+' vs '+pr0);
await menu('delblank');l=await lay();console.log(w,'after ลบแถว:',l);if((l.match(/\+/g)||[]).length!==1)throw Error('ลบแถว did not remove');
// type a ship into the remaining added row
const li=await p.evaluate(()=>arrangeRows(S.mv.filter(m=>inWin(m,S.D)&&!+m.late),S.D).findIndex(r=>r.add));
const day=await p.evaluate(()=>+addDays(S.D,1).slice(8));const q=f=>`#grid tr[data-li="${li}"] input[data-side="L"][data-k$=":${f}"]`;
await p.fill(q('ship'),'NEW ONE');await p.fill(q('t'),day+'-0300');await p.press(q('t'),'Enter');await p.waitForTimeout(900);
console.log(w,'after typing:',await lay());if(!(await lay()).includes('NEW/'))throw Error('ship not added');
if(errs.length)throw Error(errs.join('|'));await ctx.close()}
console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

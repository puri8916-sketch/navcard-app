// แก้ไข: ดึงตาราง and ↶ / ↷ save over the sheet like any edit — the sheet's older table must not come back (owner 17 Dec 2026:
// "ตารางนี้ถูกแก้จากเครื่องอื่น — ใช้ตารางล่าสุดจากชีต" after ดึงตาราง). Mock server checks base like Navcard.gs saveBoard_.
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,x)=>{if(!ok){bad++;console.log(w,'FAIL',n,JSON.stringify(x))}else console.log(w,'ok',n)};
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const {st}=await setup(p);const sheet={};let seq=1000,conflicts=0;const toasts=[];
 // a table for today already on the sheet (another device made it)
 const D=st.D;const blank=()=>({c:Array(17).fill(''),r:Array(17).fill(false),h:Array(17).fill('')});
 const old={date:D,label:'OLD',rows:[blank(),(()=>{const r=blank();r.c[1]='OLD SHIP';r.c[4]='1700';return r})(),blank()],updated:seq};
 sheet[D]=old;st.init.boards={[D]:JSON.parse(JSON.stringify(old))};
 await p.route('https://mock.test/**',async r=>{const req=r.request();let body=null;try{body=JSON.parse(req.postData()||'null')}catch(e){}
  const u=new URL(req.url()),a=(body&&body.action)||u.searchParams.get('action');
  const ok=d=>r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({ok:true,data:d})});
  if(a==='saveBoard'){const bd=body.board,cur=sheet[bd.date];
    if(cur&&cur.updated&&bd.base!=null&&+bd.base!==+cur.updated){conflicts++;return ok({conflict:true,board:JSON.parse(JSON.stringify(cur))});}
    bd.updated=++seq;sheet[bd.date]=JSON.parse(JSON.stringify(bd));return ok({updated:bd.updated});}
  if(a==='boards')return ok(JSON.parse(JSON.stringify(sheet)));
  return r.fallback();});
 await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(1800);
 await p.click('#tab-line').catch(()=>{});await p.waitForTimeout(500);
 const names=()=>(sheet[D]?sheet[D].rows:[]).flatMap(r=>[r.c[1],r.c[10]]).filter(Boolean);
 // 1. ดึงตาราง: the schedule's ships replace the table and stay
 await p.click('#linePull');await p.waitForTimeout(1500);
 let n=names();ck(w,'pull saved, no conflict',conflicts===0&&!n.includes('OLD SHIP')&&n.includes('MAERSK ALPHA'),{conflicts,n});
 // 2. edit, then ↶: the table before the edit is saved, not the sheet's
 await p.evaluate(D=>{const blk=BD.blocks.find(b=>b.date===D);const r=blk.rows.find(r=>r.c[1]);pushUndo();r.c[3]='9.9';boardSave();},D);await p.waitForTimeout(1500);
 ck(w,'edit saved',sheet[D].rows.some(r=>r.c[3]==='9.9'));
 await p.evaluate(()=>undo());await p.waitForTimeout(1500);
 ck(w,'↶ saved, no conflict',conflicts===0&&!sheet[D].rows.some(r=>r.c[3]==='9.9'),{conflicts});
 await p.evaluate(()=>redo());await p.waitForTimeout(1500);
 ck(w,'↷ saved',conflicts===0&&sheet[D].rows.some(r=>r.c[3]==='9.9'),{conflicts});
 // 3. a real edit from another device is still merged, not overwritten
 sheet[D]=JSON.parse(JSON.stringify(sheet[D]));{const r=blank();r.c[10]='OTHER DEVICE';r.c[13]='2300';sheet[D].rows.splice(sheet[D].rows.length-1,0,r);sheet[D].updated=++seq;}
 await p.evaluate(D=>{const blk=BD.blocks.find(b=>b.date===D);const r=blk.rows.find(r=>r.c[1]);r.c[3]='8.8';boardSave();},D);await p.waitForTimeout(2500);
 n=names();ck(w,'other device kept + my edit',n.includes('OTHER DEVICE')&&sheet[D].rows.some(r=>r.c[3]==='8.8'),{n});
 ck(w,'no page errors',!errs.length,errs);await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

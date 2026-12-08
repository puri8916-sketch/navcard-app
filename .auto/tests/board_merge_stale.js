// แก้ไข: a device with an old table never puts it over the latest one (owner 8 Dec 2026) — 3-way row merge + base always sent
const {chromium}=require('playwright');const {setup}=require('./mock.js');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;const ck=(w,n,ok,info)=>{if(!ok){bad++;console.log(w,'FAIL',n,info||'')}else console.log(w,'ok',n)};
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await setup(p);await p.goto('file://'+R+'schedule.html');await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{
 const row=(l,r,o={})=>{const c=Array(17).fill('');if(l){c[1]=l;c[2]='197';c[4]=o.lt||'1700';c[6]='PSB-1';c[7]='178';c[8]='PTTED';}if(r){c[10]=r;c[13]=o.rt||'1800';}if(o.drf)c[3]=o.drf;return {c,r:Array(17).fill(false),h:Array(17).fill('')};};
 const T=rows=>({date:'2026-12-08',label:'8',rows,updated:1});
 const names=t=>t.rows.map(x=>(x.c[1]||'-')+'/'+(x.c[10]||'-')+(x.c[3]?':'+x.c[3]:''));
 const out={};
 const B=T([row('A',''),row('B',''),row('','C'),row('','')]);
 // 1. stale device (B) deletes ship B; the other device meanwhile added D + E and changed A's drf
 let L=T([row('A',''),row('','C'),row('','')]);
 let X=T([row('A','',{drf:'5.5'}),row('B',''),row('D',''),row('','C'),row('','E'),row('','')]);
 out.del=names(mergeBoard(B,L,X).M);
 // 2. stale device adds F after C (row count changes on both) — the other device's rows stay
 L=T([row('A',''),row('B',''),row('','C'),row('F',''),row('','')]);
 out.add=names(mergeBoard(B,L,X).M);
 // 3. stale device only edits B's drf, the other device deleted C and added D
 L=T([row('A',''),row('B','',{drf:'4'}),row('','C'),row('','')]);
 const X3=T([row('A',''),row('B',''),row('D',''),row('','')]);
 out.edit=names(mergeBoard(B,L,X3).M);
 // 4. no base known (fresh table / lost base): the sheet's table stays
 out.nobase=names(mergeBoard(null,T([row('OLD','')]),X).M);
 // 5. moved on this device (B under C), the other device added D
 L=T([row('A',''),row('','C'),row('B',''),row('','')]);
 out.move=names(mergeBoard(B,L,X).M);
 // 6. renamed here while the other device changed its time: one row, new name + other device's time
 L=T([row('A',''),row('BB',''),row('','C'),row('','')]);
 const X6=T([row('A',''),row('B','',{lt:'1930'}),row('','C'),row('','')]);
 const m6=mergeBoard(B,L,X6).M; out.ren=names(m6); out.renT=m6.rows[1].c[4];
 // 7. same ship twice: the edit lands on the matching copy
 const B7=T([row('S','',{lt:'0800'}),row('','C'),row('S','',{lt:'2000'})]);
 const L7=T([row('S','',{lt:'0800'}),row('','C'),row('S','',{lt:'2000',drf:'6'})]);
 const X7=T([row('S','',{lt:'0900'}),row('','C'),row('S','',{lt:'2000'})]);
 const m7=mergeBoard(B7,L7,X7).M; out.dup=m7.rows.map(x=>x.c[4]+(x.c[3]?':'+x.c[3]:''));
 return out;});
ck(w,'delete keeps other device',JSON.stringify(r.del)===JSON.stringify(['A/-:5.5','D/-','-/C','-/E','-/-']),r.del);
ck(w,'add keeps other device',JSON.stringify(r.add)===JSON.stringify(['A/-:5.5','B/-','D/-','-/C','F/-','-/E','-/-']),r.add);
ck(w,'edit merges',JSON.stringify(r.edit)===JSON.stringify(['A/-','B/-:4','D/-','-/-']),r.edit);
ck(w,'no base: sheet wins',JSON.stringify(r.nobase)===JSON.stringify(['A/-:5.5','B/-','D/-','-/C','-/E','-/-']),r.nobase);
ck(w,'rename no duplicate',JSON.stringify(r.ren)===JSON.stringify(['A/-','BB/-','-/C','-/-'])&&r.renT==='1930',[r.ren,r.renT]);
ck(w,'same ship twice',JSON.stringify(r.dup)===JSON.stringify(['0900','','2000:6']),r.dup);
ck(w,'move keeps other device',r.move.includes('D/-')&&r.move.indexOf('B/-')>r.move.indexOf('-/C')&&r.move.length===6,r.move);
// e2e: a fresh table (never on this device's sheet copy) is sent with base 0 → the sheet answers with its table instead of being overwritten
const sent=[];await p.route('https://mock.test/**',async rt=>{const req=rt.request();let body=null;try{body=JSON.parse(req.postData()||'null')}catch(e){}
  if(body&&body.action==='saveBoard'){sent.push(body.board.base);return rt.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({ok:true,data:{updated:Date.now()}})});}
  return rt.fallback();});
// reopened page: the queued edit's base table comes back from this browser → merged, not thrown away
const re=await p.evaluate(()=>{const row=(l)=>{const c=Array(17).fill('');c[1]=l;c[4]='1700';return {c,r:Array(17).fill(false),h:Array(17).fill('')};};
 const d='2026-12-21', base={date:d,rows:[row('A')],updated:5}, mine={date:d,rows:[row('A'),row('NEW')],base:5,updated:9}, theirs={date:d,rows:[row('A'),row('OTHER')],updated:7};
 const keep=BD; BD=null; BBASE0[d]=base; BPEND[d]=mine; bMerge(d,mine,theirs); BD=keep; const r=BPEND[d].rows.map(x=>x.c[1]); delete BPEND[d]; return r;});
ck(w,'reopen keeps queued edit',re.includes('NEW')&&re.includes('OTHER'),re);
await p.evaluate(()=>{BPEND['2026-12-20']={date:'2026-12-20',rows:[],updated:1}; flushBoards();});await p.waitForTimeout(800);
ck(w,'base always sent',sent.length&&sent.every(x=>x!=null),sent);
ck(w,'no page errors',!errs.length,errs);await p.close();}
console.log(bad?'FAILED':'ALL OK');await b.close();process.exit(bad?1:0)})();

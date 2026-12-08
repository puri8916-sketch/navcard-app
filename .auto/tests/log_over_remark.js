// สมุด: LOA > 173 m → Remark "เรือยาวเกินข้อกำหนด x เมตร" (no feet; owner 8 Dec 2026); an old "เรือยาวเกินกำหนด …" remark is replaced
const {chromium}=require('playwright');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();let bad=0;
for(const w of [1280,390]){const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript({path:R+'sync_client.js'});await p.goto('file://'+R+'pilot_log.html');await p.waitForTimeout(800);
 await p.click('#addBtn');await p.waitForTimeout(300);
 await p.fill('#fLoaM','180.5');await p.waitForTimeout(100);
 const a=await p.inputValue('#fRemark');
 await p.fill('#fRemark','เรือยาวเกินกำหนด 2.00 เมตร (6.56 ฟุต)');await p.fill('#fLoaM','','');await p.fill('#fLoa','600');await p.click('#insOver');
 const c=await p.inputValue('#fRemark');
 console.log(w,a,'|',c);
 if(a!=='เรือยาวเกินข้อกำหนด 7.50 เมตร'){bad++;console.log('FAIL auto')}
 if(c!=='เรือยาวเกินข้อกำหนด 9.88 เมตร'){bad++;console.log('FAIL button')}
 if(errs.length){bad++;console.log(errs)}await p.close();}
await b.close();console.log(bad?'FAILED':'ALL OK');process.exit(bad?1:0)})();

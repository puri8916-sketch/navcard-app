// รายงานSMS (SAMARN Word) — rules taken from the owner's own file (1 Dec 2026), synthetic data:
// old ships: arrival + earlier shifts red, month added for other months; same arrival → earlier sailing first;
// arrival -CAP- by its sailing time (owner 18 Dec 2026); tug+barge merged; "ทัก 2 ลำ" dropped; ≤32 lines a page, a ship never split; split-invoice pair in order
const {chromium}=require('playwright');const path=require('path');const R=path.join(__dirname,'../../');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript({path:R+'sync_client.js'});await p.goto('file://'+R+'pilot_log.html');await p.waitForTimeout(700);
const r=await p.evaluate(async()=>{const n=Date.now();let k=0;const put=async d=>{k++;await SyncStore.put('calls','c'+k,{t:5000-k,updated:n,status:'',agent:'AG',...d})};
 await put({date:'2026-07-18',vessel:'OLD JULY',eta:'18-07-0700',berth:'SOUTHERN',shifts:[{order:'19-07-0900',fromBerth:'SOUTHERN',berth:'ANCH'},{order:'20-11-0800',fromBerth:'ANCH',berth:'MPP'}]});
 await put({date:'2026-11-14',vessel:'OLD NOV',eta:'14-11-1330',atd:'23-11-0900',berth:'MPP',shifts:[{order:'15-11-0900',fromBerth:'MPP',berth:'ANCH'}]});
 await put({date:'2026-11-01',vessel:'TUG ONE',eta:'01-11-1300',atd:'29-11-1000',berth:'SOUTHERN',agent:'GULF'});
 await put({date:'2026-11-01',vessel:'BARGE TWO',eta:'01-11-1310',atd:'29-11-1015',berth:'SOUTHERN',agent:'GULF'});
 await put({date:'2026-11-20',vessel:'NOT PAIR A',eta:'20-11-0900',atd:'20-11-1500',berth:'PSB-1',agent:'X'});
 await put({date:'2026-11-20',vessel:'NOT PAIR B',eta:'20-11-0900',atd:'20-11-1530',berth:'PSB-1',agent:'X'});
 await put({date:'2026-11-30',vessel:'CAP SHIP',pilotIn:'-CAP-',capIn:'30-11-1200',atd:'30-11-1530',berth:'SAWAT'});
 await put({date:'2026-11-30',vessel:'LATE OUT',eta:'30-11-0630',atd:'30-11-1900',berth:'SAWAT'});
 await put({date:'2026-11-30',vessel:'EARLY OUT',eta:'30-11-0630',atd:'30-11-1600',berth:'PSB-4'});
 await put({date:'2026-11-24',vessel:'K T P 2 ทัก 2 ลำ',eta:'24-11-1730',atd:'26-11-1530',berth:'MPP'});
 await put({date:'2026-11-17',vessel:'SPLIT',eta:'17-11-1530',atd:'24-11-1600',invOut:true,berth:'PRATEEP',agent:'BFF'});
 await put({date:'2026-11-17',vessel:'SPLIT',eta:'17-11-1530',atd:'24-11-1600',invIn:true,berth:'PRATEEP',agent:'SPV'});
 for(let i=0;i<24;i++)await put({date:'2026-11-18',vessel:'FILL '+i,eta:`18-11-${String(800+i).padStart(4,'0')}`,atd:'19-11-0100',berth:'PSB-1',
   shifts:i===22?[1,2,3,4].map(j=>({order:`18-11-${1500+j}`,fromBerth:'PSB-1',berth:'PSB-2'})):[]});
 await new Promise(r=>setTimeout(r,600));
 await openEditor(allCalls.find(c=>c.vessel==='BARGE TWO'));const inp=document.getElementById('fTow');
 if(!towOpts().some(o=>o.v==='TUG ONE'))return {err:'TUG ONE not offered in เรือบาส'};
 inp.value='tug one';document.getElementById('edSave').click();   // typed by hand, lower case
 await new Promise(r=>setTimeout(r,800));const tug=allCalls.find(c=>c.vessel==='TUG ONE');if(allCalls.find(c=>c.vessel==='BARGE TWO').towId!==tug.id)return {err:'typed name not saved as the pair'};
 await openEditor(allCalls.find(c=>c.vessel==='BARGE TWO'));if(document.getElementById('fTow').value!=='TUG ONE')return {err:'form does not show the pair'};document.getElementById('edClose').click();
 const rows=wordRows('2026-11-16','2026-11-30'),xml=wordDocXml(rows,'2026-11-16','2026-11-30');
 const disp=wMerge(rows).map(r=>[wName(r.c.vessel),r.tin+(r.tinOld?'*':''),r.tout,r.shifts.map(s=>s.t+(s.old?'*':'')).join(',')].join(' | '));
 // pages: split the document at page breaks, count table rows per page (minus the header row)
 const pages=xml.split('<w:pageBreakBefore/>').map(x=>(x.match(/<w:tr>/g)||[]).length-1);
 const fillX=xml.split('<w:pageBreakBefore/>').findIndex(x=>x.includes('FILL 22'));const shiftPg=xml.split('<w:pageBreakBefore/>').findIndex(x=>x.includes('18-1504'));
 const lastPage=xml.split('<w:pageBreakBefore/>').pop(),blanks=(lastPage.match(/<w:tr>(?:(?!<w:t[ >]).)*?<\/w:tr>/gs)||[]).length;
 const sz={long:wNameSz('ENA LEGEND + EASTERN WB400'),norm:wNameSz('BOURBON LIBERTY 233'),wide:wNameSz('VALLIANZ COMMANDER')};
 const cellOk=/<w:vAlign w:val="bottom"\/><\/w:tcPr><w:p>.{0,400}?<w:sz w:val="28"\/>/.test(wordDocXml([{...rows[0],c:{...rows[0].c,vessel:'ENA LEGEND + EASTERN WB400'},shifts:[]}],'2026-11-16','2026-11-30'));
 return {disp,pages,fillX,shiftPg,counts:wordCounts(wMerge(rows)),sz,cellOk,blanks,tail:xml.slice(-3000).includes('จำนวนเรือเข้า')}});
if(r.err)throw Error(r.err);console.log(r.disp.join('\n'));console.log('pages',r.pages,'counts',JSON.stringify(r.counts));
const want=['OLD JULY | -* |  | -*,20-0800','TUG ONE + BARGE TWO | -* | 29-1015 | ','OLD NOV | -* | 23-0900 | -*'];
want.forEach((w,i)=>{if(r.disp[i]!==w)throw Error(`row ${i+1}: ${r.disp[i]} ≠ ${w}`)});
const idx=n=>r.disp.findIndex(x=>x.startsWith(n));
if(!(idx('EARLY OUT')<idx('LATE OUT')))throw Error('same arrival: earlier sailing first');
if(!(idx('CAP SHIP')>idx('EARLY OUT')&&idx('CAP SHIP')>idx('LATE OUT')&&idx('CAP SHIP')<r.disp.length-1+1))throw Error('arrival -CAP- not by its sailing time');
if(idx('K T P 2 |')<0)throw Error('ทัก 2 ลำ not dropped');
const sp=r.disp.filter(x=>x.startsWith('SPLIT'));if(sp[0]!=='SPLIT | 17-1530 | เปลี่ยนเอเยน | '||!sp[1].startsWith('SPLIT | เปลี่ยนเอเยน | 24-1600'))throw Error('split pair order '+sp);
if(r.pages.some(n=>n>32))throw Error('page over 32 lines');if(r.fillX!==r.shiftPg)throw Error('a ship split over two pages');
if(idx('NOT PAIR A')<0||idx('NOT PAIR B')<0)throw Error('unmarked ships merged');
if(r.sz.long!==28||r.sz.norm!==32||r.sz.wide!==30||!r.cellOk)throw Error('long name size '+JSON.stringify(r.sz)+' cell '+r.cellOk);
if(r.blanks!==5)throw Error('empty lines at the end: '+r.blanks);
if(r.pages.length<2)throw Error('expected 2 pages');
if(errs.length)throw Error(errs.join('|'));console.log('PASS');await b.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});

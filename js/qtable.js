/* Gradis "table" question: data tables for trace tables, truth tables, database tables, query results and spreadsheets.
   One main table (q.table) plus optional read-only tables shown above it (q.before: [table, ...]) and an optional code panel (q.code).
   Table: { title, cols:[...], rows:[[...],...], sheet:false, pk:[colIndex], fk:[colIndex] }
   Two ways to ask:
     slots  fill mode: a cell that is exactly "{id}" is empty. The slot says how it is answered:
              {id, mode:"type", answer:"10" | ["10","10.0"]}                typed; capitals, spaces, quotes don't matter; 10 equals 10.0
              {id, mode:"pick", options:[...], answer:"one of the options"}  chosen from a dropdown
     find   tap mode: q.tap = "cell" | "row" | "col" says what is tappable in the main table;
              q.find lists the right ids: cell "r2c1", row "r2", column "c1" (0-based, data rows only)
   sheet:true shows column letters and row numbers like a spreadsheet; cols becomes row 1 and rows start at row 2. */

const TB_SL=/^\{(\w+)\}$/;
const tbNorm=s=>String(s==null?"":s).trim().toLowerCase().replace(/["'`]/g,"").replace(/\s+/g," ");
const tbEq=(a,b)=>{a=tbNorm(a);b=tbNorm(b);if(a===b)return true;const x=Number(a),y=Number(b);return a!==""&&b!==""&&isFinite(x)&&isFinite(y)&&x===y};
const tbFill=q=>Array.isArray(q.slots)&&q.slots.length>0;
const tbSlot=(q,id)=>(q.slots||[]).find(s=>s.id===id);
const tbRight=(s,v)=>s.mode==="pick"?v===s.answer:[].concat(s.answer).some(x=>tbEq(x,v));
const tbFirst=s=>[].concat(s.answer)[0];
const tbLetter=i=>String.fromCharCode(65+i);
const tbKind=q=>q.tap||"cell";

/* ---------- marking ---------- */
function tableScore(q,a){
 if(tbFill(q)){let ok=0;q.slots.forEach(s=>{if(tbRight(s,(a||{})[s.id]))ok++});return ok/q.slots.length}
 const pk=a||[],rt=pk.filter(i=>q.find.includes(i)).length,wr=pk.length-rt;return Math.max(0,rt-wr)/q.find.length}
const tableAnswered=(q,a)=>tbFill(q)?!!a&&Object.values(a).some(v=>String(v||"").trim()):!!a&&a.length>0;
function tbName(q,id){const T=q.table;let m;
 if(m=/^r(\d+)c(\d+)$/.exec(id))return T.sheet?tbLetter(+m[2])+(+m[1]+2):T.cols[+m[2]]+" in row "+(+m[1]+1);
 if(m=/^r(\d+)$/.exec(id))return"row "+(T.sheet?+m[1]+2:+m[1]+1);
 if(m=/^c(\d+)$/.exec(id))return T.sheet?"column "+tbLetter(+m[1]):"column "+T.cols[+m[1]];return id}
function tableShowA(q,a){a=a||(tbFill(q)?{}:[]);
 if(tbFill(q))return q.slots.map((s,i)=>(i+1)+") "+(a[s.id]||"—")).join("   ");
 return a.length?a.map(i=>tbName(q,i)).join(", "):"—"}
function tableShowC(q){if(tbFill(q))return q.slots.map((s,i)=>(i+1)+") "+tbFirst(s)).join("   ");return q.find.map(i=>tbName(q,i)).join(", ")}

/* ---------- authoring check ---------- */
function tcheck(q){
 const tabs=[...(q.before||[]),q.table];
 for(const T of tabs){if(!T||!Array.isArray(T.cols)||!T.cols.length||!Array.isArray(T.rows)||!T.rows.length)return"each table needs cols and rows";
  if(T.rows.some(r=>!Array.isArray(r)||r.length!==T.cols.length))return"every row must have as many cells as there are columns"}
 const fill=tbFill(q),find=Array.isArray(q.find)&&q.find.length>0;
 if(fill===find)return"use slots (fill) or find (tap), one of them";
 const T=q.table,ids=[];
 tabs.forEach(t=>t.rows.forEach(r=>r.forEach(c=>{const m=TB_SL.exec(String(c));if(m)ids.push(m[1])})));
 if(fill){const sid=new Set();
  for(const s of q.slots){if(!/^\w+$/.test(s.id||"")||sid.has(s.id))return"every slot needs its own simple id";sid.add(s.id);
   if(s.mode!=="type"&&s.mode!=="pick")return"slot "+s.id+": mode must be type or pick";
   if(s.mode==="pick"){if(!Array.isArray(s.options)||s.options.length<2||!s.options.includes(s.answer))return"slot "+s.id+": a pick slot needs options (2 or more) and an answer that is one of them"}
   else if(s.answer==null||(Array.isArray(s.answer)&&!s.answer.length)||s.answer==="")return"slot "+s.id+": a type slot needs an answer"}
  for(const i of ids)if(!sid.has(i))return"the table uses {"+i+"} but there is no such slot";
  for(const i of sid)if(ids.filter(x=>x===i).length!==1)return"slot "+i+" must appear in exactly one cell"}
 else{const k=tbKind(q);if(!["cell","row","col"].includes(k))return"tap must be cell, row or col";
  if(ids.length)return"a tap question has no empty {slots}";
  for(const f of q.find){const m=/^(?:r(\d+)c(\d+)|r(\d+)|c(\d+))$/.exec(f);if(!m)return'find id "'+f+'" is not like r1c2, r1 or c2';
   const isCell=m[1]!=null,isRow=m[3]!=null,isCol=m[4]!=null;
   if((k==="cell"&&!isCell)||(k==="row"&&!isRow)||(k==="col"&&!isCol))return'find id "'+f+'" does not match tap: "'+k+'"';
   const r=isCell?+m[1]:isRow?+m[3]:0,c=isCell?+m[2]:isCol?+m[4]:0;if(r>=T.rows.length||c>=T.cols.length)return'find id "'+f+'" is outside the table'}}
 return null}

/* ---------- drawing ---------- */
function tbCellSlot(q,a,ch,m){const s=tbSlot(q,m[1]),v=(a[s.id])||"",ok=ch&&tbRight(s,v),cls=ch?(ok?"ok":"bad"):"";
 const fix=ch&&!ok?`<small>${esc(tbFirst(s))}</small>`:"";
 if(s.mode==="pick")return `<td class="tbs">${ddHtml(s.id,v,s.options,cls,ch)}${fix}</td>`;
 const num=[].concat(s.answer).every(x=>x!==""&&isFinite(Number(x)));
 return `<td class="tbs"><input data-g="${s.id}" class="${cls}" value="${esc(v)}"${ch?" readonly":""} inputmode="${num?"decimal":"text"}" autocomplete="off" autocapitalize="off" spellcheck="false">${fix}</td>`}

function tbTable(q,T,main,a,ch){
 const fill=tbFill(q),kind=tbKind(q),tap=main&&!fill;
 const st=id=>{const on=a.includes(id),isr=q.find.includes(id);return ch?(on?(isr?" ok":" bad"):isr?" miss":""):(on?" sel":"")};
 const badge=i=>(T.pk||[]).includes(i)?'<small class="kb">PK</small>':(T.fk||[]).includes(i)?'<small class="kb">FK</small>':"";
 let h=`<table class="g tb${T.sheet?" sheet":""}"><thead><tr>`;
 if(T.sheet){h+='<th class="rn"></th>'+T.cols.map((c,i)=>`<th class="ltr">${tbLetter(i)}</th>`).join("")+"</tr><tr>"+'<th class="rn">1</th>'+T.cols.map((c,i)=>`<td class="shh${String(c).startsWith("=")?" fx":""}">${esc(c)}</td>`).join("")}
 else h+=T.cols.map((c,i)=>{const id="c"+i,ca=tap&&kind==="col";return `<th${ca?` class="tbt${st(id)}" ${ch?"":`data-a="tbx:${id}"`}`:""}>${esc(c)}${badge(i)}</th>`}).join("");
 h+="</tr></thead><tbody>";
 T.rows.forEach((row,ri)=>{h+="<tr>"+(T.sheet?`<th class="rn">${ri+2}</th>`:"");
  row.forEach((c,ci)=>{const m=TB_SL.exec(String(c));
   if(m&&tbSlot(q,m[1])){h+=tbCellSlot(q,a,ch,m);return}
   const id=kind==="cell"?`r${ri}c${ci}`:kind==="row"?`r${ri}`:`c${ci}`,fx=String(c).startsWith("=")?" fx":"";
   if(tap)h+=`<td class="tbt${fx}${st(id)}" ${ch?"":`data-a="tbx:${id}"`}>${esc(c)}</td>`;
   else h+=c===null?'<td class="gv nl">NULL</td>':`<td class="gv${fx}">${esc(c)}</td>`});
  h+="</tr>"});
 return h+"</tbody></table>"}

function tableUI(q,a,ch,R){
 const fill=tbFill(q);let out="";
 if(q.code)out+=codePanel(q.code,{lang:q.language||"Code"});
 const wrap=(T,main)=>(T.title?`<div class="tbh">${esc(T.title)}</div>`:"")+`<div class="gridw tbw">${tbTable(q,T,main,a,ch)}</div>`;
 (q.before||[]).forEach(T=>{out+=wrap(T,false)});
 out+=wrap(q.table,true);
 let note="";
 if(fill){const typed=q.slots.some(s=>s.mode==="type"),pick=q.slots.some(s=>s.mode==="pick");
  note=ch?"":(typed&&pick?"Fill every empty cell: type some, pick others · capitals don't matter":typed?"Type into every empty cell · capitals don't matter":"Pick an answer for every empty cell")}
 else{const n=q.find.length,k=tbKind(q),w={cell:"cell",row:"row",col:"column"}[k];
  note=ch?"":(q.say||(n>1?`Tap the ${n} ${w}s that are wrong. A wrong tap costs a point.`:`Tap the one ${w} that is wrong.`))}
 let fix="";
 if(ch&&!fill)fix=`<div class="dgx"><div style="display:block">Correct: ${q.find.map(i=>esc(tbName(q,i))).join(", ")}</div></div>`;
 return (note?`<div class="note">${note}</div>`:"")+out+fix+'<div style="height:14px"></div>'}

function tableTap(v,q,a,R){
 if(tbFill(q))return false;
 const s=a.indexOf(v);if(s>=0)a.splice(s,1);else{if(q.find.length===1)a.length=0;a.push(v)}return true}

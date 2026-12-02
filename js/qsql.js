/* Gradis "sql" question: the learner types a SQL query, the app runs it on the question's tables (SQLite, in the browser) and compares the result.
   { type:"sql", marks, question,
     tables:[{name:"Student", cols:["id","name","score"], rows:[[1,"Ann",72],...], pk:[0], fk:[]}, ...],   shown read-only and loaded into a fresh database for every run
     answer:"SELECT ...",            the model query; its result is what the learner must match (may hold several statements when verify is used)
     ordered:false,                  true: rows must come back in the same order (use when the question asks for ORDER BY)
     verify:"SELECT * FROM Student", optional. For INSERT / UPDATE / DELETE questions: any statements are allowed, then this SELECT is run on the learner's database and the model's, and those results are compared
     variants:[{Student:[rows...]}, ...]   optional. Other row sets for some or all tables; the query must also match the model on each one, so a hand-typed answer fails
     starter:"SELECT ", hint chips: q.words adds more keyword chips, explanation }
   Without verify only one SELECT (or WITH ... SELECT) is allowed. WITH RECURSIVE is blocked because it could freeze the page.
   Columns are compared by position (names and aliases do not matter); numbers by value; text exactly (capitals matter); NULL equals NULL.
   The engine is vendor/sqljs/sql-wasm.js (+ .wasm), loaded the first time an sql question is shown, and cached by the service worker for offline use. */

let SQLENG=null,SQLLOAD=null,SQLFAIL=false;
const SQLCACHE=new Map();
function sqlLoad(){
 if(SQLENG||SQLLOAD||SQLFAIL)return;
 SQLLOAD=new Promise((ok,no)=>{const s=document.createElement("script");s.src="vendor/sqljs/sql-wasm.js";s.onload=()=>ok();s.onerror=()=>no(new Error("script"));document.head.appendChild(s)})
  .then(()=>initSqlJs({locateFile:f=>"vendor/sqljs/"+f}))
  .then(E=>{SQLENG=E;SQLLOAD=null;sqlRefresh()})
  .catch(()=>{SQLFAIL=true;SQLLOAD=null;sqlRefresh()})}
function sqlRefresh(){try{if(S.run&&S.scr==="q"&&curQ().type==="sql"){const t=$("sqe"),v=t?t.value:null;renderQ();if(v!=null&&$("sqe")&&!S.run.checked)$("sqe").value=v}}catch(e){}}

const sqlQ=s=>'"'+String(s).replace(/"/g,'""')+'"';
function sqlDb(q,over){const db=new SQLENG.Database();
 for(const T of q.tables){db.run("CREATE TABLE "+sqlQ(T.name)+" ("+T.cols.map(sqlQ).join(",")+")");
  const rows=(over&&over[T.name])||T.rows,st=db.prepare("INSERT INTO "+sqlQ(T.name)+" VALUES ("+T.cols.map(()=>"?").join(",")+")");rows.forEach(r=>st.run(r));st.free()}
 return db}
function sqlClean(s){return String(s||"").replace(/--[^\n]*/g,"").replace(/\/\*[\s\S]*?\*\//g,"").trim()}
/* run text on a fresh database (rows of some tables may be swapped with over). Returns {cols, rows} or {err} */
function sqlRun(q,text,over){
 if(!SQLENG)return{err:"The SQL engine is not loaded yet."};
 const t=sqlClean(text).replace(/;+\s*$/,"");
 if(!t)return{err:"Type a query first."};
 if(/\brecursive\b/i.test(t))return{err:"WITH RECURSIVE is not allowed here."};
 if(!q.verify){
  if(t.includes(";"))return{err:"Use one query only."};
  if(!/^(select|with)\b/i.test(t))return{err:"This question needs a SELECT query."}}
 let db;try{db=sqlDb(q,over);
  if(q.verify)db.exec(t);
  const r=db.exec(q.verify||t);return r.length?{cols:r[0].columns,rows:r[0].values}:{cols:[],rows:[]}}
 catch(e){return{err:String(e.message||e).replace(/^Error:\s*/,"")}}
 finally{if(db)db.close()}}
function sqlExpected(q,over){
 if(!SQLENG)return null;
 let db;try{db=sqlDb(q,over);let r;if(q.verify){db.exec(q.answer);r=db.exec(q.verify)}else r=db.exec(q.answer);return r.length?{cols:r[0].columns,rows:r[0].values}:{cols:[],rows:[]}}
 catch(e){return{err:String(e.message||e)}}finally{if(db)db.close()}}
const sqlVal=v=>v==null?"NULL":typeof v==="number"?String(Math.round(v*1e6)/1e6):"'"+v+"'";
const sqlRowKey=r=>r.map(sqlVal).join("\u0001");
/* returns "" when the results match, otherwise a short reason */
function sqlDiff(q,got,exp){
 if(got.err)return got.err;
 if(got.cols.length!==exp.cols.length)return"Your result has "+got.cols.length+" column"+(got.cols.length===1?"":"s")+" but "+exp.cols.length+" "+(exp.cols.length===1?"is":"are")+" expected.";
 if(got.rows.length!==exp.rows.length)return"Your result has "+got.rows.length+" row"+(got.rows.length===1?"":"s")+" but "+exp.rows.length+" "+(exp.rows.length===1?"is":"are")+" expected.";
 const a=got.rows.map(sqlRowKey),b=exp.rows.map(sqlRowKey);
 if(q.ordered){for(let i=0;i<a.length;i++)if(a[i]!==b[i]){return[...a].sort().join("|")===[...b].sort().join("|")?"The right rows, but in the wrong order.":"The values do not match."}return""}
 return[...a].sort().join("|")===[...b].sort().join("|")?"":"The values do not match."}
function sqlJudge(q,a){
 const key=q.question+"|"+(a||"");if(SQLCACHE.has(key))return SQLCACHE.get(key);
 const exp=sqlExpected(q);if(!exp||exp.err)return{ok:false,why:"",exp};
 const got=sqlRun(q,a);let why=sqlDiff(q,got,exp);
 if(!why)for(const v of q.variants||[]){const e2=sqlExpected(q,v),g2=sqlRun(q,a,v);if(e2&&!e2.err&&sqlDiff(q,g2,e2)){why="Right on this data, but wrong on different data. Write the rule, not the answer.";break}}
 const res={ok:!why,why,got,exp};SQLCACHE.set(key,res);return res}

/* ---------- marking hooks ---------- */
const sqlScore=(q,a)=>String(a||"").trim()&&sqlJudge(q,a).ok?1:0;
const sqlAnswered=(q,a)=>!!SQLENG&&!!String(a||"").trim();
const sqlShowA=(q,a)=>a&&String(a).trim()?"`"+String(a).trim().replace(/\s+/g," ")+"`":"No answer";
const sqlShowC=q=>"`"+q.answer.trim().replace(/\s+/g," ")+"`";

/* ---------- authoring check ---------- */
function sqlCheck(q){
 if(!Array.isArray(q.tables)||!q.tables.length)return"tables is needed (name, cols, rows)";
 const names=new Set();
 for(const T of q.tables){if(!/^\w+$/.test(T.name||""))return"every table needs a simple name (letters, digits, _)";
  if(names.has(T.name.toLowerCase()))return"two tables are called "+T.name;names.add(T.name.toLowerCase());
  if(!Array.isArray(T.cols)||!T.cols.length||T.cols.some(c=>!/^\w+$/.test(c)))return"table "+T.name+": cols must be simple names";
  if(!Array.isArray(T.rows)||!T.rows.length||T.rows.some(r=>!Array.isArray(r)||r.length!==T.cols.length))return"table "+T.name+": every row needs one value per column"}
 if(typeof q.answer!=="string"||!q.answer.trim())return"answer (the model query) is needed";
 if(q.variants!=null){if(!Array.isArray(q.variants))return"variants must be a list";
  for(const v of q.variants)for(const[n,rows]of Object.entries(v||{})){const T=q.tables.find(t=>t.name===n);if(!T)return"variants: no table called "+n;if(!Array.isArray(rows)||rows.some(r=>!Array.isArray(r)||r.length!==T.cols.length))return"variants: every row of "+n+" needs one value per column"}}
 if(q.verify!=null&&(typeof q.verify!=="string"||!/^\s*select\b/i.test(q.verify)))return"verify must be a SELECT query";
 return null}

/* ---------- drawing ---------- */
function sqlTable(cols,rows,cls){
 const c=v=>v==null?'<td class="gv nl">NULL</td>':`<td class="gv">${esc(v)}</td>`;
 return `<div class="gridw tbw"><table class="g tb ${cls||""}"><thead><tr>${cols.map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.slice(0,100).map(r=>"<tr>"+r.map(c).join("")+"</tr>").join("")}</tbody></table></div>${rows.length>100?`<div class="note">Showing the first 100 of ${rows.length} rows</div>`:""}${rows.length?"":'<div class="note">No rows</div>'}`}
function sqlUI(q,a,ch,R){
 sqlLoad();
 const ui=R.ui;let out="";
 q.tables.forEach(T=>{out+=`<div class="tbh">${esc(T.name)}</div><div class="gridw tbw">${tbTable(q,T,false,[],false)}</div>`});
 if(SQLFAIL)return(ch?"":"")+out+'<div class="note">The SQL engine could not be loaded. Check your connection once; after that it works offline.</div>';
 if(!SQLENG)return out+'<div class="note">Loading the SQL engine…</div>';
 const text=a==null?"":a;
 const words=["SELECT","FROM","WHERE","ORDER BY","GROUP BY","JOIN","ON","AND","OR","COUNT(*)","DESC","*",",","(",")","=","'"].concat(q.words||[]);
 const names=[...new Set(q.tables.flatMap(T=>[T.name].concat(T.cols)))];
 const chips=ch?"":`<div class="sqk">${words.map(w=>`<button class="sqc" data-a="sqk:${esc(w)}">${esc(w)}</button>`).join("")}</div><div class="sqk n">${names.map(w=>`<button class="sqc" data-a="sqk:${esc(w)}">${esc(w)}</button>`).join("")}</div>`;
 const ta=`<textarea id="sqe" class="sqe${ch?(sqlJudge(q,text).ok?" ok":" bad"):""}" rows="5" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="${esc(q.starter||"Type your query here")}" ${ch?"readonly":""}>${esc(text)}</textarea>`;
 let res="";
 if(ch){const j=sqlJudge(q,text);
  res=`<div class="tbh">Your result</div>`+(j.got&&j.got.err?`<div class="sqerr">${esc(j.got.err)}</div>`:j.got?sqlTable(j.got.cols,j.got.rows,j.ok?"ok":"bad"):"")+(j.ok?"":`<div class="tbh">Expected result</div>${j.exp&&!j.exp.err?sqlTable(j.exp.cols,j.exp.rows,"ok"):""}`)+(j.why&&!(j.got&&j.got.err)?`<div class="sqerr">${esc(j.why)}</div>`:"")}
 else{const btn=`<button class="btn w sqr" data-a="sqr">▶ RUN</button>`;
  let shown="";
  if(ui.ran!=null){const g=sqlRun(q,ui.ran);shown=g.err?`<div class="sqerr">${esc(g.err)}</div>`:`<div class="tbh">Result of your last run</div>`+sqlTable(g.cols,g.rows,"")}
  res=`<div class="sqb">${btn}</div>`+shown}
 return `<div class="note">${ch?"":q.verify?"Write the statement. Run shows the table afterwards.":"Write one SELECT query. Run shows what it returns; Check marks it."}</div>${out}${ta}${chips}${res}<div style="height:14px"></div>`}
function sqlKey(w){const t=$("sqe"),R=S.run;if(!t||R.checked)return;
 const s=t.selectionStart==null?t.value.length:t.selectionStart,e=t.selectionEnd==null?s:t.selectionEnd,v=t.value,pre=v.slice(0,s),sp=/[\s(,'*]$|^$/.test(pre)||/^[,)'=]/.test(w)?"":" ";
 const ins=sp+w+(/^[A-Za-z]/.test(w)||w==="COUNT(*)"?" ":"");t.value=pre+ins+v.slice(e);const p=pre.length+ins.length;t.focus();t.setSelectionRange(p,p);R.ans[R.i]=t.value;refreshBtn()}

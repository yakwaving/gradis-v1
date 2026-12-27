/* Gradis "exec" question: the learner writes a JavaScript function; the app runs it on test inputs and checks the results.
   { type:"exec", marks, question,
     fn:"sumTo",                                   name of the function the learner must write
     starter:"function sumTo(n) {\n  \n}",         what the editor starts with
     tests:[ {args:[4], expect:10}, {args:[0], expect:0}, {args:[3], out:["*","**","***"]}, ... ],
     show:2,                                        the first 2 tests are shown as examples; the rest are hidden until Check
     limit:2000,                                    milliseconds for the whole run (an endless loop is stopped)
     solution:"function sumTo(n) { ... }",          model answer, shown after Check
     explanation }
   A test passes when the returned value equals expect (deep equal, numbers within 1e-9, NaN equals NaN, undefined is "nothing returned"),
   or, when the test has out, when the lines printed with console.log equal out. Each test gets its own copy of args.
   The code runs in a Web Worker (a separate thread) with network access switched off, and the worker is stopped after the time limit.
   Marks: the share of tests that pass. Run is async, so Check first runs the tests if the current code has not been run yet. */

const EXCACHE=new Map(),EXBUSY=new Map();
const EXW=`
self.onmessage=e=>{const{code,fn,tests}=e.data;
 for(const k of["fetch","XMLHttpRequest","WebSocket","importScripts","indexedDB","caches","EventSource","BroadcastChannel"]){try{self[k]=undefined}catch(_){}}
 let f;try{f=(new Function(code+"\\n;return typeof "+fn+"==='function'?"+fn+":undefined"))()}catch(err){postMessage({fatal:String(err&&err.message||err)});return}
 if(!f){postMessage({fatal:"There is no function called "+fn+"."});return}
 tests.forEach((t,i)=>{const out=[],real=console.log;console.log=(...a)=>out.push(a.map(x=>typeof x==="string"?x:JSON.stringify(x)).join(" "));
  let got,err;try{got=f(...JSON.parse(JSON.stringify(t.args)))}catch(x){err=String(x&&x.message||x)}finally{console.log=real}
  let g=got===undefined?{u:1}:{v:got};try{postMessage({i,g,err,out})}catch(_){postMessage({i,g:{v:String(got)},err,out})}});
 postMessage({done:true})}`;
const exKey=(q,code)=>q.fn+"|"+q.tests.length+"|"+code;
const exLabel=(q,t)=>t.label||q.fn+"("+t.args.map(a=>JSON.stringify(a)).join(", ")+")";
const exFmt=v=>v===undefined?"nothing":JSON.stringify(v);
function exEq(a,b){
 if(typeof a==="number"&&typeof b==="number")return Number.isNaN(a)&&Number.isNaN(b)||Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(b));
 if(a===null||b===null||typeof a!=="object"||typeof b!=="object")return a===b;
 if(Array.isArray(a)!==Array.isArray(b))return false;
 const ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(k=>exEq(a[k],b[k]))}
function exJudge(q,t,r){
 if(!r)return{ok:false,note:"not run"};
 if(r.err)return{ok:false,note:"error: "+r.err};
 if(t.out){const got=r.out.map(s=>s.replace(/\s+$/,""));return{ok:t.out.length===got.length&&t.out.every((s,i)=>s===got[i]),got:got,exp:t.out,printed:true}}
 const got=r.g.u?undefined:r.g.v;return{ok:t.expect===undefined?got===undefined:exEq(got,t.expect),got,exp:t.expect}}
function execRun(q,code){
 const key=exKey(q,code);if(EXCACHE.has(key))return Promise.resolve(EXCACHE.get(key));
 if(EXBUSY.has(key))return EXBUSY.get(key);
 const p=new Promise(done=>{
  const R=[];let w,fin=false,fatal=null,timed=false;
  const finish=()=>{if(fin)return;fin=true;clearTimeout(tm);try{w&&w.terminate()}catch(e){}
   const tests=q.tests.map((t,i)=>{const r=R[i],j=exJudge(q,t,r);return Object.assign({label:exLabel(q,t),hidden:i>=(q.show==null?2:q.show)},j,r?{}:{note:fatal?"":timed?(R.length===i?"took too long (endless loop?)":"not run"):"not run"})});
   const res={tests,pass:tests.filter(t=>t.ok).length,total:tests.length,fatal,timed};EXCACHE.set(key,res);EXBUSY.delete(key);done(res)};
  const tm=setTimeout(()=>{timed=true;finish()},q.limit||2000);
  try{w=new Worker(URL.createObjectURL(new Blob([EXW],{type:"text/javascript"})));
   w.onmessage=e=>{const d=e.data;if(d.fatal){fatal=d.fatal;finish()}else if(d.done)finish();else R[d.i]=d};
   w.onerror=e=>{fatal=(e&&e.message)||"The code could not run.";finish()};
   w.postMessage({code,fn:q.fn,tests:q.tests})}
  catch(e){fatal="Running code is not available in this browser.";finish()}});
 EXBUSY.set(key,p);return p}

/* ---------- marking hooks ---------- */
function execScore(q,a){const r=EXCACHE.get(exKey(q,a||""));return r?r.pass/r.total:0}
const execAnswered=(q,a)=>!!a&&String(a).trim().length>0;
const execReady=(q,a)=>EXCACHE.has(exKey(q,a||""));
const execShowA=(q,a)=>a&&String(a).trim()?"\n```js\n"+String(a).trim()+"\n```":"No answer";
const execShowC=q=>"\n```js\n"+q.solution.trim()+"\n```";

/* ---------- authoring check ---------- */
function execCheck(q){
 if(!/^[A-Za-z_$][\w$]*$/.test(q.fn||""))return"fn must be the function name";
 if(typeof q.solution!=="string"||!q.solution.includes(q.fn))return"solution (the model answer) must define "+q.fn;
 if(!Array.isArray(q.tests)||q.tests.length<2)return"tests needs at least 2 tests";
 for(const t of q.tests){if(!Array.isArray(t.args))return"every test needs args (a list)";
  if(t.expect===undefined&&!Array.isArray(t.out))return"every test needs expect (the returned value) or out (the printed lines)"}
 if(q.show!=null&&(!Number.isInteger(q.show)||q.show<1||q.show>q.tests.length))return"show must be a number of tests from 1 to "+q.tests.length;
 if(q.limit!=null&&(typeof q.limit!=="number"||q.limit<200))return"limit is milliseconds (200 or more)";
 if(typeof traceCheck==="function"){const tc=traceCheck(q);if(tc)return tc}
 return null}

/* ---------- drawing ---------- */
const EXKEYS=["TAB","(",")","{","}","[","]",";","=","=>","===","!==","<",">","<=",">=","+","-","*","/","%","&&","||","!",'"',".",",",":"];
const EXWORDS=["return","let","const","for","if","else","while","function","length","Math.floor","push","true","false"];
function exHtml(code){return hlLines(String(code),"JavaScript").join("\n")+"\n "}
function _exGutterText(code){const n=Math.max(1,String(code||"").split("\n").length);return Array.from({length:n},(_,i)=>i+1).join("\n")}
function exSync(){const t=$("exe"),h=$("exh"),g=$("ex-gut"),lc=$("ex-lcnt");if(t&&h)h.innerHTML=exHtml(t.value);if(t&&g)g.textContent=_exGutterText(t.value);if(t&&lc){const n=Math.max(1,t.value.split("\n").length);lc.textContent=n+" line"+(n===1?"":"s")}}
function execUI(q,a,ch,R){
 const ui=R.ui,text=a==null?"":a,sh=q.show==null?2:q.show,lc=Math.max(1,String(text).split("\n").length);
 const ex=q.tests.slice(0,sh).map(t=>`<div class="exx"><code>${esc(exLabel(q,t))}</code> <b>→</b> ${t.out?`prints <code>${esc(t.out.join(" ⏎ "))}</code>`:`<code>${esc(exFmt(t.expect))}</code>`}</div>`).join("");
 let shown=null,stale=false;
 if(ch)shown=EXCACHE.get(exKey(q,text));
 else if(ui.exr!=null){shown=EXCACHE.get(exKey(q,ui.exr));stale=ui.exr!==text}
 let resOut="";
 if(shown){
  if(shown.fatal)resOut+=`<div class="sqerr">${esc(shown.fatal)}</div>`;
  else{const all=shown.pass===shown.total;
   resOut+=`<div class="exr ${all?"ok":"bad"}"><b>${shown.pass} / ${shown.total} tests passed</b>${stale?" · edited since this run":""}</div><div class="exl">`+shown.tests.map(t=>{
    const vis=!t.hidden||ch,why=t.ok||!vis?"":t.note?t.note:t.printed?"printed "+JSON.stringify(t.got)+", expected "+JSON.stringify(t.exp):"got "+exFmt(t.got)+", expected "+exFmt(t.exp);
    return `<div class="ext ${t.ok?"ok":"bad"}"><i>${t.ok?"✓":"✗"}</i><div>${vis?`<code>${esc(t.label)}</code>`:"Hidden test"}${why?`<small>${esc(why)}</small>`:""}</div></div>`}).join("")+"</div>"}}
 const tray=ch?"":`<div class="blk-tray exb-tray"><div class="sqk">${EXKEYS.map(w=>`<button type="button" class="sqc" data-a="exk:${esc(w)}">${w==="TAB"?"⇥":esc(w)}</button>`).join("")}</div><div class="sqk n">${EXWORDS.map(w=>`<button type="button" class="sqc" data-a="exk:${esc(w)}">${esc(w)}</button>`).join("")}</div></div>`;
 const playIco=`<svg class="bsvg" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4.5 3.2L12.8 8l-8.3 4.8V3.2z"/></svg>`;
 const acts=ch?"":`<div class="blk-acts exb-acts"><button type="button" class="btn blk-run-btn" data-a="exr"${ui.busy?" disabled":""}>${playIco}<span>${ui.busy?"Running…":"Run Tests"}</span></button>${typeof trButton==="function"?trButton(q,R,ch):""}</div>`;
 const panel=`<div class="codebox lcp-panel exb"><div class="chd lcp-bar"><span class="lcp-lbl">${typeof _CP_ICO!=="undefined"?_CP_ICO:""}<span>JavaScript${q.fn?" · "+esc(q.fn):""}</span></span><span class="lcp-meta" id="ex-lcnt">${lc} line${lc===1?"":"s"}</span></div><div class="exz-wrap"><div class="exz-gut" id="ex-gut" aria-hidden="true">${_exGutterText(text)}</div><div class="exz"><pre class="exh" id="exh" aria-hidden="true">${exHtml(text)}</pre><textarea id="exe" class="exe" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="Your code" ${ch?"readonly":""}>${esc(text)}</textarea></div></div>${tray}${acts}</div>`;
 const leftSlot=`<div class="ex-results-slot" data-move-left="1"><div class="note">${ch?"":q.verifyNote||"Write the function, tap Run Tests to try it on the examples, then Check."}</div><div class="tbh">Examples</div><div class="exs">${ex}${q.tests.length>sh?`<div class="exn">${q.tests.length-sh} more test${q.tests.length-sh>1?"s are":" is"} hidden until you press Check.</div>`:""}</div>${resOut}${typeof trUI==="function"?trUI(q,R):""}</div>`;
 return panel+leftSlot+`<div style="height:10px"></div>`}

/* ---------- editing helpers ---------- */
function exInsert(t,s,back){const a=t.selectionStart,b=t.selectionEnd;t.value=t.value.slice(0,a)+s+t.value.slice(b);const p=a+s.length-(back||0);t.setSelectionRange(p,p)}
function exKey2(v){const t=$("exe"),R=S.run;if(!t||R.checked)return;
 const pairs={"(":")","[":"]","{":"}",'"':'"'};
 if(v==="TAB")exInsert(t,"  ");else if(pairs[v]&&t.selectionStart===t.selectionEnd)exInsert(t,v+pairs[v],1);else exInsert(t,/^[A-Za-z]/.test(v)&&!/\.|\(/.test(v)?v+" ":v);
 t.focus();R.ans[R.i]=t.value;exSync();refreshBtn()}
/* Enter keeps the indentation of the line above, and adds two spaces after an opening brace */
document.addEventListener("beforeinput",e=>{const t=e.target;if(!t||t.id!=="exe"||(e.inputType!=="insertLineBreak"&&e.inputType!=="insertParagraph"))return;
 e.preventDefault();const a=t.selectionStart,line=t.value.slice(0,a).split("\n").pop(),ind=line.match(/^\s*/)[0],open=/[{(\[]\s*$/.test(line);
 const close=t.value.slice(a).match(/^\s*[}\])]/);
 exInsert(t,"\n"+ind+(open?"  ":"")+(open&&close?"\n"+ind:""),open&&close?ind.length+1:0);
 const R=S.run;if(R&&S.scr==="q"){R.ans[R.i]=t.value;exSync();refreshBtn()}});
document.addEventListener("input",e=>{if(e.target&&e.target.id==="exe")exSync()});
function exRunNow(q,R){const i=R.i,code=R.ans[i]||"";R.ui.exr=code;R.ui.busy=true;renderQ();
 return execRun(q,code).then(()=>{if(S.run===R&&R.i===i){R.ui.busy=false;renderQ()}})}

/* Gradis "Watch it run" for the learner's own code (exec questions with a trace option).
   { type:"exec", ..., trace:true }                         the app picks the variables that change
   { type:"exec", ..., trace:{ cols:["i","total"], args:[4], cap:150 } }
       cols  the variable names to show as table columns (the learner has to use these names); leave out to let the app pick
       args  the arguments of the call that is watched (default: the first test)
       cap   the most steps recorded (default 150, at most 400)
   How it works: the code is parsed with acorn, a logging call is added after every simple statement (and around loop and if tests),
   without moving any line. The marked-up code runs in a Web Worker (network off, time limit), which records for each step the line and the
   values of the variables in scope. The recording becomes the same line-by-line animation as q.flow (js/qflow.js). */

/* ---------- acorn (lazy) ---------- */
let TRAC=null;
function trAcorn(){if(window.acorn)return Promise.resolve();if(TRAC)return TRAC;
 TRAC=new Promise((ok,no)=>{const s=document.createElement("script");s.src="vendor/acorn/acorn.min.js";s.onload=()=>window.acorn?ok():no(new Error("The code reader did not load."));s.onerror=()=>{TRAC=null;no(new Error("The code reader could not be loaded. Check your connection once, then it works offline."))};document.head.appendChild(s)});return TRAC}

/* ---------- marking the code up ---------- */
function trInstrument(code,CL){
 const ast=acorn.parse(code,{ecmaVersion:"latest",locations:true,allowReturnOutsideFunction:true,allowAwaitOutsideFunction:true});
 const edits=[];let seq=0;const E=(pos,text)=>edits.push([pos,seq++,text]);
 const pat=(p,o)=>{if(!p)return;if(p.type==="Identifier")o.push(p.name);else if(p.type==="ObjectPattern")p.properties.forEach(x=>pat(x.value||x.argument,o));else if(p.type==="ArrayPattern")p.elements.forEach(x=>pat(x,o));else if(p.type==="AssignmentPattern")pat(p.left,o);else if(p.type==="RestElement")pat(p.argument,o)};
 const declIn=list=>{const o=[];list.forEach(s=>{if(s&&s.type==="VariableDeclaration")s.declarations.forEach(d=>pat(d.id,o))});return o};
 const isFn=n=>n.type==="FunctionDeclaration"||n.type==="FunctionExpression"||n.type==="ArrowFunctionExpression";
 const varsIn=(n,o)=>{if(!n||typeof n.type!=="string")return;if(isFn(n))return;
  if(n.type==="VariableDeclaration"&&n.kind==="var")n.declarations.forEach(d=>pat(d.id,o));
  for(const k in n){if(k==="loc")continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>varsIn(x,o));else if(v&&typeof v.type==="string")varsIn(v,o)}};
 const uniq=a=>[...new Set(a)];
 const V=names=>"{"+uniq(names).map(n=>JSON.stringify(n)+":()=>"+n).join(",")+"}";
 const simple=s=>["ExpressionStatement","VariableDeclaration","ReturnStatement","BreakStatement","ContinueStatement","ThrowStatement"].includes(s.type)&&!s.directive;
 const jump=s=>["ReturnStatement","BreakStatement","ContinueStatement","ThrowStatement"].includes(s.type);
 const log=(s,names)=>{const L=s.loc.start.line;if(jump(s))E(s.start,"__t("+L+","+V(names)+");");else E(s.end,";__t("+L+","+V(names)+");")};
 const cond=(t,names)=>{if(!t)return;E(t.start,"__c("+t.loc.start.line+","+V(names)+","+JSON.stringify(code.slice(t.start,t.end))+",");E(t.end,")")};
 function sub(s,names,isElse){if(!s)return;
  if(s.type==="BlockStatement"||(isElse&&s.type==="IfStatement")){visit(s,names);return}
  visit(s,names);if(simple(s)){E(s.start,"{");log(s,names);E(s.end,"}")}}
 function list(stmts,names){stmts.forEach(s=>{visit(s,names);if(simple(s))log(s,names)})}
 function visit(n,names){if(!n||typeof n.type!=="string")return;
  switch(n.type){
   case"Program":{const nm=uniq([...names,...declIn(n.body)]);const vv=[];n.body.forEach(s=>varsIn(s,vv));list(n.body,uniq([...nm,...vv]));return}
   case"FunctionDeclaration":case"FunctionExpression":case"ArrowFunctionExpression":{const p=[];n.params.forEach(x=>pat(x,p));const vv=[];varsIn(n.body,vv);
    if(n.body.type==="BlockStatement"){const nm=uniq([...(CL?names:[]),...p,...vv,...declIn(n.body.body)]);list(n.body.body,nm)}else visit(n.body,p);return}
   case"BlockStatement":{list(n.body,uniq([...names,...declIn(n.body)]));return}
   case"IfStatement":cond(n.test,names);visit(n.test,names);sub(n.consequent,names);sub(n.alternate,names,true);return;
   case"WhileStatement":case"DoWhileStatement":cond(n.test,names);visit(n.test,names);sub(n.body,names);return;
   case"ForStatement":{const nm=uniq([...names,...declIn([n.init])]);visit(n.init,nm);if(n.test){cond(n.test,nm);visit(n.test,nm)}
    if(n.update){const L=n.update.loc.start.line;E(n.update.start,"(");E(n.update.end,",__t("+L+","+V(nm)+"))");visit(n.update,nm)}sub(n.body,nm);return}
   case"ForInStatement":case"ForOfStatement":{const nm=uniq([...names,...declIn([n.left])]);visit(n.right,nm);sub(n.body,nm);return}
   case"TryStatement":visit(n.block,names);if(n.handler){const p=[];pat(n.handler.param,p);visit(n.handler.body,uniq([...names,...p]))}visit(n.finalizer,names);return;
   case"SwitchStatement":visit(n.discriminant,names);n.cases.forEach(c=>{visit(c.test,names);list(c.consequent,names)});return;
   default:for(const k in n){if(k==="loc")continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>visit(x,names));else if(v&&typeof v.type==="string")visit(v,names)}}}
 visit(ast,[]);
 edits.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);let out=code;for(const e of edits)out=out.slice(0,e[0])+e[2]+out.slice(e[0]);
 return out}

/* ---------- running it and recording ---------- */
const TRW=`
self.onmessage=e=>{const{src,call,cap}=e.data;
 for(const k of["fetch","XMLHttpRequest","WebSocket","importScripts","indexedDB","caches","EventSource","BroadcastChannel"]){try{self[k]=undefined}catch(_){}}
 const steps=[];let pend=[],STOP={stop:1};
 const ser=v=>{if(typeof v==="function")return undefined;if(v===undefined)return"undefined";if(typeof v==="string")return JSON.stringify(v);
  if(typeof v==="object"&&v!==null){try{return JSON.stringify(v)}catch(_){return String(v)}}return String(v)};
 const snap=vars=>{const o={};for(const k in vars){try{const s=ser(vars[k]());if(s!==undefined)o[k]=s}catch(_){o[k]=null}}return o};
 const push=(l,vars,c,t)=>{const s={l,v:snap(vars),p:pend};pend=[];if(c!==undefined){s.c=c;s.t=t}steps.push(s);if(steps.length>=cap)throw STOP};
 const __t=(l,vars)=>{push(l,vars)};
 const __c=(l,vars,t,v)=>{push(l,vars,!!v,t);return v};
 console.log=(...a)=>pend.push(a.map(x=>typeof x==="string"?x:JSON.stringify(x)).join(" "));
 let ret,err,trunc=false;
 try{ret=(new Function("__t","__c",src+"\\n;return "+call))(__t,__c)}catch(x){if(x===STOP)trunc=true;else err=String(x&&x.message||x)}
 postMessage({steps,ret:ret===undefined?"undefined":ser(ret),err,trunc,left:pend})}`;
function trRecord(code,call,cap,limit,CL){return new Promise((ok,no)=>{
 let src;try{src=trInstrument(code,CL)}catch(e){no(new Error(e.loc?"Line "+e.loc.line+": "+String(e.message).replace(/\s*\(\d+:\d+\)$/,""):String(e.message)));return}
 let w,done=false;const fin=(f,v)=>{if(done)return;done=true;clearTimeout(tm);try{w&&w.terminate()}catch(_){}f(v)};
 const tm=setTimeout(()=>fin(no,new Error("The code took too long. It may loop forever, so there is nothing to show.")),limit||2000);
 try{w=new Worker(URL.createObjectURL(new Blob([TRW],{type:"text/javascript"})));
  w.onmessage=e=>fin(ok,e.data);w.onerror=e=>fin(no,new Error((e&&e.message)||"The code could not run."));
  w.postMessage({src,call,cap})}catch(e){fin(no,new Error("Running code is not available in this browser."))}})}

/* ---------- the recording becomes a flow ---------- */
function trBuild(rec,code,cols,info){
 const steps=rec.steps;let names=cols;
 if(!names){const seen=[],vals={},nul={};steps.forEach(s=>{for(const k in s.v){if(!(k in vals)){vals[k]=new Set();seen.push(k)}if(s.v[k]===null)nul[k]=1;else vals[k].add(s.v[k])}});
  names=seen.filter(k=>vals[k].size>=2||(nul[k]&&vals[k].size>=1)).slice(0,5);if(!names.length)names=seen.slice(0,4)}
 const rows=[],beats=[],cur={};
 beats.push({say:"Your code is about to run: "+info.fn+"("+info.args.map(a=>JSON.stringify(a)).join(", ")+")."});
 steps.forEach(s=>{const changed=[];names.forEach((k,j)=>{const v=s.v[k];if(v!==undefined&&v!==null&&v!==cur[k])changed.push(j)});
  const b={line:s.l};
  if(changed.length){const row=names.map(k=>{const v=s.v[k];return v==null?(cur[k]==null?"":cur[k]):v});rows.push(row);const r=rows.length-1;
   const order=[...changed,...names.map((_,j)=>j).filter(j=>!changed.includes(j)&&row[j]!=="")];b.cells=order.map(j=>[r,j]);
   changed.forEach(j=>cur[names[j]]=row[j]);b.tag=changed.slice(0,2).map(j=>names[j]+" = "+row[j]).join(", ")}
  if(s.c!==undefined){b.tag=(s.c?"true":"false");b.say=s.t+" is "+(s.c?"true":"false")+"."}
  else b.say=changed.length?"Line "+s.l+": "+names[changed[0]]+" becomes "+rows[rows.length-1][changed[0]]+".":"Line "+s.l+" runs.";
  if(s.p&&s.p.length)b.say+=" It prints "+s.p.map(x=>'"'+x+'"').join(", ")+".";
  beats.push(b)});
 const found=new Set();steps.forEach(s=>{for(const k in s.v)found.add(k)});const miss=cols?names.filter(k=>!found.has(k)):[];
 let end=rec.err?"It stopped with an error: "+rec.err:rec.trunc?"Stopped after "+steps.length+" steps. Your code runs a long time, so only the beginning is shown.":(rec.ret&&rec.ret!=="undefined"?"Done. It returned "+rec.ret+".":"Done.");
 if(miss.length)end+=" The table is for the variable"+(miss.length>1?"s ":" ")+miss.join(", ")+", but your code has no variable with that name"+(miss.length>1?" for some of them":"")+". Rename yours to see them.";
 beats.push({line:0,say:end});
 return{badge:"YOUR CODE",title:"line by line",code:code.replace(/\n+$/,""),language:"JavaScript",table:rows.length?{cols:names,rows}:null,beats}}

/* ---------- the button ---------- */
async function trWatch(){const R=S.run,q=curQ();if(!R||!q||!q.trace||R.ui.busy||R.mode==="exam")return;
 const code=R.ans[R.i]||"",tr=q.trace===true?{}:q.trace;
 R.ui.busy=true;const i=R.i;R.ui.xf={key:q.question,n:((R.ui.xf&&R.ui.xf.n)||0)+1,f:null,err:null};renderQ();
 const x=R.ui.xf;
 try{await trAcorn();const args=tr.args||q.tests[0].args,call=q.fn+"("+args.map(a=>JSON.stringify(a)).join(",")+")";
  const rec=await trRecord(code,call,Math.min(400,tr.cap||150),q.limit||2000);x.f=trBuild(rec,code,tr.cols||null,{fn:q.fn,args})}
 catch(e){x.err=String(e&&e.message||e)}
 if(S.run===R&&R.i===i){R.ui.busy=false;renderQ();const b=$("fl")||document.querySelector(".sqerr");if(b&&b.scrollIntoView)b.scrollIntoView({block:"nearest",behavior:"smooth"})}}
/* what the exec screen draws under the buttons */
function trUI(q,R){if(!q.trace||R.mode==="exam")return"";
 const x=R.ui.xf&&R.ui.xf.key===q.question?R.ui.xf:null;let h="";
 if(x&&x.err)h+=`<div class="sqerr">${esc(x.err)}</div>`;
 if(x&&x.f)h+=flowCard(flCur(),R);
 return h}
function trButton(q,R,ch){return q.trace&&!ch&&R.mode!=="exam"?`<div class="sqb"><button class="btn w sqr alt" data-a="trw"${R.ui.busy?" disabled":""}><svg class="lsvg" style="display:inline-block;vertical-align:-2px;margin-right:5px" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 8c1.7-3 4-4.5 6.2-4.5S12.5 5 14.2 8c-1.7 3-4 4.5-6.2 4.5S3.5 11 1.8 8z"/><circle cx="8" cy="8" r="2" fill="currentColor" stroke="none"/></svg>WATCH IT RUN</button></div>`:""}

/* ---------- authoring check ---------- */
function traceCheck(q){const t=q.trace;if(t===undefined||t===true)return null;
 if(!t||typeof t!=="object")return"trace must be true or an object { cols, args, cap }";
 if(t.cols!==undefined&&(!Array.isArray(t.cols)||!t.cols.length||t.cols.some(c=>!/^[A-Za-z_$][\w$]*$/.test(c))))return"trace.cols must be a list of variable names";
 if(t.args!==undefined&&!Array.isArray(t.args))return"trace.args must be a list of arguments";
 if(t.cap!==undefined&&(!Number.isInteger(t.cap)||t.cap<5||t.cap>400))return"trace.cap must be a whole number from 5 to 400";
 return null}
